"use client";

import React, { useEffect, useState } from "react";
import {
  AlertTriangle,
  Flame,
  Lock,
  Pause,
  Play,
  RotateCcw,
  Sparkles,
  Zap,
} from "lucide-react";
import { soundEngine } from "@/lib/sound";

interface TableLockTabProps {
  streak: number;
  powerUps: string[];
  onCompleteTableLock: (unlockedPowerUp: string) => void;
}

export function TableLockTab({
  streak,
  powerUps,
  onCompleteTableLock,
}: TableLockTabProps) {
  const [durationMins, setDurationMins] = useState(30);
  const [secondsLeft, setSecondsLeft] = useState(30 * 60);
  const [isRunning, setIsRunning] = useState(false);
  const [leftAppWarning, setLeftAppWarning] = useState(false);
  const [completedBanner, setCompletedBanner] = useState<string | null>(null);

  // Page Visibility API: detect if someone leaves the app to scroll social media
  useEffect(() => {
    const handleVisibility = () => {
      if (document.hidden && isRunning) {
        setLeftAppWarning(true);
        soundEngine.playSkip();
      }
    };
    document.addEventListener("visibilitychange", handleVisibility);
    return () =>
      document.removeEventListener("visibilitychange", handleVisibility);
  }, [isRunning]);

  useEffect(() => {
    if (!isRunning) return;
    const timer = setInterval(() => {
      setSecondsLeft((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          setIsRunning(false);
          soundEngine.playSuccess();
          const reward =
            Math.random() > 0.5 ? "+10s Time Freeze" : "Double Points";
          setCompletedBanner(reward);
          onCompleteTableLock(reward);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [isRunning, onCompleteTableLock]);

  const selectDuration = (mins: number) => {
    setIsRunning(false);
    setDurationMins(mins);
    setSecondsLeft(mins * 60);
    setLeftAppWarning(false);
    setCompletedBanner(null);
  };

  const mins = Math.floor(secondsLeft / 60);
  const secs = secondsLeft % 60;
  const formatted = `${String(mins).padStart(2, "0")}:${String(secs).padStart(
    2,
    "0"
  )}`;

  return (
    <div className="space-y-5">
      <section className="bg-white rounded-3xl border border-blue-100 p-6 shadow-sm text-center space-y-5">
        <div className="flex items-center justify-between">
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#EFF6FF] text-[#1D4ED8] text-xs font-bold">
            <Lock className="w-3.5 h-3.5" />
            Table Lock Mode
          </span>
          <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-amber-50 text-amber-700 text-xs font-bold">
            <Flame className="w-3.5 h-3.5 text-amber-500 fill-amber-500" />
            {streak}-Day Streak
          </span>
        </div>

        {/* Duration Selector */}
        <div className="flex justify-center gap-2">
          {[15, 30, 45].map((m) => (
            <button
              key={m}
              type="button"
              onClick={() => selectDuration(m)}
              className={`min-h-[40px] px-4 rounded-xl text-xs font-bold border transition ${
                durationMins === m
                  ? "bg-[#1D4ED8] text-white border-[#1D4ED8]"
                  : "bg-[#EFF6FF] text-[#1D4ED8] border-blue-200"
              }`}
            >
              {m}m
            </button>
          ))}
        </div>

        {/* Countdown Display */}
        <div className="py-6 rounded-3xl bg-[#EFF6FF] border border-blue-200">
          <p className="text-6xl font-black tracking-tight text-[#1D4ED8] font-mono">
            {formatted}
          </p>
          <p className="text-xs text-[#475569] mt-2 font-medium">
            Phones down. Eyes up. Together at the table.
          </p>
        </div>

        {/* Playful Visibility Warning */}
        {leftAppWarning && (
          <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-left flex items-start gap-2.5">
            <AlertTriangle className="w-5 h-5 text-[#F59E0B] shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Hey! Someone peeked outside HomeBase!
              </p>
              <p className="text-xs text-[#475569]">
                Keep this screen open to protect your {streak}-Day Table Lock
                Streak.
              </p>
            </div>
          </div>
        )}

        {/* Completion Reward */}
        {completedBanner && (
          <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-left flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-[#10B981] shrink-0" />
            <div>
              <p className="text-xs font-bold text-[#0F172A]">
                Table Lock Complete! Streak incremented!
              </p>
              <p className="text-xs text-[#475569]">
                Unlocked Game Night Power-Up: <strong>{completedBanner}</strong>
              </p>
            </div>
          </div>
        )}

        {/* Controls */}
        <div className="flex gap-3">
          <button
            type="button"
            onClick={() => {
              setLeftAppWarning(false);
              setIsRunning((r) => !r);
            }}
            className="flex-1 min-h-[48px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm transition active:scale-[0.98]"
          >
            {isRunning ? (
              <>
                <Pause className="w-4 h-4" />
                Pause Timer
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Start Table Lock
              </>
            )}
          </button>
          <button
            type="button"
            onClick={() => selectDuration(durationMins)}
            className="min-h-[48px] px-4 rounded-2xl bg-slate-100 text-[#475569] font-bold text-sm flex items-center justify-center"
            aria-label="Reset Timer"
          >
            <RotateCcw className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* Unlocked Power-Ups */}
      <section className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-2.5">
        <h3 className="text-sm font-bold text-[#0F172A] flex items-center gap-2">
          <Zap className="w-4 h-4 text-[#F59E0B]" />
          Unlocked Game Night Power-Ups
        </h3>
        {powerUps.length === 0 ? (
          <p className="text-xs text-[#475569]">
            Complete a Table Lock session to unlock +10s Time Freeze or Double
            Points.
          </p>
        ) : (
          <div className="flex flex-wrap gap-2">
            {powerUps.map((p, idx) => (
              <span
                key={`${p}-${idx}`}
                className="px-3 py-1.5 rounded-xl bg-[#EFF6FF] border border-blue-200 text-[#1D4ED8] text-xs font-bold"
              >
                ⚡ {p}
              </span>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
