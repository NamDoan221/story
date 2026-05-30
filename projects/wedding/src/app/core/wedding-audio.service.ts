import { Injectable, signal } from '@angular/core';

export type AudioMode = 'idle' | 'file' | 'ambient';

/**
 * Shared audio orchestrator for the wedding site.
 *
 * Two playback paths:
 *
 *   1. FILE — plays `assets/music/bg.mp3` on loop (volume ≈ 0.45).
 *      Preferred when the user has dropped a track in that path.
 *
 *   2. AMBIENT — a Web Audio API synth pad (C major 7 chord with slow LFO
 *      detune), used as graceful fallback when the file is missing or the
 *      browser rejects file playback. Always works because it doesn't need
 *      a network resource.
 *
 * Both paths require a user gesture to start (browser autoplay policy).
 * The welcome overlay's "open invitation" click satisfies that requirement
 * — afterwards the MusicToggle button can pause/resume freely.
 */
@Injectable({ providedIn: 'root' })
export class WeddingAudioService {
  /** Whether something is currently producing sound. */
  readonly playing = signal(false);
  /** Which playback path is in use (or 'idle' if nothing). */
  readonly mode = signal<AudioMode>('idle');
  /** True once the user has interacted at least once. Hides the inviting pulse. */
  readonly touched = signal(false);
  /** True after we fail to play the MP3 — used by UI to surface the "add bg.mp3" tip. */
  readonly fileMissing = signal(false);

  private audioEl?: HTMLAudioElement;
  private audioCtx?: AudioContext;
  private masterGain?: GainNode;
  private oscillators: { osc: OscillatorNode; lfo: OscillatorNode }[] = [];

  /**
   * Start playback. Must be invoked from within a user gesture (click/tap).
   * Tries the MP3 file first, falls back to the Web Audio pad.
   */
  async start(): Promise<void> {
    this.touched.set(true);
    if (this.playing()) return;

    // Try the file first
    const audio = this.getAudioElement();
    try {
      await audio.play();
      this.mode.set('file');
      this.playing.set(true);
      return;
    } catch {
      // File missing, format unsupported, or autoplay denied — fall back
      this.fileMissing.set(true);
      this.startAmbient();
      this.mode.set('ambient');
      this.playing.set(true);
    }
  }

  /** Stop whichever source is active. */
  stop(): void {
    if (this.mode() === 'file') {
      this.audioEl?.pause();
    } else if (this.mode() === 'ambient') {
      this.stopAmbient();
    }
    this.playing.set(false);
    this.mode.set('idle');
  }

  /** Toggle play/stop. Must be called from a user gesture for first start. */
  async toggle(): Promise<void> {
    this.playing() ? this.stop() : await this.start();
  }

  // ── Internals ────────────────────────────────────────────────────────────

  private getAudioElement(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio('assets/music/bg.mp3');
      this.audioEl.loop = true;
      this.audioEl.volume = 0.45;
      this.audioEl.preload = 'auto';
      this.audioEl.addEventListener('error', () => this.fileMissing.set(true));
      this.audioEl.addEventListener('ended', () => this.playing.set(false));
    }
    return this.audioEl;
  }

  private startAmbient(): void {
    const Ctx = window.AudioContext || (window as any).webkitAudioContext;
    if (!Ctx) return;
    this.audioCtx ??= new Ctx();
    const ctx = this.audioCtx;
    if (ctx.state === 'suspended') void ctx.resume();

    const master = ctx.createGain();
    master.gain.value = 0;
    master.connect(ctx.destination);

    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1800;
    filter.Q.value = 0.5;
    filter.connect(master);

    // C major 7: C4 E4 G4 B4 — warm, unresolved, calming
    const notes = [261.63, 329.63, 392.00, 493.88];
    this.oscillators = notes.map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.085 * (1 - i * 0.18);

      // Slow per-voice LFO detune for organic shimmer
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.12 + i * 0.03;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 4; // ±4 cents
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      lfo.start();
      return { osc, lfo };
    });

    master.gain.linearRampToValueAtTime(0.55, ctx.currentTime + 2);
    this.masterGain = master;
  }

  private stopAmbient(): void {
    if (!this.audioCtx || !this.masterGain) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 1.2);

    const oscs = this.oscillators;
    this.oscillators = [];
    this.masterGain = undefined;

    setTimeout(() => {
      oscs.forEach(({ osc, lfo }) => {
        try { osc.stop(); } catch { /* already stopped */ }
        try { lfo.stop(); } catch { /* already stopped */ }
      });
    }, 1300);
  }
}
