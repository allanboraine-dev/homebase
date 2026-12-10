"use client";

import React, { useState } from "react";
import { Music2, Volume2, VolumeX } from "lucide-react";
import { soundEngine } from "@/lib/sound";

export function SoundControls() {
  const [effectsEnabled, setEffectsEnabled] = useState(true);
  const [musicEnabled, setMusicEnabled] = useState(false);
  const [musicError, setMusicError] = useState<string | null>(null);

  const toggleEffects = () => {
    const enabled = !effectsEnabled;
    soundEngine.setEffectsEnabled(enabled);
    setEffectsEnabled(enabled);
  };

  const toggleMusic = () => {
    const requested = !musicEnabled;
    const enabled = soundEngine.setMusicEnabled(requested);
    setMusicEnabled(enabled);
    setMusicError(
      requested && !enabled
        ? "Background music could not start in this browser."
        : null
    );
  };

  return (
    <>
      <section
        aria-label="Sound settings"
        className="mx-4 mt-2 flex items-center gap-2 rounded-2xl border border-blue-100 bg-white px-3 py-2"
      >
        <span className="mr-auto text-[11px] font-bold uppercase tracking-wide text-slate-500">
          Audio
        </span>
        <button
          type="button"
          aria-pressed={effectsEnabled}
          onClick={toggleEffects}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#EFF6FF] px-2.5 text-[11px] font-bold text-[#1D4ED8]"
        >
          {effectsEnabled ? (
            <Volume2 className="h-4 w-4" />
          ) : (
            <VolumeX className="h-4 w-4" />
          )}
          Effects {effectsEnabled ? "On" : "Off"}
        </button>
        <button
          type="button"
          aria-pressed={musicEnabled}
          onClick={toggleMusic}
          className="inline-flex min-h-[36px] items-center gap-1.5 rounded-xl bg-[#EFF6FF] px-2.5 text-[11px] font-bold text-[#1D4ED8]"
        >
          <Music2 className="h-4 w-4" />
          Music {musicEnabled ? "On" : "Off"}
        </button>
      </section>
      {musicError && (
        <p role="alert" className="mx-4 mt-1 text-[11px] text-red-600">
          {musicError}
        </p>
      )}
    </>
  );
}
