"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  Gamepad2,
  House,
  Lock,
  MessageCircle,
  Music2,
  ShieldCheck,
  Sparkles,
  UserCheck,
  UtensilsCrossed,
} from "lucide-react";
import {
  DEMO_DINNER_OPTIONS,
  DEMO_DINNER_VOTES,
  DEMO_GROCERIES,
  DEMO_HOUSEHOLD,
  DEMO_MEMBERS,
  DEMO_PULSES,
} from "@/lib/demo-data";
import { soundEngine } from "@/lib/sound";
import { supabase } from "@/lib/supabase";
import {
  createDinnerOptionInSupabase,
  createHouseholdInSupabase,
  joinHouseholdByInviteCode,
  saveDailyPulseInSupabase,
  saveDinnerVoteInSupabase,
  syncMemberStatus,
} from "@/lib/household-service";
import type {
  AgeBracket,
  DailyPulse,
  DinnerVote,
  GroceryItem,
  Household,
  HouseholdMember,
  HouseholdMemberProfile,
  GameType,
} from "@/types/supabase";
import { HeaderAndStrip } from "@/components/HeaderAndStrip";
import { SosOverlay } from "@/components/SosOverlay";
import { PulseSafetyTab } from "@/components/PulseSafetyTab";
import { DinnerSwipeTab } from "@/components/DinnerSwipeTab";
import { TableLockTab } from "@/components/TableLockTab";
import { GameNightTab } from "@/components/GameNightTab";
import { LandingFamilyScene } from "@/components/LandingFamilyScene";
import { SoundControls } from "@/components/SoundControls";

type TabId = "pulse" | "dinner" | "table_lock" | "game_night";
type NavigationState = {
  isLaunched: boolean;
  activeTab: TabId;
  activeGame: GameType | null;
  showRegister: boolean;
  showJoin: boolean;
};

type MemberProfileForm = Omit<
  HouseholdMemberProfile,
  | "phone"
  | "email"
  | "allergies"
  | "medical_notes"
  | "blood_type"
  | "medical_aid"
  | "emergency_contact_name"
  | "emergency_contact_phone"
  | "home_address"
> & {
  phone: string;
  email: string;
  allergies: string;
  medical_notes: string;
  blood_type: string;
  medical_aid: string;
  emergency_contact_name: string;
  emergency_contact_phone: string;
  home_address: string;
};

function createMemberProfileForm(ageBracket: AgeBracket): MemberProfileForm {
  return {
    age_bracket: ageBracket,
    phone: "",
    email: "",
    allergies: "",
    medical_notes: "",
    blood_type: "",
    medical_aid: "",
    emergency_contact_name: "",
    emergency_contact_phone: "",
    home_address: "",
  };
}

function toMemberProfile(profile: MemberProfileForm): HouseholdMemberProfile {
  return {
    age_bracket: profile.age_bracket,
    phone: profile.phone.trim() || null,
    email: profile.email.trim() || null,
    allergies: profile.allergies.trim() || null,
    medical_notes: profile.medical_notes.trim() || null,
    blood_type: profile.blood_type.trim() || null,
    medical_aid: profile.medical_aid.trim() || null,
    emergency_contact_name: profile.emergency_contact_name.trim() || null,
    emergency_contact_phone: profile.emergency_contact_phone.trim() || null,
    home_address: profile.home_address.trim() || null,
  };
}

export default function HomeBasePage() {
  const [isLaunched, setIsLaunched] = useState(false);
  const [activeTab, setActiveTab] = useState<TabId>("pulse");
  const [activeGame, setActiveGame] =
    useState<NavigationState["activeGame"]>(null);
  const [canGoBack, setCanGoBack] = useState(false);
  const navigationDepthRef = useRef(0);
  const navigationRef = useRef<NavigationState>({
    isLaunched: false,
    activeTab: "pulse",
    activeGame: null,
    showRegister: false,
    showJoin: false,
  });
  const [showRegister, setShowRegister] = useState(false);
  const [showJoin, setShowJoin] = useState(false);
  const [authLoading, setAuthLoading] = useState(false);
  const [authError, setAuthError] = useState<string | null>(null);
  const [regFamilyName, setRegFamilyName] = useState("");
  const [regMemberName, setRegMemberName] = useState("");
  const [regRole, setRegRole] = useState<"parent" | "kid" | "caregiver">("parent");
  const [regSecondName, setRegSecondName] = useState("");
  const [regProfile, setRegProfile] = useState(() =>
    createMemberProfileForm("adult")
  );
  const [regSecondProfile, setRegSecondProfile] = useState(() =>
    createMemberProfileForm("kid")
  );
  const [joinCode, setJoinCode] = useState("");
  const [joinName, setJoinName] = useState("");
  const [joinRole, setJoinRole] = useState<"parent" | "kid" | "caregiver">("kid");
  const [joinProfile, setJoinProfile] = useState(() =>
    createMemberProfileForm("kid")
  );
  const [inviteShare, setInviteShare] = useState<{
    familyName: string;
    inviteCode: string;
    joinUrl: string;
    whatsAppUrl: string;
  } | null>(null);

  // Household & Family State
  const [household, setHousehold] = useState<Household>(DEMO_HOUSEHOLD);
  const [members, setMembers] = useState<HouseholdMember[]>(DEMO_MEMBERS);
  const [activeMemberId, setActiveMemberId] = useState<string>(
    DEMO_MEMBERS[0].id
  );

  // Safety & SOS
  const [sosOpen, setSosOpen] = useState(false);
  const [sosActive, setSosActive] = useState(false);
  const [armedResponseNumber, setArmedResponseNumber] =
    useState("053 831 0000");

  // Dinner & Groceries
  const [dinnerOptions, setDinnerOptions] = useState(DEMO_DINNER_OPTIONS);
  const [dinnerVotes, setDinnerVotes] =
    useState<DinnerVote[]>(DEMO_DINNER_VOTES);
  const [groceries, setGroceries] = useState<GroceryItem[]>(DEMO_GROCERIES);

  // Daily Pulse & Table Lock
  const [pulses, setPulses] = useState<DailyPulse[]>(DEMO_PULSES);
  const [powerUps, setPowerUps] = useState<string[]>(["+10s Time Freeze"]);

  // Toast
  const [toast, setToast] = useState<string | null>(null);
  const [themePlaying, setThemePlaying] = useState(false);
  const [themeError, setThemeError] = useState<string | null>(null);
  const themeTimeoutRef = useRef<number | null>(null);

  const applyNavigation = useCallback((navigation: NavigationState) => {
    navigationRef.current = navigation;
    setIsLaunched(navigation.isLaunched);
    setActiveTab(navigation.activeTab);
    setActiveGame(navigation.activeGame);
    setShowRegister(navigation.showRegister);
    setShowJoin(navigation.showJoin);
    if (typeof window !== "undefined") {
      const currentState = window.history.state;
      const baseState =
        typeof currentState === "object" && currentState !== null
          ? currentState
          : {};
      window.history.replaceState(
        {
          ...baseState,
          homeBaseNavigation: {
            navigation,
            index: navigationDepthRef.current,
          },
        },
        "",
        window.location.href
      );
      setCanGoBack(navigationDepthRef.current > 0);
    }
  }, []);

  const navigateTo = (
    navigation: NavigationState,
    replaceCurrent = false
  ) => {
    if (typeof window !== "undefined") {
      const currentState = window.history.state;
      const baseState =
        typeof currentState === "object" && currentState !== null
          ? currentState
          : {};
      if (replaceCurrent) {
        window.history.replaceState(
          {
            ...baseState,
            homeBaseNavigation: {
              navigation,
              index: navigationDepthRef.current,
            },
          },
          "",
          window.location.href
        );
      } else {
        navigationDepthRef.current += 1;
        window.history.pushState(
          {
            ...baseState,
            homeBaseNavigation: {
              navigation,
              index: navigationDepthRef.current,
            },
          },
          "",
          window.location.href
        );
      }
    }
    applyNavigation(navigation);
  };

  const goBack = () => {
    if (navigationDepthRef.current > 0 && typeof window !== "undefined") {
      window.history.back();
      return;
    }

    const current = navigationRef.current;
    if (current.showRegister || current.showJoin) {
      applyNavigation({
        ...current,
        showRegister: false,
        showJoin: false,
      });
    } else if (current.isLaunched) {
      applyNavigation({
        ...current,
        isLaunched: false,
        activeGame: null,
      });
    }
  };

  const navigateToTab = (tab: TabId) => {
    const current = navigationRef.current;
    if (current.activeTab === tab && current.activeGame === null) return;
    navigateTo({
      ...current,
      isLaunched: true,
      activeTab: tab,
      activeGame: null,
      showRegister: false,
      showJoin: false,
    });
  };

  const navigateHome = () => {
    const current = navigationRef.current;
    if (current.activeTab === "pulse" && current.activeGame === null) return;
    navigateTo({
      ...current,
      isLaunched: true,
      activeTab: "pulse",
      activeGame: null,
      showRegister: false,
      showJoin: false,
    });
  };

  const navigateToGame = (
    game: NonNullable<NavigationState["activeGame"]>
  ) => {
    const current = navigationRef.current;
    navigateTo({
      ...current,
      isLaunched: true,
      activeTab: "game_night",
      activeGame: game,
      showRegister: false,
      showJoin: false,
    });
  };

  useEffect(() => {
    const currentState = window.history.state;
    const baseState =
      typeof currentState === "object" && currentState !== null
        ? currentState
        : {};
    window.history.replaceState(
      {
        ...baseState,
        homeBaseNavigation: {
          navigation: navigationRef.current,
          index: navigationDepthRef.current,
        },
      },
      "",
      window.location.href
    );

    const handlePopState = (event: PopStateEvent) => {
      const state = event.state as
        | {
            homeBaseNavigation?: {
              navigation: NavigationState;
              index: number;
            };
          }
        | null;
      const previous = state?.homeBaseNavigation;
      if (!previous) return;
      navigationDepthRef.current = previous.index;
      applyNavigation(previous.navigation);
    };

    window.addEventListener("popstate", handlePopState);
    return () => window.removeEventListener("popstate", handlePopState);
  }, [applyNavigation]);

  const showToast = (msg: string) => {
    setToast(msg);
    setTimeout(() => setToast(null), 3000);
  };

  const handlePlayWelcomeTheme = async () => {
    setThemeError(null);
    try {
      const started = await soundEngine.playWelcomeTheme();
      if (!started) {
        setThemePlaying(false);
        setThemeError(
          "Audio is unavailable in this browser. Check your device volume."
        );
        return;
      }

      setThemePlaying(true);
      if (themeTimeoutRef.current !== null) {
        window.clearTimeout(themeTimeoutRef.current);
      }
      themeTimeoutRef.current = window.setTimeout(() => {
        setThemePlaying(false);
        themeTimeoutRef.current = null;
      }, 5200);
    } catch {
      setThemePlaying(false);
      setThemeError(
        "The melody could not start. Check browser audio permissions and device volume."
      );
    }
  };

  useEffect(
    () => () => {
      if (themeTimeoutRef.current !== null) {
        window.clearTimeout(themeTimeoutRef.current);
      }
    },
    []
  );

  useEffect(() => {
    const inviteCode = new URLSearchParams(window.location.search).get("invite");
    if (!inviteCode || !/^HB\d{4}$/i.test(inviteCode)) return;
    setJoinCode(inviteCode.toUpperCase());
    applyNavigation({
      ...navigationRef.current,
      showJoin: true,
      showRegister: false,
    });
  }, [applyNavigation]);

  const activeMember =
    members.find((m) => m.id === activeMemberId) || members[0];

  // 1-Tap Arrival Pulse with Geolocation + graceful fallback
  const handleSendArrivalPulse = (status: string, locationLabel: string) => {
    const updateMember = (lat: number | null, lng: number | null) => {
      setMembers((prev) =>
        prev.map((m) =>
          m.id === activeMember.id
            ? {
                ...m,
                current_status: status,
                last_location_label: locationLabel,
                last_lat: lat ?? m.last_lat,
                last_lng: lng ?? m.last_lng,
                updated_at: new Date().toISOString(),
              }
            : m
        )
      );
      soundEngine.playSuccess();
      showToast(`${activeMember.display_name}: ${status}`);
      if (!household.id.startsWith("hh-") && !household.id.startsWith("demo-")) {
        void syncMemberStatus(activeMember.id, status, locationLabel, lat, lng);
      }
    };

    if (typeof navigator !== "undefined" && navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => updateMember(pos.coords.latitude, pos.coords.longitude),
        () => updateMember(null, null),
        { timeout: 3000 }
      );
    } else {
      updateMember(null, null);
    }
  };

  const handleTriggerSos = () => {
    soundEngine.playSosAlert();
    setSosActive(true);
    setSosOpen(true);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === activeMember.id
          ? {
              ...m,
              current_status: "SOS Active",
              updated_at: new Date().toISOString(),
            }
          : m
      )
    );
  };

  const handleResolveSos = () => {
    setSosActive(false);
    setSosOpen(false);
    setMembers((prev) =>
      prev.map((m) =>
        m.id === activeMember.id
          ? {
              ...m,
              current_status: "Home Safe",
              updated_at: new Date().toISOString(),
            }
          : m
      )
    );
    showToast("SOS resolved. Family notified you are safe.");
  };

  const handleDinnerVote = (optionId: string, vote: "yes" | "no") => {
    setDinnerVotes((prev) => {
      const filtered = prev.filter(
        (v) =>
          !(v.dinner_option_id === optionId && v.member_id === activeMember.id)
      );
      return [
        ...filtered,
        {
          id: `v-${Date.now()}`,
          dinner_option_id: optionId,
          member_id: activeMember.id,
          vote,
        },
      ];
    });
    soundEngine.playTick();
  };

  const handleAddIngredientsToGrocery = (ingredients: string[]) => {
    setGroceries((prev) => {
      const existingNames = new Set(
        prev.map((g) => g.item_name.toLowerCase())
      );
      const additions: GroceryItem[] = ingredients
        .filter((ing) => !existingNames.has(ing.toLowerCase()))
        .map((ing, i) => ({
          id: `g-${Date.now()}-${i}`,
          household_id: household.id,
          item_name: ing,
          is_checked: false,
        }));
      return [...additions, ...prev];
    });
    soundEngine.playSuccess();
    showToast("Missing ingredients added to shopping list!");
  };

  const handleToggleGrocery = (id: string) => {
    setGroceries((prev) =>
      prev.map((g) => (g.id === id ? { ...g, is_checked: !g.is_checked } : g))
    );
  };

  const handleAddGroceryItem = (name: string) => {
    setGroceries((prev) => [
      {
        id: `g-${Date.now()}`,
        household_id: household.id,
        item_name: name,
        is_checked: false,
      },
      ...prev,
    ]);
  };

  const handleSubmitDailyPulse = (question: string, answer: string) => {
    setPulses((prev) => [
      ...prev.filter((p) => p.member_id !== activeMember.id),
      {
        id: `p-${Date.now()}`,
        household_id: household.id,
        member_id: activeMember.id,
        question,
        answer,
        pulse_date: new Date().toISOString().slice(0, 10),
      },
    ]);
    soundEngine.playSuccess();
    showToast("Daily Pulse answer saved!");
    if (!household.id.startsWith("hh-") && !household.id.startsWith("demo-")) {
      void saveDailyPulseInSupabase({
        householdId: household.id,
        memberId: activeMember.id,
        question,
        answer,
      });
    }
  };

  const handleCompleteTableLock = (reward: string) => {
    setHousehold((h) => ({ ...h, table_lock_streak: h.table_lock_streak + 1 }));
    setPowerUps((p) => [...p, reward]);
    showToast(`Table Lock complete! Unlocked ${reward}`);
  };

  useEffect(() => {
    if (!isLaunched || !supabase || household.id.startsWith("hh-") || household.id.startsWith("demo-")) {
      return;
    }
    const channel = supabase
      .channel(`household-${household.id}`)
      .on(
        "postgres_changes",
        {
          event: "*",
          schema: "public",
          table: "household_members",
          filter: `household_id=eq.${household.id}`,
        },
        (payload) => {
          if (payload.eventType === "UPDATE" && payload.new) {
            const updated = payload.new as HouseholdMember;
            setMembers((prev) =>
              prev.map((m) => (m.id === updated.id ? { ...m, ...updated } : m))
            );
          } else if (payload.eventType === "INSERT" && payload.new) {
            const inserted = payload.new as HouseholdMember;
            setMembers((prev) =>
              prev.some((m) => m.id === inserted.id) ? prev : [...prev, inserted]
            );
          }
        }
      )
      .subscribe();

    return () => {
      void supabase?.removeChannel(channel);
    };
  }, [isLaunched, household.id]);

  const handleRegisterFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!regFamilyName.trim() || !regMemberName.trim()) {
      setAuthError("Enter a family name and your name to continue.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);

    try {
      const result = await createHouseholdInSupabase({
        familyName: regFamilyName,
        memberName: regMemberName,
        role: regRole,
        profile: toMemberProfile(regProfile),
        secondMember: regSecondName.trim()
          ? {
              displayName: regSecondName,
              profile: toMemberProfile(regSecondProfile),
            }
          : null,
      });
      if (result) {
        const joinUrl = new URL("/", window.location.origin);
        joinUrl.searchParams.set("invite", result.household.invite_code);
        const message = [
          `Join ${result.household.name} on HomeBase!`,
          `Invite code: ${result.household.invite_code}`,
          `Open this link to join: ${joinUrl.toString()}`,
        ].join("\n");
        setInviteShare({
          familyName: result.household.name,
          inviteCode: result.household.invite_code,
          joinUrl: joinUrl.toString(),
          whatsAppUrl: `https://api.whatsapp.com/send?text=${encodeURIComponent(message)}`,
        });
        setHousehold(result.household);
        setMembers(result.members);
        setActiveMemberId(result.activeMemberId);
        setDinnerVotes([]);
        setPulses([]);
        navigateTo(
          {
            ...navigationRef.current,
            isLaunched: true,
            activeTab: "pulse",
            activeGame: null,
            showRegister: false,
            showJoin: false,
          },
          true
        );
        return;
      }

      const inviteCode = `HB${Math.floor(1000 + Math.random() * 9000)}`;
      const newHouseholdId = `hh-${Date.now()}`;
      const newHousehold: Household = {
        id: newHouseholdId,
        name: regFamilyName.trim(),
        invite_code: inviteCode,
        table_lock_streak: 1,
        created_at: new Date().toISOString(),
      };
      const primaryMember: HouseholdMember = {
        id: `m-${Date.now()}-1`,
        household_id: newHouseholdId,
        user_id: null,
        display_name: regMemberName.trim(),
        role: regRole,
        ...toMemberProfile(regProfile),
        current_status: "Home Safe",
        battery_level: 100,
        last_location_label: "Home",
        last_lat: -28.7383,
        last_lng: 24.7637,
        updated_at: new Date().toISOString(),
      };
      const newMembers: HouseholdMember[] = [primaryMember];
      if (regSecondName.trim()) {
        newMembers.push({
          ...primaryMember,
          id: `m-${Date.now()}-2`,
          display_name: regSecondName.trim(),
          role: "kid",
          ...toMemberProfile(regSecondProfile),
          battery_level: 92,
        });
      }
      setHousehold(newHousehold);
      setMembers(newMembers);
      setActiveMemberId(primaryMember.id);
      setDinnerVotes([]);
      setPulses([]);
      navigateTo(
        {
          ...navigationRef.current,
          isLaunched: true,
          activeTab: "pulse",
          activeGame: null,
          showRegister: false,
          showJoin: false,
        },
        true
      );
      showToast(
        "Created an offline demo household. Invite codes require a connection."
      );
    } catch (err) {
      setAuthError(
        err instanceof Error ? err.message : "Could not create household."
      );
    } finally {
      setAuthLoading(false);
    }
  };

  const handleJoinFamily = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!joinCode.trim() || !joinName.trim()) {
      setAuthError("Enter an invite code and your name to continue.");
      return;
    }
    setAuthLoading(true);
    setAuthError(null);
    try {
      const result = await joinHouseholdByInviteCode({
        inviteCode: joinCode,
        memberName: joinName,
        role: joinRole,
        profile: toMemberProfile(joinProfile),
      });
      setHousehold(result.household);
      setMembers(result.members);
      setActiveMemberId(result.activeMemberId);
      setDinnerVotes([]);
      setPulses([]);
      navigateTo(
        {
          ...navigationRef.current,
          isLaunched: true,
          activeTab: "pulse",
          activeGame: null,
          showRegister: false,
          showJoin: false,
        },
        true
      );
      showToast(`Joined "${result.household.name}"!`);
    } catch (err) {
      setAuthError(err instanceof Error ? err.message : "Could not join family.");
    } finally {
      setAuthLoading(false);
    }
  };

  if (!isLaunched) {
    return (
      <main className="landing-page min-h-screen bg-gradient-to-b from-[#1D4ED8] via-[#2563EB] to-[#EFF6FF] flex items-center justify-center p-4">
        <div className="landing-card w-full max-w-[430px] bg-white rounded-[2.25rem] border-4 border-white/80 shadow-2xl overflow-hidden">
          {/* Top Mobile-App Hero Header */}
          <div className="landing-hero bg-gradient-to-br from-[#1E3A8A] via-[#1D4ED8] to-[#3B82F6] text-white px-6 pt-7 pb-6 text-center space-y-3">
            <div className="w-14 h-14 mx-auto rounded-2xl bg-white/15 backdrop-blur-md border border-white/25 flex items-center justify-center shadow-lg">
              <ShieldCheck className="w-8 h-8 text-amber-300" />
            </div>
            <div className="space-y-1">
              <h1 className="text-2xl font-black tracking-tight">HomeBase</h1>
              <p className="text-sm font-bold text-amber-300">
                Safe by day. Together by night.
              </p>
            </div>

            <LandingFamilyScene />

            {/* Fun Interactive App Pill Strip */}
            <div className="grid grid-cols-4 gap-1.5 pt-2">
              <div className="landing-feature rounded-2xl bg-white/15 border border-white/20 py-2 px-1 text-center">
                <div className="text-base">📍</div>
                <div className="text-[10px] font-bold text-white/95">Pulse</div>
              </div>
              <div className="landing-feature rounded-2xl bg-white/15 border border-white/20 py-2 px-1 text-center">
                <div className="text-base">🍔</div>
                <div className="text-[10px] font-bold text-white/95">Dinner</div>
              </div>
              <div className="landing-feature rounded-2xl bg-white/15 border border-white/20 py-2 px-1 text-center">
                <div className="text-base">🔒</div>
                <div className="text-[10px] font-bold text-white/95">Lock</div>
              </div>
              <div className="landing-feature rounded-2xl bg-white/15 border border-white/20 py-2 px-1 text-center">
                <div className="text-base">🎮</div>
                <div className="text-[10px] font-bold text-white/95">Games</div>
              </div>
            </div>
            <button
              type="button"
              onClick={handlePlayWelcomeTheme}
              disabled={themePlaying}
              className="mx-auto inline-flex min-h-[40px] items-center gap-2 rounded-full border border-white/30 bg-white/10 px-4 text-xs font-bold text-white transition hover:bg-white/20 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white"
            >
              <Music2 className="h-4 w-4 text-amber-300" />
              {themePlaying ? "Playing HomeBase melody..." : "Play HomeBase melody"}
            </button>
            {themeError && (
              <p role="alert" className="text-xs font-medium text-amber-100">
                {themeError}
              </p>
            )}
          </div>

          {/* Mobile App Action Body */}
          <div className="landing-actions p-6 space-y-4 text-center bg-white">
            <button
              type="button"
              onClick={() =>
                navigateTo({
                  ...navigationRef.current,
                  isLaunched: true,
                  activeTab: "pulse",
                  activeGame: null,
                  showRegister: false,
                  showJoin: false,
                })
              }
              className="w-full min-h-[52px] px-4 py-3 rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm shadow-md flex items-center justify-center gap-2 transition active:scale-[0.98]"
            >
              <Sparkles className="w-4 h-4 shrink-0 text-amber-300" />
              <span>
                Launch Instant Demo Family (The Pandor / Boraine Household)
              </span>
            </button>

            <div className="relative flex py-0.5 items-center">
              <div className="flex-grow border-t border-slate-200" />
              <span className="flex-shrink mx-3 text-[11px] font-semibold text-[#475569] uppercase">
                or
              </span>
              <div className="flex-grow border-t border-slate-200" />
            </div>

          {!showRegister && !showJoin ? (
            <div className="space-y-2.5">
              <button
                type="button"
                onClick={() => {
                  navigateTo({
                    ...navigationRef.current,
                    showRegister: true,
                    showJoin: false,
                  });
                  setAuthError(null);
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 text-[#1D4ED8] border border-blue-200 font-bold text-sm transition"
              >
                Register a New Family
              </button>
              <button
                type="button"
                onClick={() => {
                  navigateTo({
                    ...navigationRef.current,
                    showRegister: false,
                    showJoin: true,
                  });
                  setAuthError(null);
                }}
                className="w-full min-h-[44px] px-4 py-2.5 rounded-2xl bg-white hover:bg-slate-50 text-[#0F172A] border border-slate-200 font-bold text-sm transition"
              >
                Join a Family (Invite Code)
              </button>
            </div>
          ) : showJoin ? (
            <form
              onSubmit={handleJoinFamily}
              className="landing-form text-left space-y-3 bg-[#EFF6FF]/60 p-4 rounded-2xl border border-blue-100"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                  Join Existing Household
                </p>
                <button
                  type="button"
                  onClick={goBack}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Back
                </button>
              </div>
              {authError && (
                <p className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-xl">
                  {authError}
                </p>
              )}
              <input
                type="text"
                required
                value={joinCode}
                onChange={(e) => setJoinCode(e.target.value.toUpperCase())}
                placeholder="Invite Code (e.g. HB7447)"
                maxLength={6}
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white uppercase tracking-widest font-bold"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={joinName}
                  onChange={(e) => setJoinName(e.target.value)}
                  placeholder="Your Name"
                  className="min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                />
                <select
                  value={joinRole}
                  onChange={(e) => {
                    const role = e.target.value as "parent" | "kid" | "caregiver";
                    setJoinRole(role);
                    setJoinProfile((profile) => ({
                      ...profile,
                      age_bracket:
                        role === "kid"
                          ? "kid"
                          : profile.age_bracket === "kid"
                            ? "adult"
                            : profile.age_bracket,
                    }));
                  }}
                  required
                  className="min-h-[42px] px-2 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="parent">Parent</option>
                  <option value="kid">Kid</option>
                  <option value="caregiver">Caregiver</option>
                </select>
              </div>
              <MemberDetailsFields
                label="Your"
                profile={joinProfile}
                onChange={setJoinProfile}
              />
              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#1E40AF] disabled:opacity-60 text-white font-bold text-sm"
              >
                {authLoading ? "Joining..." : "Join Household"}
              </button>
            </form>
          ) : (
            <form
              onSubmit={handleRegisterFamily}
              className="landing-form text-left space-y-3 bg-[#EFF6FF]/60 p-4 rounded-2xl border border-blue-100"
            >
              <div className="flex items-center justify-between">
                <p className="text-xs font-bold text-[#1D4ED8] uppercase tracking-wider">
                  Create Your Household
                </p>
                <button
                  type="button"
                  onClick={() => {
                    goBack();
                    setAuthError(null);
                  }}
                  className="text-xs font-semibold text-slate-500 hover:text-slate-800"
                >
                  Back
                </button>
              </div>
              {authError && (
                <p
                  role="alert"
                  className="text-xs font-semibold text-red-600 bg-red-50 px-3 py-2 rounded-xl"
                >
                  {authError}
                </p>
              )}
              <input
                type="text"
                required
                maxLength={100}
                value={regFamilyName}
                onChange={(e) => setRegFamilyName(e.target.value)}
                placeholder="Family Name (e.g. The Jacobs Family)"
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
              />
              <div className="grid grid-cols-2 gap-2">
                <input
                  type="text"
                  required
                  maxLength={100}
                  value={regMemberName}
                  onChange={(e) => setRegMemberName(e.target.value)}
                  placeholder="Your Name"
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                />
                <select
                  value={regRole}
                  onChange={(e) => {
                    const role = e.target.value as "parent" | "kid" | "caregiver";
                    setRegRole(role);
                    setRegProfile((profile) => ({
                      ...profile,
                      age_bracket:
                        role === "kid"
                          ? "kid"
                          : profile.age_bracket === "kid"
                            ? "adult"
                            : profile.age_bracket,
                    }));
                  }}
                  required
                  className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
                >
                  <option value="parent">Parent</option>
                  <option value="caregiver">Caregiver</option>
                  <option value="kid">Kid</option>
                </select>
              </div>
              <MemberDetailsFields
                label="Your"
                profile={regProfile}
                onChange={setRegProfile}
              />
              <input
                type="text"
                value={regSecondName}
                onChange={(e) => setRegSecondName(e.target.value)}
                maxLength={100}
                placeholder="Add 2nd Family Member (optional)"
                className="w-full min-h-[42px] px-3 rounded-xl border border-slate-300 text-sm bg-white"
              />
              {regSecondName.trim() && (
                <MemberDetailsFields
                  label={`${regSecondName.trim()}'s`}
                  profile={regSecondProfile}
                  onChange={setRegSecondProfile}
                />
              )}
              <button
                type="submit"
                disabled={authLoading}
                className="w-full min-h-[44px] rounded-xl bg-[#1D4ED8] hover:bg-[#2563EB] disabled:opacity-60 text-white font-bold text-sm transition"
              >
                {authLoading ? "Creating..." : "Create Family &amp; Enter HomeBase"}
              </button>
            </form>
          )}

          <div className="pt-2 border-t border-slate-100 text-xs text-[#475569]">
            Pre-populated with Kimberley, SA family status, ICE medical cards,
            Mzansi dinner deck, and 4 offline-ready family games.
          </div>
          </div>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-[#EFF6FF] flex justify-center gap-6 lg:py-6 lg:px-4">
      {/* Main Mobile-First App Shell (max-w 480px) */}
      <div className="w-full max-w-[480px] h-dvh lg:h-[820px] lg:rounded-3xl lg:border lg:border-blue-200 lg:shadow-xl bg-[#EFF6FF] flex flex-col overflow-hidden relative">
        <HeaderAndStrip
          household={household}
          members={members}
          activeMemberId={activeMember.id}
          onTriggerSos={handleTriggerSos}
          sosActive={sosActive}
        />
        <SoundControls />
        <div className="flex items-center justify-between border-b border-blue-100 bg-white px-4 py-2">
          <button
            type="button"
            onClick={goBack}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#1D4ED8] transition hover:bg-blue-50"
            aria-label={
              canGoBack
                ? "Go back to the previous screen"
                : "Return to the welcome screen"
            }
          >
            <ArrowLeft className="h-4 w-4" />
            Back
          </button>
          <button
            type="button"
            onClick={navigateHome}
            className="inline-flex min-h-[40px] items-center gap-2 rounded-xl px-3 text-sm font-bold text-[#1D4ED8] transition hover:bg-blue-50"
            aria-label="Go to HomeBase Pulse"
          >
            <House className="h-4 w-4" />
            Home
          </button>
        </div>

        {/* Toast */}
        {toast && (
          <div className="mx-4 mt-3 px-4 py-2.5 rounded-2xl bg-[#0F172A] text-white text-xs font-bold text-center shadow-lg">
            {toast}
          </div>
        )}

        {/* Scrollable Content */}
        <main className="flex-1 p-4 pb-24 overflow-y-auto">
          {activeTab === "pulse" && (
            <PulseSafetyTab
              activeMember={activeMember}
              members={members}
              pulses={pulses}
              onSendArrivalPulse={handleSendArrivalPulse}
              onTriggerSosDrill={handleTriggerSos}
              onSubmitDailyPulse={handleSubmitDailyPulse}
            />
          )}
          {activeTab === "dinner" && (
            <DinnerSwipeTab
              options={dinnerOptions}
              votes={dinnerVotes}
              members={members}
              activeMember={activeMember}
              groceries={groceries}
              onVote={handleDinnerVote}
              onAddIngredientsToGrocery={handleAddIngredientsToGrocery}
              onToggleGrocery={handleToggleGrocery}
              onAddGroceryItem={handleAddGroceryItem}
              onAddMeal={async (meal) => {
                const isRealHousehold =
                  !household.id.startsWith("hh-") &&
                  !household.id.startsWith("demo-");
                const saved = isRealHousehold
                  ? await createDinnerOptionInSupabase({
                      householdId: household.id,
                      ...meal,
                    })
                  : null;
                const newOption = saved ?? {
                  id: `meal-${Date.now()}`,
                  household_id: household.id,
                  title: meal.title,
                  prep_time_mins: meal.prepTimeMins,
                  tags: meal.tags,
                  ingredients: meal.ingredients,
                  vote_date: new Date().toISOString().slice(0, 10),
                };
                setDinnerOptions((prev) => [newOption, ...prev]);
                showToast(`Added "${meal.title}" to Dinner Swipe Deck!`);
              }}
            />
          )}
          {activeTab === "table_lock" && (
            <TableLockTab
              streak={household.table_lock_streak}
              powerUps={powerUps}
              onCompleteTableLock={handleCompleteTableLock}
            />
          )}
          {activeTab === "game_night" && (
            <GameNightTab
              activeGame={activeGame}
              members={members}
              activeMember={activeMember}
              pulses={pulses}
              dinnerOptions={dinnerOptions}
              dinnerVotes={dinnerVotes}
              powerUps={powerUps}
              onConsumePowerUp={(idx) =>
                setPowerUps((prev) => prev.filter((_, i) => i !== idx))
              }
              onOpenGame={navigateToGame}
              onBackGame={goBack}
            />
          )}
        </main>

        {/* Bottom Tab Bar Navigation (44px+ tap targets) */}
        <nav className="sticky bottom-0 z-20 bg-white border-t border-blue-100 px-2 py-1.5 grid grid-cols-4 gap-1">
          <NavButton
            active={activeTab === "pulse"}
            onClick={() => navigateToTab("pulse")}
            icon={<ShieldCheck className="w-5 h-5" />}
            label="Pulse"
          />
          <NavButton
            active={activeTab === "dinner"}
            onClick={() => navigateToTab("dinner")}
            icon={<UtensilsCrossed className="w-5 h-5" />}
            label="Dinner"
          />
          <NavButton
            active={activeTab === "table_lock"}
            onClick={() => navigateToTab("table_lock")}
            icon={<Lock className="w-5 h-5" />}
            label="Table Lock"
          />
          <NavButton
            active={activeTab === "game_night"}
            onClick={() => navigateToTab("game_night")}
            icon={<Gamepad2 className="w-5 h-5" />}
            label="Game Night"
          />
        </nav>

        <SosOverlay
          isOpen={sosOpen}
          onClose={() => setSosOpen(false)}
          onResolve={handleResolveSos}
          activeMember={activeMember}
          armedResponseNumber={armedResponseNumber}
          onChangeArmedResponse={setArmedResponseNumber}
        />

      </div>

      {inviteShare && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 p-4">
          <section
            role="dialog"
            aria-modal="true"
            aria-labelledby="invite-share-title"
            className="w-full max-w-sm rounded-3xl bg-white p-5 shadow-2xl space-y-4"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <h2
                  id="invite-share-title"
                  className="text-lg font-black text-[#0F172A]"
                >
                  Invite your family
                </h2>
                <p className="mt-1 text-sm text-[#475569]">
                  Choose family members in WhatsApp, then tap Send.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setInviteShare(null)}
                aria-label="Close invite dialog"
                className="min-h-[40px] px-3 rounded-xl bg-slate-100 text-slate-600 text-xs font-bold"
              >
                Later
              </button>
            </div>

            <div className="rounded-2xl border border-blue-100 bg-[#EFF6FF] p-4">
              <p className="text-xs font-bold uppercase tracking-wide text-[#1D4ED8]">
                {inviteShare.familyName} invite code
              </p>
              <p className="mt-1 text-2xl font-black tracking-[0.2em] text-[#0F172A]">
                {inviteShare.inviteCode}
              </p>
              <p className="mt-2 break-all text-xs text-[#475569]">
                {inviteShare.joinUrl}
              </p>
            </div>

            <a
              href={inviteShare.whatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[#25D366] px-4 py-3 text-sm font-extrabold text-white transition hover:bg-[#1FB85A]"
            >
              <MessageCircle className="h-5 w-5" />
              Share invite on WhatsApp
            </a>
            <p className="text-center text-[11px] text-[#64748B]">
              WhatsApp opens with the code and join link ready. You choose
              recipients and send the message.
            </p>
          </section>
        </div>
      )}

      {/* Desktop Side-Panel: Simulate Second Family Member */}
      <aside className="hidden lg:block w-80 shrink-0">
        <div className="sticky top-6 bg-white rounded-3xl border border-blue-100 p-5 shadow-sm space-y-4">
          <div className="flex items-center gap-2">
            <UserCheck className="w-5 h-5 text-[#1D4ED8]" />
            <div>
              <h2 className="text-sm font-bold text-[#0F172A]">
                Simulate Family Member
              </h2>
              <p className="text-xs text-[#475569]">
                Test multi-member flows solo
              </p>
            </div>
          </div>

          <div className="space-y-2">
            {members.map((m) => {
              const isCurrent = m.id === activeMember.id;
              return (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => {
                    setActiveMemberId(m.id);
                    showToast(`Switched active view to ${m.display_name}`);
                  }}
                  className={`w-full p-3 rounded-2xl border text-left flex items-center justify-between transition ${
                    isCurrent
                      ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                      : "bg-[#EFF6FF]/60 text-[#0F172A] border-blue-100 hover:bg-[#EFF6FF]"
                  }`}
                >
                  <div>
                    <p className="text-xs font-bold">{m.display_name}</p>
                    <p
                      className={`text-[10px] capitalize ${
                        isCurrent ? "text-blue-100" : "text-[#475569]"
                      }`}
                    >
                      {m.role} • {m.age_bracket}
                    </p>
                  </div>
                  <span
                    className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                      isCurrent
                        ? "bg-white/20 text-white"
                        : "bg-white text-[#1D4ED8]"
                    }`}
                  >
                    {isCurrent ? "Active" : "Switch"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>
      </aside>
    </div>
  );
}

function MemberDetailsFields({
  profile,
  onChange,
  label,
}: {
  profile: MemberProfileForm;
  onChange: React.Dispatch<React.SetStateAction<MemberProfileForm>>;
  label: string;
}) {
  const update = (field: keyof MemberProfileForm, value: string) => {
    onChange((current) => ({ ...current, [field]: value }));
  };

  return (
    <details className="rounded-xl border border-slate-200 bg-white px-3 py-2.5">
      <summary className="cursor-pointer text-xs font-bold text-[#1D4ED8]">
        {label} — optional profile and safety details
      </summary>
      <p className="mt-2 text-[11px] leading-relaxed text-slate-500">
        Share only what you choose. These details are visible to members of
        your household.
      </p>
      <div className="mt-3 space-y-2.5">
        <label className="block text-xs font-semibold text-slate-700">
          Age group
          <select
            value={profile.age_bracket}
            onChange={(event) => update("age_bracket", event.target.value)}
            className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 bg-white px-3 text-sm"
          >
            <option value="kid">Child</option>
            <option value="teen">Teen</option>
            <option value="adult">Adult</option>
          </select>
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-semibold text-slate-700">
            Phone
            <input
              type="tel"
              maxLength={32}
              autoComplete="tel"
              value={profile.phone}
              onChange={(event) => update("phone", event.target.value)}
              placeholder="+27..."
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-2 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Email
            <input
              type="email"
              maxLength={254}
              autoComplete="email"
              value={profile.email}
              onChange={(event) => update("email", event.target.value)}
              placeholder="name@example.com"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-2 text-sm"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-slate-700">
          Allergies
          <input
            type="text"
            maxLength={2000}
            value={profile.allergies}
            onChange={(event) => update("allergies", event.target.value)}
            placeholder="Optional"
            className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-3 text-sm"
          />
        </label>
        <label className="block text-xs font-semibold text-slate-700">
          Other medical notes
          <textarea
            maxLength={2000}
            rows={2}
            value={profile.medical_notes}
            onChange={(event) => update("medical_notes", event.target.value)}
            placeholder="Optional information responders should know"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </label>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-semibold text-slate-700">
            Blood type
            <input
              type="text"
              maxLength={50}
              value={profile.blood_type}
              onChange={(event) => update("blood_type", event.target.value)}
              placeholder="Optional"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-2 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Medical aid / plan
            <input
              type="text"
              maxLength={100}
              value={profile.medical_aid}
              onChange={(event) => update("medical_aid", event.target.value)}
              placeholder="Optional"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-2 text-sm"
            />
          </label>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <label className="block text-xs font-semibold text-slate-700">
            Emergency contact
            <input
              type="text"
              maxLength={100}
              autoComplete="off"
              value={profile.emergency_contact_name}
              onChange={(event) =>
                update("emergency_contact_name", event.target.value)
              }
              placeholder="Contact name"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-2 text-sm"
            />
          </label>
          <label className="block text-xs font-semibold text-slate-700">
            Contact phone
            <input
              type="tel"
              maxLength={32}
              value={profile.emergency_contact_phone}
              onChange={(event) =>
                update("emergency_contact_phone", event.target.value)
              }
              placeholder="Phone number"
              className="mt-1 min-h-[40px] w-full rounded-xl border border-slate-300 px-2 text-sm"
            />
          </label>
        </div>

        <label className="block text-xs font-semibold text-slate-700">
          Home address
          <textarea
            maxLength={500}
            rows={2}
            autoComplete="street-address"
            value={profile.home_address}
            onChange={(event) => update("home_address", event.target.value)}
            placeholder="Optional"
            className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm"
          />
        </label>
      </div>
    </details>
  );
}

function NavButton({
  active,
  onClick,
  icon,
  label,
}: {
  active: boolean;
  onClick: () => void;
  icon: React.ReactNode;
  label: string;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`min-h-[48px] rounded-2xl flex flex-col items-center justify-center gap-0.5 transition ${
        active
          ? "bg-[#EFF6FF] text-[#1D4ED8] font-bold"
          : "text-[#475569] hover:bg-slate-50 font-medium"
      }`}
    >
      {icon}
      <span className="text-[11px]">{label}</span>
    </button>
  );
}
