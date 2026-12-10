"use client";

import React, { useEffect, useMemo, useState } from "react";
import {
  ArrowLeft,
  Check,
  Gamepad2,
  SkipForward,
  Smartphone,
  Sparkles,
  Timer,
  Users,
  WifiOff,
  Zap,
} from "lucide-react";
import type {
  DailyPulse,
  DinnerOption,
  DinnerVote,
  GameMode,
  GameType,
  HouseholdMember,
} from "@/types/supabase";
import {
  BUZZER_TRIVIA,
  CHARADES_DECKS,
  THIRTY_SECONDS_DECKS,
} from "@/lib/demo-data";
import { soundEngine } from "@/lib/sound";

interface GameNightTabProps {
  members: HouseholdMember[];
  activeMember: HouseholdMember;
  pulses: DailyPulse[];
  dinnerOptions: DinnerOption[];
  dinnerVotes: DinnerVote[];
  powerUps: string[];
  onConsumePowerUp: (idx: number) => void;
}

export function GameNightTab({
  members,
  activeMember,
  pulses,
  dinnerOptions,
  dinnerVotes,
  powerUps,
  onConsumePowerUp,
}: GameNightTabProps) {
  const [mode, setMode] = useState<GameMode>("pass_and_play");
  const [roomPin] = useState("4029");
  const [activeGame, setActiveGame] = useState<GameType | null>(null);

  if (activeGame === "30_seconds") {
    return (
      <ThirtySecondsGame
        powerUps={powerUps}
        onConsumePowerUp={onConsumePowerUp}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === "family_trivia") {
    return (
      <FamilyKnowsYouGame
        members={members}
        pulses={pulses}
        dinnerOptions={dinnerOptions}
        dinnerVotes={dinnerVotes}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === "buzzer_blitz") {
    return (
      <BuzzerBlitzGame
        members={members}
        activeMember={activeMember}
        onBack={() => setActiveGame(null)}
      />
    );
  }
  if (activeGame === "forehead_charades") {
    return <ForeheadCharadesGame onBack={() => setActiveGame(null)} />;
  }

  return (
    <div className="space-y-5">
      {/* Room Launcher */}
      <section className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Gamepad2 className="w-5 h-5 text-[#1D4ED8]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              Family Game Night Console
            </h2>
          </div>
          <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
            PIN: {roomPin}
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() => setMode("pass_and_play")}
            className={`min-h-[52px] p-3 rounded-2xl border text-left transition ${
              mode === "pass_and_play"
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                : "bg-[#EFF6FF] text-[#0F172A] border-blue-200"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <WifiOff className="w-3.5 h-3.5" />
              Pass & Play
            </div>
            <p
              className={`text-[10px] mt-0.5 ${
                mode === "pass_and_play" ? "text-blue-100" : "text-[#475569]"
              }`}
            >
              1 Phone • Load-Shedding Offline
            </p>
          </button>

          <button
            type="button"
            onClick={() => setMode("couch_sync")}
            className={`min-h-[52px] p-3 rounded-2xl border text-left transition ${
              mode === "couch_sync"
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                : "bg-[#EFF6FF] text-[#0F172A] border-blue-200"
            }`}
          >
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Users className="w-3.5 h-3.5" />
              Couch Sync
            </div>
            <p
              className={`text-[10px] mt-0.5 ${
                mode === "couch_sync" ? "text-blue-100" : "text-[#475569]"
              }`}
            >
              Multi-Phone • 4-Digit PIN
            </p>
          </button>
        </div>
      </section>

      {/* 4 Built-in SA Games */}
      <div className="grid grid-cols-1 gap-3">
        <GameCard
          title="30 Seconds — Mzansi Edition"
          desc="Describe 5 South African terms before the 30s buzzer!"
          badge="Team Blue vs White"
          onClick={() => setActiveGame("30_seconds")}
        />
        <GameCard
          title="How Well Do You Know Your Family?"
          desc="Generated from tonight's Daily Pulses & Dinner Votes."
          badge="Dynamic Quiz"
          onClick={() => setActiveGame("family_trivia")}
        />
        <GameCard
          title="Buzzer Trivia Blitz (Age-Balanced)"
          desc="Haptic BUZZ button with kid, teen & adult question routing."
          badge="Fastest Finger"
          onClick={() => setActiveGame("buzzer_blitz")}
        />
        <GameCard
          title="Forehead Charades (Heads-Up Mode)"
          desc="Tilt phone or tap left/right for SA Wildlife & Adverts."
          badge="Gyro + Tap"
          onClick={() => setActiveGame("forehead_charades")}
        />
      </div>
    </div>
  );
}

function GameCard({
  title,
  desc,
  badge,
  onClick,
}: {
  title: string;
  desc: string;
  badge: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className="w-full text-left bg-white hover:bg-[#EFF6FF]/60 rounded-3xl border border-blue-100 p-4 shadow-sm transition active:scale-[0.99] flex items-center justify-between gap-3"
    >
      <div className="space-y-1">
        <span className="inline-block px-2.5 py-0.5 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-[10px] font-bold">
          {badge}
        </span>
        <h3 className="text-sm font-extrabold text-[#0F172A]">{title}</h3>
        <p className="text-xs text-[#475569]">{desc}</p>
      </div>
      <div className="w-10 h-10 rounded-2xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
        <Gamepad2 className="w-5 h-5" />
      </div>
    </button>
  );
}

/* ---------------- GAME 1: 30 SECONDS MZANSI ---------------- */
function ThirtySecondsGame({
  powerUps,
  onConsumePowerUp,
  onBack,
}: {
  powerUps: string[];
  onConsumePowerUp: (idx: number) => void;
  onBack: () => void;
}) {
  const categories = Object.keys(THIRTY_SECONDS_DECKS);
  const [category, setCategory] = useState(categories[0]);
  const [cardIdx, setCardIdx] = useState(0);
  const [team, setTeam] = useState<"Blue" | "White">("Blue");
  const [scores, setScores] = useState({ Blue: 0, White: 0 });
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);

  const cards = THIRTY_SECONDS_DECKS[category];
  const currentWords = cards[cardIdx % cards.length];

  useEffect(() => {
    if (!running) return;
    const t = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(t);
          setRunning(false);
          soundEngine.playBuzzer();
          return 0;
        }
        if (prev <= 6) soundEngine.playTick();
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(t);
  }, [running]);

  const startRound = () => {
    setTimeLeft(30);
    setRunning(true);
    soundEngine.playTick();
  };

  const handleGotIt = () => {
    if (!running) return;
    soundEngine.playSuccess();
    setScores((s) => ({ ...s, [team]: s[team] + 1 }));
    setCardIdx((i) => i + 1);
  };

  const handleSkip = () => {
    if (!running) return;
    soundEngine.playSkip();
    setCardIdx((i) => i + 1);
  };

  const switchTeam = () => {
    setRunning(false);
    setTimeLeft(30);
    setTeam((t) => (t === "Blue" ? "White" : "Blue"));
    setCardIdx((i) => i + 1);
  };

  return (
    <div className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Games
        </button>
        <div className="flex items-center gap-2 text-xs font-bold">
          <span className="px-2.5 py-1 rounded-lg bg-[#1D4ED8] text-white">
            Blue: {scores.Blue}
          </span>
          <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-[#0F172A] border border-slate-300">
            White: {scores.White}
          </span>
        </div>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setCategory(c);
              setCardIdx(0);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border ${
              category === c
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                : "bg-[#EFF6FF] text-[#1D4ED8] border-blue-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="p-4 rounded-3xl bg-[#EFF6FF] border border-blue-200 text-center space-y-3">
        <div className="flex items-center justify-between text-xs font-bold text-[#1D4ED8]">
          <span>Team {team}&apos;s Turn</span>
          <span className="flex items-center gap-1 text-lg font-mono">
            <Timer className="w-4 h-4" />
            {timeLeft}s
          </span>
        </div>

        <div className="space-y-1.5 py-2">
          {currentWords.map((w) => (
            <div
              key={w}
              className="py-2 px-3 rounded-xl bg-white border border-blue-100 font-bold text-sm text-[#0F172A]"
            >
              {w}
            </div>
          ))}
        </div>

        {powerUps.length > 0 && running && (
          <button
            type="button"
            onClick={() => {
              setTimeLeft((t) => t + 10);
              onConsumePowerUp(0);
              soundEngine.playSuccess();
            }}
            className="w-full min-h-[36px] rounded-xl bg-amber-100 text-amber-800 text-xs font-bold flex items-center justify-center gap-1"
          >
            <Zap className="w-3.5 h-3.5" />
            Use Power-Up: {powerUps[0]} (+10s)
          </button>
        )}
      </div>

      {!running ? (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={startRound}
            className="min-h-[48px] rounded-2xl bg-[#2563EB] text-white font-bold text-sm"
          >
            Start 30s Round
          </button>
          <button
            type="button"
            onClick={switchTeam}
            className="min-h-[48px] rounded-2xl bg-slate-100 text-[#0F172A] font-bold text-sm"
          >
            Next Team ({team === "Blue" ? "White" : "Blue"})
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={handleSkip}
            className="min-h-[52px] rounded-2xl bg-slate-100 text-[#475569] font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <SkipForward className="w-4 h-4" />
            Skip
          </button>
          <button
            type="button"
            onClick={handleGotIt}
            className="min-h-[52px] rounded-2xl bg-[#10B981] text-white font-bold text-sm flex items-center justify-center gap-1.5"
          >
            <Check className="w-4 h-4" />
            Got It (+1)
          </button>
        </div>
      )}
    </div>
  );
}

/* ---------------- GAME 2: HOW WELL DO YOU KNOW YOUR FAMILY? ---------------- */
function FamilyKnowsYouGame({
  members,
  pulses,
  dinnerOptions,
  dinnerVotes,
  onBack,
}: {
  members: HouseholdMember[];
  pulses: DailyPulse[];
  dinnerOptions: DinnerOption[];
  dinnerVotes: DinnerVote[];
  onBack: () => void;
}) {
  const questions = useMemo(() => {
    const list: { prompt: string; correctMemberId: string }[] = [];
    pulses.forEach((p) => {
      list.push({
        prompt: `Who answered "${p.answer}" to "${p.question}"?`,
        correctMemberId: p.member_id,
      });
    });
    dinnerVotes
      .filter((v) => v.vote === "yes")
      .forEach((v) => {
        const opt = dinnerOptions.find((o) => o.id === v.dinner_option_id);
        if (opt) {
          list.push({
            prompt: `Who voted YES for "${opt.title}" tonight?`,
            correctMemberId: v.member_id,
          });
        }
      });
    return list;
  }, [pulses, dinnerOptions, dinnerVotes]);

  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const current = questions[qIdx % Math.max(1, questions.length)];

  const handleGuess = (memberId: string) => {
    if (!current || feedback) return;
    if (memberId === current.correctMemberId) {
      soundEngine.playSuccess();
      setScore((s) => s + 1);
      setFeedback("Spot on! +1 point");
    } else {
      soundEngine.playSkip();
      const right = members.find((m) => m.id === current.correctMemberId);
      setFeedback(`Nope! It was ${right?.display_name || "someone else"}.`);
    }
    setTimeout(() => {
      setFeedback(null);
      setQIdx((i) => i + 1);
    }, 1200);
  };

  return (
    <div className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Games
        </button>
        <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
          Score: {score}
        </span>
      </div>

      {current ? (
        <div className="space-y-4">
          <div className="p-4 rounded-2xl bg-[#EFF6FF] border border-blue-200">
            <p className="text-xs font-bold text-[#1D4ED8] uppercase">
              Family Pulse Quiz
            </p>
            <p className="text-base font-bold text-[#0F172A] mt-1">
              {current.prompt}
            </p>
          </div>

          {feedback && (
            <div className="p-3 rounded-xl bg-slate-900 text-white text-center text-xs font-bold">
              {feedback}
            </div>
          )}

          <div className="grid grid-cols-2 gap-2.5">
            {members.map((m) => (
              <button
                key={m.id}
                type="button"
                onClick={() => handleGuess(m.id)}
                className="min-h-[48px] rounded-2xl bg-white border border-blue-200 hover:bg-[#EFF6FF] font-bold text-sm text-[#0F172A] transition"
              >
                {m.display_name}
              </button>
            ))}
          </div>
        </div>
      ) : (
        <p className="text-xs text-[#475569]">No quiz data available yet.</p>
      )}
    </div>
  );
}

/* ---------------- GAME 3: BUZZER TRIVIA BLITZ ---------------- */
function BuzzerBlitzGame({
  members,
  activeMember,
  onBack,
}: {
  members: HouseholdMember[];
  activeMember: HouseholdMember;
  onBack: () => void;
}) {
  const [buzzedBy, setBuzzedBy] = useState<HouseholdMember | null>(null);
  const [qIdx, setQIdx] = useState(0);
  const [result, setResult] = useState<string | null>(null);

  const handleBuzz = (member: HouseholdMember) => {
    if (buzzedBy) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(50);
    }
    soundEngine.playTick();
    setBuzzedBy(member);
  };

  const bracket = buzzedBy?.age_bracket || activeMember.age_bracket;
  const pool = BUZZER_TRIVIA[bracket];
  const question = pool[qIdx % pool.length];

  const handleAnswer = (idx: number) => {
    if (idx === question.answer) {
      soundEngine.playSuccess();
      setResult("Correct! +10 pts");
    } else {
      soundEngine.playBuzzer();
      setResult(`Wrong! Answer: ${question.options[question.answer]}`);
    }
    setTimeout(() => {
      setResult(null);
      setBuzzedBy(null);
      setQIdx((i) => i + 1);
    }, 1500);
  };

  return (
    <div className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Games
        </button>
        <span className="text-xs font-bold text-[#1D4ED8]">
          Age-Balanced ({bracket.toUpperCase()})
        </span>
      </div>

      {!buzzedBy ? (
        <div className="space-y-4 text-center py-4">
          <button
            type="button"
            onClick={() => handleBuzz(activeMember)}
            className="w-44 h-44 mx-auto rounded-full bg-gradient-to-br from-[#2563EB] to-[#1D4ED8] text-white font-black text-2xl shadow-xl active:scale-95 transition flex flex-col items-center justify-center gap-1 border-4 border-blue-200"
          >
            <Sparkles className="w-7 h-7" />
            BUZZ!
          </button>
          <p className="text-xs text-[#475569]">
            Tap to lock the floor as {activeMember.display_name}, or simulate:
          </p>
          <div className="flex flex-wrap justify-center gap-1.5">
            {members
              .filter((m) => m.id !== activeMember.id)
              .map((m) => (
                <button
                  key={m.id}
                  type="button"
                  onClick={() => handleBuzz(m)}
                  className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold"
                >
                  Buzz as {m.display_name} ({m.age_bracket})
                </button>
              ))}
          </div>
        </div>
      ) : (
        <div className="space-y-3">
          <div className="p-3 rounded-2xl bg-[#1D4ED8] text-white text-center text-xs font-bold">
            {buzzedBy.display_name} buzzed first! ({buzzedBy.age_bracket}{" "}
            question)
          </div>
          <p className="text-base font-bold text-[#0F172A]">{question.q}</p>
          {result && (
            <div className="p-2.5 rounded-xl bg-slate-900 text-white text-center text-xs font-bold">
              {result}
            </div>
          )}
          <div className="grid grid-cols-1 gap-2">
            {question.options.map((opt, idx) => (
              <button
                key={opt}
                type="button"
                onClick={() => handleAnswer(idx)}
                className="min-h-[44px] px-4 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 text-left text-sm font-bold text-[#0F172A]"
              >
                {opt}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* ---------------- GAME 4: FOREHEAD CHARADES ---------------- */
function ForeheadCharadesGame({ onBack }: { onBack: () => void }) {
  const categories = Object.keys(CHARADES_DECKS);
  const [category, setCategory] = useState(categories[0]);
  const [idx, setIdx] = useState(0);
  const [score, setScore] = useState(0);

  const words = CHARADES_DECKS[category];
  const currentWord = words[idx % words.length];

  const handleCorrect = () => {
    soundEngine.playSuccess();
    setScore((s) => s + 1);
    setIdx((i) => i + 1);
  };

  const handlePass = () => {
    soundEngine.playSkip();
    setIdx((i) => i + 1);
  };

  // DeviceOrientationEvent tilt support
  useEffect(() => {
    let lastTrigger = 0;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta === null) return;
      const now = Date.now();
      if (now - lastTrigger < 1200) return;
      if (e.beta > 60) {
        lastTrigger = now;
        handleCorrect();
      } else if (e.beta < -30) {
        lastTrigger = now;
        handlePass();
      }
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  });

  return (
    <div className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-4">
      <div className="flex items-center justify-between">
        <button
          type="button"
          onClick={onBack}
          className="min-h-[40px] px-3 rounded-xl bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold flex items-center gap-1"
        >
          <ArrowLeft className="w-4 h-4" />
          Games
        </button>
        <span className="px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
          Score: {score}
        </span>
      </div>

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            onClick={() => {
              setCategory(c);
              setIdx(0);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border ${
              category === c
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                : "bg-[#EFF6FF] text-[#1D4ED8] border-blue-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="py-10 px-4 rounded-3xl bg-[#1D4ED8] text-white text-center space-y-2">
        <Smartphone className="w-5 h-5 mx-auto opacity-80" />
        <p className="text-3xl font-black tracking-tight">{currentWord}</p>
        <p className="text-[11px] text-blue-100">
          Tilt phone or tap Pass / Correct below
        </p>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <button
          type="button"
          onClick={handlePass}
          className="min-h-[56px] rounded-2xl bg-amber-100 text-amber-900 font-extrabold text-base"
        >
          PASS
        </button>
        <button
          type="button"
          onClick={handleCorrect}
          className="min-h-[56px] rounded-2xl bg-[#10B981] text-white font-extrabold text-base"
        >
          CORRECT (+1)
        </button>
      </div>
    </div>
  );
}
