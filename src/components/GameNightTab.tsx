"use client";

import React, { useCallback, useEffect, useMemo, useState } from "react";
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
          <span className="px-2.5 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold flex items-center gap-1">
            <WifiOff className="w-3 h-3" />
            Offline
          </span>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <div className="min-h-[52px] p-3 rounded-2xl border bg-[#1D4ED8] text-white border-[#1D4ED8]">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <WifiOff className="w-3.5 h-3.5" />
              Pass & Play
            </div>
            <p className="text-[10px] mt-0.5 text-blue-100">
              One phone • works offline
            </p>
          </div>

          <div className="min-h-[52px] p-3 rounded-2xl border bg-slate-50 text-slate-500 border-slate-200">
            <div className="flex items-center gap-1.5 text-xs font-bold">
              <Users className="w-3.5 h-3.5" aria-hidden="true" />
              Multi-phone sync
            </div>
            <p className="text-[10px] mt-0.5">
              Not available yet
            </p>
          </div>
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
          desc="Mime family-friendly prompts in a 60-second team round."
          badge="Act It Out"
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

function PlayingInstructions({ steps }: { steps: string[] }) {
  return (
    <section
      aria-label="How to play"
      className="rounded-2xl bg-[#EFF6FF] border border-blue-100 p-3"
    >
      <h3 className="text-xs font-extrabold uppercase tracking-wide text-[#1D4ED8]">
        How to play
      </h3>
      <ol className="mt-1.5 list-decimal list-inside space-y-1 text-xs text-[#334155]">
        {steps.map((step) => (
          <li key={step}>{step}</li>
        ))}
      </ol>
    </section>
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
  const [wordIdx, setWordIdx] = useState(0);
  const [roundPoints, setRoundPoints] = useState(0);
  const [roundComplete, setRoundComplete] = useState(false);
  const [timeLeft, setTimeLeft] = useState(30);
  const [running, setRunning] = useState(false);

  const cards = THIRTY_SECONDS_DECKS[category];
  const currentWords = cards[cardIdx % cards.length];

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setTimeLeft((previous) => Math.max(0, previous - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && timeLeft === 0) {
      setRunning(false);
      setRoundComplete(true);
      soundEngine.playBuzzer();
    } else if (running && timeLeft <= 5) {
      soundEngine.playTick();
    }
  }, [running, timeLeft]);

  const startRound = () => {
    setWordIdx(0);
    setRoundPoints(0);
    setRoundComplete(false);
    setTimeLeft(30);
    setRunning(true);
    soundEngine.playTick();
  };

  const advanceWord = () => {
    if (wordIdx + 1 >= currentWords.length) {
      setRunning(false);
      setRoundComplete(true);
    } else {
      setWordIdx((index) => index + 1);
    }
  };

  const handleGotIt = () => {
    if (!running) return;
    soundEngine.playSuccess();
    setScores((s) => ({ ...s, [team]: s[team] + 1 }));
    setRoundPoints((points) => points + 1);
    advanceWord();
  };

  const handleSkip = () => {
    if (!running) return;
    soundEngine.playSkip();
    advanceWord();
  };

  const switchTeam = () => {
    setRunning(false);
    setTimeLeft(30);
    setWordIdx(0);
    setRoundPoints(0);
    setRoundComplete(false);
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

      <PlayingInstructions
        steps={[
          "Choose a category and give the phone to the clue-giver; keep the screen hidden from guessers.",
          "Start the 30-second timer. Describe each term without saying the term or spelling it.",
          "Tap Got It for a correct guess or Skip to pass. Each correct guess earns one point.",
          "When time is up (or all five terms are used), pass the phone to the other team.",
        ]}
      />

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            disabled={running}
            onClick={() => {
              setCategory(c);
              setCardIdx(0);
              setWordIdx(0);
              setRoundComplete(false);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border disabled:opacity-50 ${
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

        <div className="py-5">
          {running ? (
            <>
              <p className="text-[11px] font-bold text-[#475569]">
                TERM {wordIdx + 1} OF {currentWords.length}
              </p>
              <p className="mt-2 text-2xl font-black text-[#0F172A]">
                {currentWords[wordIdx]}
              </p>
            </>
          ) : roundComplete ? (
            <p className="text-sm font-bold text-[#0F172A]">
              Round over — Team {team} got {roundPoints}{" "}
              {roundPoints === 1 ? "point" : "points"}.
            </p>
          ) : (
            <p className="text-sm font-bold text-[#475569]">
              Pass the phone to the clue-giver before starting.
            </p>
          )}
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
            {roundComplete ? "Play This Team Again" : "Start 30s Round"}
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
    const memberIds = new Set(members.map((member) => member.id));
    pulses.filter((pulse) => memberIds.has(pulse.member_id)).forEach((p) => {
      list.push({
        prompt: `Who answered "${p.answer}" to "${p.question}"?`,
        correctMemberId: p.member_id,
      });
    });
    dinnerVotes
      .filter((v) => v.vote === "yes")
      .forEach((v) => {
        const opt = dinnerOptions.find((o) => o.id === v.dinner_option_id);
        if (opt && memberIds.has(v.member_id)) {
          list.push({
            prompt: `Who voted YES for "${opt.title}" tonight?`,
            correctMemberId: v.member_id,
          });
        }
      });
    return list;
  }, [members, pulses, dinnerOptions, dinnerVotes]);

  const [qIdx, setQIdx] = useState(0);
  const [score, setScore] = useState(0);
  const [feedback, setFeedback] = useState<string | null>(null);

  const current = questions[qIdx % Math.max(1, questions.length)];

  useEffect(() => {
      if (!feedback) return;
      const timer = window.setTimeout(() => {
        setFeedback(null);
        setQIdx((index) => index + 1);
      }, 1400);
      return () => window.clearTimeout(timer);
  }, [feedback]);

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
          {questions.length > 0
            ? `Question ${(qIdx % questions.length) + 1}/${questions.length} • `
            : ""}
          Score: {score}
        </span>
      </div>

      <PlayingInstructions
        steps={[
          "Read the Daily Pulse or dinner-vote question aloud.",
          "Everyone guesses which family member gave that answer or vote.",
          "Tap that member's name. A correct guess earns one point; the answer is then revealed.",
          "Questions come from saved Daily Pulse answers and YES dinner votes.",
        ]}
      />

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
        <p className="rounded-2xl bg-slate-50 p-4 text-sm text-[#475569]">
          No family quiz questions yet. Add a Daily Pulse answer or vote YES on
          a dinner option, then come back to play.
        </p>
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
  const [scores, setScores] = useState<Record<string, number>>({});

  const handleBuzz = (member: HouseholdMember) => {
    if (buzzedBy || result) return;
    if (typeof navigator !== "undefined" && navigator.vibrate) {
      navigator.vibrate(50);
    }
    soundEngine.playTick();
    setBuzzedBy(member);
  };

  const bracket = buzzedBy?.age_bracket || activeMember.age_bracket;
  const pool = BUZZER_TRIVIA[bracket];
  const question = pool[qIdx % pool.length];

  useEffect(() => {
    if (!result) return;
    const timer = window.setTimeout(() => {
      setResult(null);
      setBuzzedBy(null);
      setQIdx((index) => index + 1);
    }, 1500);
    return () => window.clearTimeout(timer);
  }, [result]);

  const handleAnswer = (idx: number) => {
    if (!buzzedBy || result) return;
    if (idx === question.answer) {
      soundEngine.playSuccess();
      setScores((currentScores) => ({
        ...currentScores,
        [buzzedBy.id]: (currentScores[buzzedBy.id] ?? 0) + 10,
      }));
      setResult("Correct! +10 pts");
    } else {
      soundEngine.playBuzzer();
      setResult(`Wrong! Answer: ${question.options[question.answer]}`);
    }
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
        <span className="text-right text-xs font-bold text-[#1D4ED8]">
          {buzzedBy?.display_name || activeMember.display_name}:{" "}
          {scores[(buzzedBy || activeMember).id] ?? 0} pts
        </span>
      </div>

      <PlayingInstructions
        steps={[
          "Players take turns tapping BUZZ (or choose a name to simulate that player).",
          "The first player to buzz gets a question matched to their age group.",
          "Choose one answer. A correct answer earns 10 points; a wrong answer reveals the answer and earns none.",
          "The next question begins automatically after the result.",
        ]}
      />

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
                disabled={Boolean(result)}
                className="min-h-[44px] px-4 rounded-xl bg-[#EFF6FF] hover:bg-blue-100 disabled:opacity-60 text-left text-sm font-bold text-[#0F172A]"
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
  const [roundPoints, setRoundPoints] = useState(0);
  const [timeLeft, setTimeLeft] = useState(60);
  const [running, setRunning] = useState(false);
  const [roundComplete, setRoundComplete] = useState(false);
  const [tiltEnabled, setTiltEnabled] = useState(false);
  const [tiltMessage, setTiltMessage] = useState(
    "Tilt is optional; the on-screen buttons always work."
  );

  const words = CHARADES_DECKS[category];
  const currentWord = words[idx % words.length];

  const handleCorrect = useCallback(() => {
    if (!running) return;
    soundEngine.playSuccess();
    setScore((s) => s + 1);
    setRoundPoints((points) => points + 1);
    setIdx((i) => i + 1);
  }, [running]);

  const handlePass = useCallback(() => {
    if (!running) return;
    soundEngine.playSkip();
    setIdx((i) => i + 1);
  }, [running]);

  useEffect(() => {
    if (!running) return;
    const timer = window.setInterval(
      () => setTimeLeft((previous) => Math.max(0, previous - 1)),
      1000
    );
    return () => window.clearInterval(timer);
  }, [running]);

  useEffect(() => {
    if (running && timeLeft === 0) {
      setRunning(false);
      setRoundComplete(true);
      soundEngine.playBuzzer();
    }
  }, [running, timeLeft]);

  useEffect(() => {
    if (!running || !tiltEnabled) return;
    let armed = false;
    const onOrient = (e: DeviceOrientationEvent) => {
      if (e.beta === null) return;
      if (e.beta > 55) {
        if (!armed) return;
        armed = false;
        handleCorrect();
      } else if (e.beta < -25) {
        if (!armed) return;
        armed = false;
        handlePass();
      } else if (e.beta >= -10 && e.beta <= 40) {
        armed = true;
      }
    };
    window.addEventListener("deviceorientation", onOrient);
    return () => window.removeEventListener("deviceorientation", onOrient);
  }, [running, tiltEnabled, handleCorrect, handlePass]);

  const enableTilt = async () => {
    if (typeof window === "undefined" || !("DeviceOrientationEvent" in window)) {
      setTiltMessage("Tilt is not supported on this device. Use the buttons.");
      return;
    }

    const orientationEvent = window.DeviceOrientationEvent as typeof DeviceOrientationEvent & {
      requestPermission?: () => Promise<"granted" | "denied">;
    };
    if (typeof orientationEvent.requestPermission === "function") {
      try {
        const permission = await orientationEvent.requestPermission();
        if (permission !== "granted") {
          setTiltMessage("Tilt permission was not granted. Use the buttons.");
          return;
        }
      } catch (error) {
        setTiltMessage(
          error instanceof Error
            ? `Could not enable tilt: ${error.message}`
            : "Could not enable tilt controls. Use the buttons."
        );
        return;
      }
    }

    setTiltEnabled(true);
    setTiltMessage("Tilt enabled: tilt down for Correct and up to Pass.");
  };

  const startRound = () => {
    setRoundPoints(0);
    setTimeLeft(60);
    setRoundComplete(false);
    setRunning(true);
    soundEngine.playTick();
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
          Total: {score} • {timeLeft}s
        </span>
      </div>

      <PlayingInstructions
        steps={[
          "Choose a category and start the 60-second round. The clue-giver holds the phone facing the team so they cannot see the word.",
          "Act out the word without speaking, spelling, or pointing at objects.",
          "The team guesses aloud. Tap Correct for a point or Pass to move on.",
          "Optional tilt controls: tilt down for Correct and up to Pass. Enable permission first; taps remain available.",
        ]}
      />

      <div className="flex gap-1.5 overflow-x-auto no-scrollbar">
        {categories.map((c) => (
          <button
            key={c}
            type="button"
            disabled={running}
            onClick={() => {
              setCategory(c);
              setIdx(0);
            }}
            className={`shrink-0 px-3 py-1.5 rounded-full text-xs font-bold border disabled:opacity-50 ${
              category === c
                ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                : "bg-[#EFF6FF] text-[#1D4ED8] border-blue-200"
            }`}
          >
            {c}
          </button>
        ))}
      </div>

      <div className="min-h-48 py-8 px-4 rounded-3xl bg-[#1D4ED8] text-white text-center flex flex-col items-center justify-center space-y-2">
        <Smartphone className="w-5 h-5 opacity-80" />
        {running ? (
        <>
          <p className="text-xs font-bold text-blue-100">
            {timeLeft}s remaining
          </p>
          <p className="text-3xl font-black tracking-tight">{currentWord}</p>
          <p className="text-[11px] text-blue-100">
            Show this word to the team, not the clue-giver
          </p>
        </>
        ) : roundComplete ? (
        <>
          <p className="text-lg font-black">Round complete!</p>
          <p className="text-sm text-blue-100">
            You got {roundPoints} {roundPoints === 1 ? "word" : "words"}.
          </p>
        </>
        ) : (
        <>
          <p className="text-lg font-black">Ready to act it out?</p>
          <p className="text-[11px] text-blue-100">
            Start the timer to reveal the first word.
          </p>
        </>
        )}
      </div>

      <p className="text-center text-xs text-[#475569]" aria-live="polite">
        {tiltMessage}
      </p>
      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
        onClick={enableTilt}
        disabled={tiltEnabled}
        className="min-h-[44px] rounded-xl bg-slate-100 text-[#334155] disabled:opacity-60 font-bold text-xs"
        >
        {tiltEnabled ? "Tilt Enabled" : "Enable Tilt"}
        </button>
        <button
          type="button"
        onClick={() => {
          setRunning(false);
          setRoundComplete(true);
        }}
        disabled={!running}
        className="min-h-[44px] rounded-xl bg-slate-100 text-[#334155] disabled:opacity-50 font-bold text-xs"
        >
        End Round
        </button>
      </div>

      {running ? (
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
      ) : (
        <button
        type="button"
        onClick={startRound}
        className="w-full min-h-[52px] rounded-2xl bg-[#2563EB] text-white font-extrabold text-sm"
        >
        {roundComplete ? "Play Another Round" : "Start 60s Round"}
        </button>
      )}
    </div>
  );
}
