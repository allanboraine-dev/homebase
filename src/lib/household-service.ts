import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type { DinnerOption, DinnerVote, Household, HouseholdMember } from "@/types/supabase";

export async function ensureAuthSession(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  try {
    const { data: sessionData } = await supabase.auth.getSession();
    if (sessionData.session?.user?.id) {
      return sessionData.session.user.id;
    }
    const { data: anonData, error } = await supabase.auth.signInAnonymously();
    if (error) {
      console.warn("Anonymous auth unavailable:", error.message);
      return null;
    }
    return anonData.user?.id ?? null;
  } catch (err) {
    console.warn("Auth session check failed:", err);
    return null;
  }
}

export async function createHouseholdInSupabase(params: {
  familyName: string;
  memberName: string;
  role: "parent" | "kid" | "caregiver";
  secondName?: string;
}): Promise<{
  household: Household;
  members: HouseholdMember[];
  activeMemberId: string;
} | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  const db = supabase as any;
  const userId = await ensureAuthSession();
  const inviteCode = `HB${Math.floor(1000 + Math.random() * 9000)}`;

  const { data: household, error: hErr } = await db
    .from("households")
    .insert({
      name: params.familyName.trim(),
      invite_code: inviteCode,
      table_lock_streak: 1,
    })
    .select()
    .single();

  if (hErr || !household) {
    throw new Error(hErr?.message || "Failed to create household");
  }

  const membersToInsert = [
    {
      household_id: household.id,
      user_id: userId,
      display_name: params.memberName.trim(),
      role: params.role,
      age_bracket: params.role === "kid" ? ("kid" as const) : ("adult" as const),
      current_status: "Home Safe",
      battery_level: 100,
      last_location_label: "Home",
      medical_notes: "Blood: Update in profile | Allergies: None listed",
    },
  ];

  if (params.secondName?.trim()) {
    membersToInsert.push({
      household_id: household.id,
      user_id: null,
      display_name: params.secondName.trim(),
      role: "kid",
      age_bracket: "kid",
      current_status: "Home Safe",
      battery_level: 95,
      last_location_label: "Home",
      medical_notes: "Blood: Update in profile | Allergies: None listed",
    });
  }

  const { data: insertedMembers, error: mErr } = await db
    .from("household_members")
    .insert(membersToInsert)
    .select();

  if (mErr || !insertedMembers || insertedMembers.length === 0) {
    throw new Error(mErr?.message || "Failed to add household members");
  }

  return {
    household,
    members: insertedMembers,
    activeMemberId: insertedMembers[0].id,
  };
}

export async function joinHouseholdByInviteCode(params: {
  inviteCode: string;
  memberName: string;
  role: "parent" | "kid" | "caregiver";
}): Promise<{
  household: Household;
  members: HouseholdMember[];
  activeMemberId: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured.");
  }

  const db = supabase as any;
  const userId = await ensureAuthSession();
  const normalizedCode = params.inviteCode.trim().toUpperCase();

  const { data: household, error: hErr } = await db
    .from("households")
    .select("*")
    .eq("invite_code", normalizedCode)
    .single();

  if (hErr || !household) {
    throw new Error("Invite code not found. Check the code and try again.");
  }

  const { data: newMember, error: mErr } = await db
    .from("household_members")
    .insert({
      household_id: household.id,
      user_id: userId,
      display_name: params.memberName.trim(),
      role: params.role,
      age_bracket: params.role === "kid" ? "kid" : "adult",
      current_status: "Home Safe",
      battery_level: 100,
      last_location_label: "Home",
      medical_notes: "Blood: Update in profile | Allergies: None listed",
    })
    .select()
    .single();

  if (mErr || !newMember) {
    throw new Error(mErr?.message || "Failed to join household.");
  }

  const { data: allMembers } = await db
    .from("household_members")
    .select("*")
    .eq("household_id", household.id)
    .order("updated_at", { ascending: true });

  return {
    household,
    members: allMembers && allMembers.length > 0 ? allMembers : [newMember],
    activeMemberId: newMember.id,
  };
}

export async function syncMemberStatus(
  memberId: string,
  status: string,
  locationLabel: string,
  lat: number | null,
  lng: number | null
) {
  if (!isSupabaseConfigured || !supabase) return;
  const db = supabase as any;
  await db
    .from("household_members")
    .update({
      current_status: status,
      last_location_label: locationLabel,
      ...(lat !== null ? { last_lat: lat } : {}),
      ...(lng !== null ? { last_lng: lng } : {}),
      updated_at: new Date().toISOString(),
    })
    .eq("id", memberId);
}

export async function fetchDinnerOptions(householdId: string): Promise<DinnerOption[]> {
  if (!isSupabaseConfigured || !supabase) return [];
  const db = supabase as any;
  const { data } = await db
    .from("dinner_options")
    .select("*")
    .eq("household_id", householdId)
    .order("vote_date", { ascending: true });
  return (data as DinnerOption[]) || [];
}

export async function createDinnerOptionInSupabase(params: {
  householdId: string;
  title: string;
  prepTimeMins: number;
  tags: string[];
  ingredients: string[];
}): Promise<DinnerOption | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const db = supabase as any;
  const { data, error } = await db
    .from("dinner_options")
    .insert({
      household_id: params.householdId,
      title: params.title.trim(),
      prep_time_mins: params.prepTimeMins,
      tags: params.tags,
      ingredients: params.ingredients,
    })
    .select()
    .single();
  if (error) {
    console.warn("Failed to save dinner option:", error.message);
    return null;
  }
  return data as DinnerOption;
}

export async function saveDinnerVoteInSupabase(
  dinnerOptionId: string,
  memberId: string,
  vote: "yes" | "no"
) {
  if (!isSupabaseConfigured || !supabase) return;
  const db = supabase as any;
  await db.from("dinner_votes").upsert(
    {
      dinner_option_id: dinnerOptionId,
      member_id: memberId,
      vote,
    },
    { onConflict: "dinner_option_id,member_id" }
  );
}

export async function fetchTodayPulses(householdId: string) {
  if (!isSupabaseConfigured || !supabase) return [];
  const db = supabase as any;
  const today = new Date().toISOString().slice(0, 10);
  const { data } = await db
    .from("daily_pulses")
    .select("*")
    .eq("household_id", householdId)
    .eq("pulse_date", today);
  return data || [];
}

export async function saveDailyPulseInSupabase(params: {
  householdId: string;
  memberId: string;
  question: string;
  answer: string;
}) {
  if (!isSupabaseConfigured || !supabase) return;
  const db = supabase as any;
  const today = new Date().toISOString().slice(0, 10);
  await db.from("daily_pulses").insert({
    household_id: params.householdId,
    member_id: params.memberId,
    question: params.question,
    answer: params.answer,
    pulse_date: today,
  });
}
