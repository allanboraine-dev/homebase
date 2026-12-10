"use client";

import React, { useState } from "react";
import {
  Check,
  Copy,
  MapPin,
  PhoneCall,
  ShieldAlert,
  X,
} from "lucide-react";
import type { HouseholdMember } from "@/types/supabase";

interface SosOverlayProps {
  isOpen: boolean;
  onClose: () => void;
  onResolve: () => void;
  activeMember: HouseholdMember;
  armedResponseNumber: string;
  onChangeArmedResponse: (num: string) => void;
}

export function SosOverlay({
  isOpen,
  onClose,
  onResolve,
  activeMember,
  armedResponseNumber,
  onChangeArmedResponse,
}: SosOverlayProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen) return null;

  const lat = activeMember.last_lat ?? -28.7383;
  const lng = activeMember.last_lng ?? 24.7637;
  const mapsUrl = `https://maps.google.com/?q=${lat.toFixed(5)},${lng.toFixed(5)}`;

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(mapsUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#0F172A]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md bg-white rounded-3xl border-2 border-[#DC2626] shadow-2xl overflow-hidden">
        <div className="bg-[#DC2626] text-white px-5 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <ShieldAlert className="w-6 h-6 animate-pulse" />
            <div>
              <h2 className="font-extrabold text-lg leading-tight">
                SILENT SOS ACTIVE
              </h2>
              <p className="text-xs text-red-100">
                Triggered by {activeMember.display_name} • Battery{" "}
                {activeMember.battery_level}%
              </p>
            </div>
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 rounded-full hover:bg-white/20"
            aria-label="Minimize SOS"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-5 space-y-4">
          {/* GPS Coordinates */}
          <div className="p-3.5 rounded-2xl bg-[#EFF6FF] border border-blue-200 space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-[#1D4ED8] flex items-center gap-1.5">
                <MapPin className="w-4 h-4" />
                Live GPS Coordinates
              </span>
              <span className="text-xs font-mono text-[#0F172A]">
                {lat.toFixed(5)}, {lng.toFixed(5)}
              </span>
            </div>
            <button
              type="button"
              onClick={copyLink}
              className="w-full min-h-[44px] rounded-xl bg-white border border-blue-200 text-[#1D4ED8] font-semibold text-xs flex items-center justify-center gap-2 hover:bg-blue-50"
            >
              {copied ? (
                <>
                  <Check className="w-4 h-4 text-[#10B981]" />
                  Google Maps Link Copied!
                </>
              ) : (
                <>
                  <Copy className="w-4 h-4" />
                  Copy Google Maps Link
                </>
              )}
            </button>
          </div>

          {/* Medical Aid */}
          <div className="p-3 rounded-2xl border border-slate-200 text-xs">
            <p className="font-bold text-[#475569]">Household Medical Aid</p>
            <p className="font-semibold text-[#0F172A] mt-0.5">
              {activeMember.medical_aid || activeMember.medical_notes}
            </p>
          </div>

          {/* SA Emergency Quick-Dial */}
          <div className="space-y-2">
            <p className="text-xs font-bold text-[#475569] uppercase tracking-wider">
              South Africa Emergency Quick-Dial
            </p>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="tel:10111"
                className="min-h-[48px] rounded-2xl bg-[#DC2626] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95"
              >
                <PhoneCall className="w-4 h-4" />
                10111 SAPS
              </a>
              <a
                href="tel:10177"
                className="min-h-[48px] rounded-2xl bg-[#1D4ED8] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-sm active:scale-95"
              >
                <PhoneCall className="w-4 h-4" />
                10177 Ambulance
              </a>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <input
                type="tel"
                value={armedResponseNumber}
                onChange={(e) => onChangeArmedResponse(e.target.value)}
                placeholder="Armed Response # (e.g. 053 831 0000)"
                className="flex-1 min-h-[44px] px-3 rounded-xl border border-slate-300 text-xs font-medium text-[#0F172A]"
              />
              <a
                href={`tel:${armedResponseNumber}`}
                className="min-h-[44px] px-4 rounded-xl bg-[#0F172A] text-white font-bold text-xs flex items-center gap-1.5 shrink-0"
              >
                <PhoneCall className="w-3.5 h-3.5" />
                Call
              </a>
            </div>
          </div>

          <button
            type="button"
            onClick={onResolve}
            className="w-full min-h-[44px] rounded-2xl bg-[#10B981] text-white font-bold text-sm hover:opacity-95 transition"
          >
            Mark Safe & Resolve SOS
          </button>
        </div>
      </div>
    </div>
  );
}
