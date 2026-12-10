import { supabase, isSupabaseConfigured } from "@/lib/supabase";
import type {
  DinnerOption,
  DinnerVote,
  Household,
  HouseholdMember,
  HouseholdMemberProfile,
} from "@/types/supabase";

export async function ensureAuthSession(): Promise<string | null> {
  if (!isSupabaseConfigured || !supabase) return null;
  const { data: sessionData, error: sessionError } =
    await supabase.auth.getSession();
  if (sessionError) {
    throw new Error(`Could not check the sign-in session: ${sessionError.message}`);
  }

  if (sessionData.session?.user.id) return sessionData.session.user.id;

  const { data: anonData, error } = await supabase.auth.signInAnonymously();
  if (error) {
    throw new Error(`Could not sign in: ${error.message}`);
  }
  if (!anonData.user?.id) {
    throw new Error("Sign-in completed without a user session. Please try again.");
  }
  return anonData.user.id;
}

export async function createHouseholdInSupabase(params: {
  familyName: string;
  memberName: string;
  role: "parent" | "kid" | "caregiver";
  profile: HouseholdMemberProfile;
  secondMember?: {
    displayName: string;
    profile: HouseholdMemberProfile;
  } | null;
}): Promise<{
  household: Household;
  members: HouseholdMember[];
  activeMemberId: string;
} | null> {
  if (!isSupabaseConfigured || !supabase) return null;

  await ensureAuthSession();
  const { data, error } = await supabase.rpc("create_household_for_member", {
    p_family_name: params.familyName.trim(),
    p_display_name: params.memberName.trim(),
    p_role: params.role,
    p_primary_profile: params.profile,
    p_second_member: params.secondMember
      ? {
          display_name: params.secondMember.displayName.trim(),
          profile: params.secondMember.profile,
        }
      : null,
  });
  if (error) throw new Error(`Could not create household: ${error.message}`);
  if (!data) throw new Error("Household creation returned no result.");
  return data;
}

export async function joinHouseholdByInviteCode(params: {
  inviteCode: string;
  memberName: string;
  role: "parent" | "kid" | "caregiver";
  profile: HouseholdMemberProfile;
}): Promise<{
  household: Household;
  members: HouseholdMember[];
  activeMemberId: string;
}> {
  if (!isSupabaseConfigured || !supabase) {
    throw new Error("Supabase is not configured.");
  }

  await ensureAuthSession();
  const { data, error } = await supabase.rpc("join_household_by_invite_code", {
    p_invite_code: params.inviteCode.trim().toUpperCase(),
    p_display_name: params.memberName.trim(),
    p_role: params.role,
    p_profile: params.profile,
  });
  if (error) {
    if (error.message.includes("INVITE_CODE_NOT_FOUND")) {
      throw new Error("Invite code not found. Check the code and try again.");
    }
    throw new Error(`Could not join household: ${error.message}`);
  }
  if (!data) throw new Error("Joining the household returned no result.");
  return data;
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
