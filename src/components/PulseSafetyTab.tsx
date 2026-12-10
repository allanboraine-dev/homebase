"use client";

import React, { useState } from "react";
import {
  BatteryWarning,
  CheckCircle2,
  Eye,
  Home,
  Lock,
  MessageCircleHeart,
  Navigation,
  School,
  Send,
  ShieldAlert,
} from "lucide-react";
import type { DailyPulse, HouseholdMember } from "@/types/supabase";
import { DAILY_PULSE_QUESTIONS } from "@/lib/demo-data";

interface PulseSafetyTabProps {
  activeMember: HouseholdMember;
  members: HouseholdMember[];
  pulses: DailyPulse[];
  onSendArrivalPulse: (status: string, locationLabel: string) => void;
  onTriggerSosDrill: () => void;
  onSubmitDailyPulse: (question: string, answer: string) => void;
}

export function PulseSafetyTab({
  activeMember,
  members,
  pulses,
  onSendArrivalPulse,
  onTriggerSosDrill,
  onSubmitDailyPulse,
}: PulseSafetyTabProps) {
  const [answerText, setAnswerText] = useState("");
  const [isEditing, setIsEditing] = useState(false);
  const [forceReveal, setForceReveal] = useState(false);

  const dayIndex = Math.floor(Date.now() / 86_400_000) % DAILY_PULSE_QUESTIONS.length;
  const todayQuestion = DAILY_PULSE_QUESTIONS[dayIndex];
  const myPulse = pulses.find((p) => p.member_id === activeMember.id);
  const allSubmitted = pulses.length >= members.length;
  const isRevealed = allSubmitted || forceReveal;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!answerText.trim()) return;
    onSubmitDailyPulse(todayQuestion, answerText.trim());
    setAnswerText("");
    setIsEditing(false);
  };

  return (
    <div className="space-y-5">
      {/* Daytime Safety: 1-Tap Arrival Pulses */}
      <section className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-base font-bold text-[#0F172A]">
              1-Tap Arrival Pulses
            </h2>
            <p className="text-xs text-[#475569]">
              Update the family strip with your live status & GPS
            </p>
          </div>
          <button
            type="button"
            onClick={onTriggerSosDrill}
            className="min-h-[36px] px-3 rounded-xl bg-red-50 text-[#DC2626] border border-red-200 text-xs font-bold flex items-center gap-1.5 hover:bg-red-100 transition"
          >
            <ShieldAlert className="w-3.5 h-3.5" />
            Test SOS Drill
          </button>
        </div>

        <div className="grid grid-cols-2 gap-2.5">
          <button
            type="button"
            onClick={() =>
              onSendArrivalPulse("Left School / Work", "En route — Kimberley")
            }
            className="min-h-[56px] p-3 rounded-2xl bg-[#EFF6FF] hover:bg-blue-100 border border-blue-200 text-left flex items-center gap-2.5 transition active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#2563EB] text-white flex items-center justify-center shrink-0">
              <School className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] leading-tight">
              Left School / Work
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSendArrivalPulse("Home Safe", "Monument Heights, Kimberley")
            }
            className="min-h-[56px] p-3 rounded-2xl bg-emerald-50 hover:bg-emerald-100 border border-emerald-200 text-left flex items-center gap-2.5 transition active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#10B981] text-white flex items-center justify-center shrink-0">
              <Home className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] leading-tight">
              Arrived Home Safe
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSendArrivalPulse("Heading Home — 12m", "Oliver Rd, Kimberley")
            }
            className="min-h-[56px] p-3 rounded-2xl bg-amber-50 hover:bg-amber-100 border border-amber-200 text-left flex items-center gap-2.5 transition active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#F59E0B] text-white flex items-center justify-center shrink-0">
              <Navigation className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] leading-tight">
              On My Way
            </span>
          </button>

          <button
            type="button"
            onClick={() =>
              onSendArrivalPulse(
                "Low Battery Alert",
                activeMember.last_location_label || "Kimberley"
              )
            }
            className="min-h-[56px] p-3 rounded-2xl bg-slate-50 hover:bg-slate-100 border border-slate-200 text-left flex items-center gap-2.5 transition active:scale-[0.98]"
          >
            <div className="w-9 h-9 rounded-xl bg-[#0F172A] text-white flex items-center justify-center shrink-0">
              <BatteryWarning className="w-4 h-4" />
            </div>
            <span className="text-xs font-bold text-[#0F172A] leading-tight">
              Low Battery Alert
            </span>
          </button>
        </div>
      </section>

      {/* Evening Ritual: 1-Question Daily Pulse */}
      <section className="bg-white rounded-3xl border border-blue-100 p-4 shadow-sm space-y-3">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageCircleHeart className="w-5 h-5 text-[#1D4ED8]" />
            <h2 className="text-base font-bold text-[#0F172A]">
              1-Question Daily Pulse
            </h2>
          </div>
          <span className="text-xs font-semibold text-[#1D4ED8] bg-[#EFF6FF] px-2.5 py-1 rounded-full">
            {pulses.length}/{members.length} Answered
          </span>
        </div>

        <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-blue-200">
          <p className="text-xs font-semibold text-[#1D4ED8] uppercase tracking-wider">
            Tonight&apos;s Table Question
          </p>
          <p className="text-sm font-bold text-[#0F172A] mt-1">
            {todayQuestion}
          </p>
        </div>

        {!myPulse || isEditing ? (
          <form onSubmit={handleSubmit} className="flex gap-2">
            <input
              type="text"
              value={answerText}
              onChange={(e) => setAnswerText(e.target.value)}
              placeholder={`Answer as ${activeMember.display_name}...`}
              className="flex-1 min-h-[44px] px-3.5 rounded-xl border border-slate-300 text-sm focus:outline-none focus:border-[#2563EB]"
            />
            <button
              type="submit"
              className="min-h-[44px] px-4 rounded-xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold text-sm flex items-center gap-1.5 transition"
            >
              <Send className="w-4 h-4" />
              Send
            </button>
          </form>
        ) : (
          <div className="flex items-center justify-between gap-2 text-xs font-semibold text-[#10B981] bg-emerald-50 px-3 py-2 rounded-xl">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-4 h-4 shrink-0" />
              <span>
                You answered!{" "}
                {!isRevealed && "Answers unlock when everyone submits."}
              </span>
            </div>
            <button
              type="button"
              onClick={() => {
                setAnswerText(myPulse.answer);
                setIsEditing(true);
              }}
              className="px-2.5 py-1 rounded-lg bg-white border border-emerald-200 text-[#0F172A] hover:bg-emerald-100 text-[11px] font-bold shrink-0"
            >
              Change Answer
            </button>
          </div>
        )}

        {/* Answers List */}
        <div className="space-y-2 pt-1">
          {!isRevealed ? (
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-center space-y-2">
              <Lock className="w-5 h-5 text-[#475569] mx-auto" />
              <p className="text-xs text-[#475569]">
                {pulses.length} family answers locked until everyone submits or
                dinner starts.
              </p>
              <button
                type="button"
                onClick={() => setForceReveal(true)}
                className="min-h-[36px] px-3.5 rounded-xl bg-white border border-blue-200 text-[#1D4ED8] text-xs font-bold inline-flex items-center gap-1.5 hover:bg-[#EFF6FF]"
              >
                <Eye className="w-3.5 h-3.5" />
                Unlock for Dinner Table
              </button>
            </div>
          ) : (
            pulses.map((p) => {
              const author = members.find((m) => m.id === p.member_id);
              return (
                <div
                  key={p.id}
                  className="p-3 rounded-2xl bg-[#EFF6FF]/60 border border-blue-100"
                >
                  <p className="text-xs font-bold text-[#1D4ED8]">
                    {author?.display_name || "Family Member"}
                  </p>
                  <p className="text-sm text-[#0F172A] mt-0.5">{p.answer}</p>
                </div>
              );
            })
          )}
        </div>
      </section>
    </div>
  );
}
