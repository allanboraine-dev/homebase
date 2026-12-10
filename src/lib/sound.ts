// Web Audio API synthesizer — zero external audio files required (100% offline-safe)

class SoundEngine {
  private ctx: AudioContext | null = null;
  private effectsEnabled = true;
  private musicEnabled = false;
  private musicInterval: number | null = null;
  private musicNoteIndex = 0;
  private readonly musicNotes = [
    261.63, 329.63, 392, 523.25, 392, 329.63, 293.66, 349.23, 440, 523.25,
    440, 349.23,
  ];

  setEffectsEnabled(enabled: boolean) {
    this.effectsEnabled = enabled;
  }

  setMusicEnabled(enabled: boolean): boolean {
    if (!enabled) {
      this.musicEnabled = false;
      if (this.musicInterval !== null && typeof window !== "undefined") {
        window.clearInterval(this.musicInterval);
        this.musicInterval = null;
      }
      this.musicNoteIndex = 0;
      return false;
    }

    if (typeof window === "undefined" || !this.getContext()) return false;
    this.musicEnabled = true;
    if (this.musicInterval === null) {
      this.playMusicNote();
      this.musicInterval = window.setInterval(() => this.playMusicNote(), 560);
    }
    return true;
  }

  private getEffectsContext(): AudioContext | null {
    return this.effectsEnabled ? this.getContext() : null;
  }

  private playMusicNote() {
    const ctx = this.getContext();
    if (!ctx || !this.musicEnabled) return;

    const now = ctx.currentTime;
    const frequency =
      this.musicNotes[this.musicNoteIndex % this.musicNotes.length];
    this.musicNoteIndex += 1;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(frequency, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.04);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.5);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + 0.52);
  }

  private getContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (AudioCtx) {
        this.ctx = new AudioCtx();
      }
    }
    if (this.ctx && this.ctx.state === "suspended") {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  playTick() {
    const ctx = this.getEffectsContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(880, ctx.currentTime);
    gain.gain.setValueAtTime(0.06, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.06);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.06);
  }

  playSuccess() {
    const ctx = this.getEffectsContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [523.25, 659.25, 783.99].forEach((freq, i) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(freq, now + i * 0.07);
      gain.gain.setValueAtTime(0.12, now + i * 0.07);
      gain.gain.exponentialRampToValueAtTime(0.001, now + i * 0.07 + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + i * 0.07);
      osc.stop(now + i * 0.07 + 0.18);
    });
  }

  async playWelcomeTheme(): Promise<boolean> {
    const ctx = this.getContext();
    if (!ctx) return false;
    if (ctx.state !== "running") await ctx.resume();
    if (ctx.state !== "running") return false;

    const now = ctx.currentTime;
    const notes = [
      392, 523.25, 659.25, 783.99, 659.25, 523.25, 440, 523.25, 587.33,
      659.25, 523.25, 440, 392, 523.25, 659.25, 783.99,
    ];
    notes.forEach((frequency, index) => {
      const start = now + index * 0.32;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "triangle";
      osc.frequency.setValueAtTime(frequency, start);
      gain.gain.setValueAtTime(0.0001, start);
      gain.gain.exponentialRampToValueAtTime(0.16, start + 0.025);
      gain.gain.exponentialRampToValueAtTime(0.0001, start + 0.29);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(start);
      osc.stop(start + 0.3);
    });
    return true;
  }

  playBuzzer() {
    const ctx = this.getEffectsContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sawtooth";
    osc.frequency.setValueAtTime(150, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(110, ctx.currentTime + 0.45);
    gain.gain.setValueAtTime(0.2, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.45);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.45);
  }

  playSkip() {
    const ctx = this.getEffectsContext();
    if (!ctx) return;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = "sine";
    osc.frequency.setValueAtTime(320, ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(220, ctx.currentTime + 0.12);
    gain.gain.setValueAtTime(0.1, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.12);
    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start();
    osc.stop(ctx.currentTime + 0.12);
  }

  playSosAlert() {
    const ctx = this.getEffectsContext();
    if (!ctx) return;
    const now = ctx.currentTime;
    [0, 0.25, 0.5].forEach((offset) => {
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = "square";
      osc.frequency.setValueAtTime(920, now + offset);
      gain.gain.setValueAtTime(0.15, now + offset);
      gain.gain.exponentialRampToValueAtTime(0.001, now + offset + 0.18);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now + offset);
      osc.stop(now + offset + 0.18);
    });
  }
}

export const soundEngine = new SoundEngine();
