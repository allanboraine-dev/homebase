"use client";

import React, { useRef, useState } from "react";
import {
  Battery,
  BatteryCharging,
  BatteryLow,
  Flame,
  HeartPulse,
  MapPin,
  Phone,
  ShieldAlert,
  X,
} from "lucide-react";
import type { Household, HouseholdMember } from "@/types/supabase";

interface HeaderAndStripProps {
  household: Household;
  members: HouseholdMember[];
  activeMemberId: string;
  onTriggerSos: () => void;
  sosActive: boolean;
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  const mins = Math.max(1, Math.floor(diffMs / 60000));
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  return `${hrs}h ago`;
}

function getStatusBadgeStyle(status: string): string {
  const s = status.toLowerCase();
  if (s.includes("sos")) {
    return "bg-[#DC2626] text-white";
  }
  if (
    s.includes("heading") ||
    s.includes("transit") ||
    s.includes("way") ||
    s.includes("left")
  ) {
    return "bg-[#F59E0B] text-white";
  }
  return "bg-[#10B981] text-white";
}

export function HeaderAndStrip({
  household,
  members,
  activeMemberId,
  onTriggerSos,
  sosActive,
}: HeaderAndStripProps) {
  const [selectedMember, setSelectedMember] = useState<HouseholdMember | null>(
    null
  );
  const [holdProgress, setHoldProgress] = useState(0);
  const holdTimerRef = useRef<NodeJS.Timeout | null>(null);

  const startHold = () => {
    if (sosActive) {
      onTriggerSos();
      return;
    }
    const start = Date.now();
    holdTimerRef.current = setInterval(() => {
      const elapsed = Date.now() - start;
      const pct = Math.min(100, (elapsed / 2000) * 100);
      setHoldProgress(pct);
      if (pct >= 100) {
        if (holdTimerRef.current) clearInterval(holdTimerRef.current);
        setHoldProgress(0);
        onTriggerSos();
      }
    }, 50);
  };

  const cancelHold = () => {
    if (holdTimerRef.current) {
      clearInterval(holdTimerRef.current);
      holdTimerRef.current = null;
    }
    setHoldProgress(0);
  };

  return (
    <header className="sticky top-0 z-30 bg-white border-b border-blue-100 shadow-sm">
      {/* Top Bar */}
      <div className="px-4 py-3 flex items-center justify-between gap-2">
        <div className="flex items-center gap-2.5 min-w-0">
          {/* HomeBase Shield-House Blue Logo */}
          <div className="w-9 h-9 rounded-xl bg-[#1D4ED8] flex items-center justify-center shrink-0 shadow-sm">
            <svg
              viewBox="0 0 24 24"
              className="w-5 h-5 text-white"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path
                d="M12 2L4 5.5V11.5C4 16.8 7.4 21.6 12 23C16.6 21.6 20 16.8 20 11.5V5.5L12 2Z"
                fill="#2563EB"
                stroke="#FFFFFF"
              />
              <path
                d="M8 12L12 8.5L16 12V16.5H8V12Z"
                fill="#FFFFFF"
                stroke="none"
              />
            </svg>
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold text-[#0F172A] text-base tracking-tight">
                HomeBase
              </span>
              <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full text-[11px] font-semibold bg-[#EFF6FF] text-[#1D4ED8] border border-blue-200 shrink-0">
                <Flame className="w-3 h-3 text-amber-500 fill-amber-500" />
                {household.table_lock_streak}-Day Streak
              </span>
            </div>
            <p className="text-xs text-[#475569] truncate">{household.name}</p>
          </div>
        </div>

        {/* Hold-for-SOS Button */}
        <button
          type="button"
          onMouseDown={startHold}
          onMouseUp={cancelHold}
          onMouseLeave={cancelHold}
          onTouchStart={startHold}
          onTouchEnd={cancelHold}
          className={`relative overflow-hidden min-h-[44px] px-3.5 py-2 rounded-xl font-bold text-xs flex items-center gap-1.5 transition select-none shrink-0 ${
            sosActive
              ? "bg-[#DC2626] text-white animate-pulse"
              : "bg-red-50 text-[#DC2626] border border-red-200 active:scale-95"
          }`}
          title="Hold for 2 seconds to trigger Silent SOS"
        >
          {holdProgress > 0 && (
            <span
              className="absolute inset-y-0 left-0 bg-[#DC2626]/25 transition-none"
              style={{ width: `${holdProgress}%` }}
            />
          )}
          <ShieldAlert className="w-4 h-4 relative z-10" />
          <span className="relative z-10">
            {sosActive ? "SOS ACTIVE" : "Hold SOS"}
          </span>
        </button>
      </div>

      {/* Live Family Status Strip */}
      <div className="px-4 pb-3 flex gap-2.5 overflow-x-auto no-scrollbar">
        {members.map((m) => {
          const isMe = m.id === activeMemberId;
          const initials = m.display_name.slice(0, 2).toUpperCase();
          return (
            <button
              key={m.id}
              type="button"
              onClick={() => setSelectedMember(m)}
              className={`shrink-0 w-44 text-left p-2.5 rounded-2xl border transition active:scale-[0.98] ${
                isMe
                  ? "bg-[#EFF6FF] border-[#2563EB]"
                  : "bg-white border-slate-200 hover:border-blue-300"
              }`}
            >
              <div className="flex items-center justify-between gap-2 mb-1.5">
                <div className="flex items-center gap-2 min-w-0">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-[#1D4ED8] to-[#2563EB] text-white font-bold text-xs flex items-center justify-center shrink-0">
                    {initials}
                  </div>
                  <div className="min-w-0">
                    <p className="text-xs font-bold text-[#0F172A] truncate">
                      {m.display_name} {isMe ? "(You)" : ""}
                    </p>
                    <p className="text-[10px] text-[#475569] capitalize">
                      {m.role}
                    </p>
                  </div>
                </div>
                <div className="flex items-center gap-0.5 text-[10px] font-semibold text-[#475569] shrink-0">
                  {m.battery_level <= 20 ? (
                    <BatteryLow className="w-3.5 h-3.5 text-[#DC2626]" />
                  ) : m.battery_level >= 85 ? (
                    <BatteryCharging className="w-3.5 h-3.5 text-[#10B981]" />
                  ) : (
                    <Battery className="w-3.5 h-3.5 text-[#475569]" />
                  )}
                  <span>{m.battery_level}%</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-1">
                <span
                  className={`inline-block px-2 py-0.5 rounded-full text-[10px] font-semibold truncate max-w-[110px] ${getStatusBadgeStyle(
                    m.current_status
                  )}`}
                >
                  {m.current_status}
                </span>
                <span className="text-[10px] text-[#475569] shrink-0">
                  {formatRelativeTime(m.updated_at)}
                </span>
              </div>
            </button>
          );
        })}
      </div>

      {/* Emergency ICE Card Modal */}
      {selectedMember && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-sm bg-white rounded-3xl border border-blue-100 shadow-2xl overflow-hidden">
            <div className="bg-[#1D4ED8] text-white px-5 py-4 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <HeartPulse className="w-5 h-5" />
                <div>
                  <h3 className="font-bold text-base">Emergency ICE Card</h3>
                  <p className="text-xs text-blue-100">
                    {selectedMember.display_name} • Offline-Ready
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setSelectedMember(null)}
                className="p-1.5 rounded-full hover:bg-white/20"
                aria-label="Close ICE Card"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="max-h-[75vh] overflow-y-auto p-5 space-y-3 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <div className="p-3 rounded-2xl bg-[#EFF6FF]">
                  <p className="text-[11px] font-semibold text-[#475569]">
                    Blood Type
                  </p>
                  <p className="text-base font-bold text-[#1D4ED8]">
                    {selectedMember.blood_type || "Not provided"}
                  </p>
                </div>
                <div className="p-3 rounded-2xl bg-[#EFF6FF]">
                  <p className="text-[11px] font-semibold text-[#475569]">
                    Allergies
                  </p>
                  <p className="text-base font-bold text-[#0F172A]">
                    {selectedMember.allergies || "Not provided"}
                  </p>
                </div>
              </div>

              <div className="p-3 rounded-2xl border border-slate-200">
                <p className="text-[11px] font-semibold text-[#475569]">
                  Medical Aid
                </p>
                <p className="font-semibold text-[#0F172A] mt-0.5">
                  {selectedMember.medical_aid || "Not provided"}
                </p>
                <p className="mt-2 text-[11px] font-semibold text-[#475569]">
                  Medical Notes
                </p>
                <p className="font-medium text-[#0F172A] mt-0.5">
                  {selectedMember.medical_notes || "Not provided"}
                </p>
              </div>

              <div className="p-3 rounded-2xl border border-slate-200 flex items-center gap-2">
                <MapPin className="w-4 h-4 text-[#2563EB] shrink-0" />
                <div className="min-w-0">
                  <p className="text-[11px] font-semibold text-[#475569]">
                    Last Known Location
                  </p>
                  <p className="text-xs font-medium text-[#0F172A] truncate">
                    {selectedMember.last_location_label || "Not provided"}
                  </p>
                </div>
              </div>

              {selectedMember.home_address && (
                <div className="p-3 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold text-[#475569]">
                    Home Address
                  </p>
                  <p className="mt-0.5 font-medium text-[#0F172A]">
                    {selectedMember.home_address}
                  </p>
                </div>
              )}

              {selectedMember.emergency_contact_name ||
              selectedMember.emergency_contact_phone ? (
                <div className="p-3 rounded-2xl border border-slate-200">
                  <p className="text-[11px] font-semibold text-[#475569]">
                    Emergency Contact
                  </p>
                  <p className="mt-0.5 font-semibold text-[#0F172A]">
                    {selectedMember.emergency_contact_name || "Contact"}
                  </p>
                  {selectedMember.emergency_contact_phone && (
                    <a
                      href={`tel:${selectedMember.emergency_contact_phone}`}
                      className="text-sm font-bold text-[#1D4ED8]"
                    >
                      {selectedMember.emergency_contact_phone}
                    </a>
                  )}
                </div>
              ) : null}

              {selectedMember.phone ? (
                <a
                  href={`tel:${selectedMember.phone}`}
                  className="w-full min-h-[44px] rounded-2xl bg-[#2563EB] hover:bg-[#1D4ED8] text-white font-bold flex items-center justify-center gap-2 transition"
                >
                  <Phone className="w-4 h-4" />
                  Call {selectedMember.display_name}
                </a>
              ) : (
                <p className="text-center text-xs text-[#64748B]">
                  No phone number provided.
                </p>
              )}

              {selectedMember.email && (
                <a
                  href={`mailto:${selectedMember.email}`}
                  className="block text-center text-sm font-bold text-[#1D4ED8]"
                >
                  Email {selectedMember.display_name}
                </a>
              )}
            </div>
          </div>
        </div>
      )}
    </header>
  );
}
