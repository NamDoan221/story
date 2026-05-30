import { Injectable, signal } from '@angular/core';

export type AudioMode = 'idle' | 'file' | 'ambient';

/**
 * Audio orchestrator for the Journey Atlas.
 *
 * Two playback paths (same idea as the wedding site but tuned warmer):
 *
 *   1. FILE — plays `assets/music/bg.mp3` on loop (volume ≈ 0.4).
 *      Suggested track: reflective piano (Ludovico Einaudi, Joep Beving,
 *      "Spiegel im Spiegel" by Arvo Pärt, Yiruma's quieter pieces).
 *
 *   2. AMBIENT — Web Audio API synth pad in G major 9 (G3 B3 D4 F#4 A4) —
 *      a dreamy, open-feeling chord that suits "looking back over the years"
 *      better than C major 7. Used as fallback when the file is missing.
 *
 * First start MUST come from a user gesture (browser autoplay policy).
 * The MusicToggle button satisfies that on click.
 */
@Injectable({ providedIn: 'root' })
export class JourneyAudioService {
  readonly playing = signal(false);
  readonly mode = signal<AudioMode>('idle');
  readonly touched = signal(false);
  readonly fileMissing = signal(false);

  private audioEl?: HTMLAudioElement;
  private audioCtx?: AudioContext;
  private masterGain?: GainNode;
  private oscillators: { osc: OscillatorNode; lfo: OscillatorNode }[] = [];

  async start(): Promise<void> {
    this.touched.set(true);
    if (this.playing()) return;

    const audio = this.getAudioElement();
    try {
      await audio.play();
      this.mode.set('file');
      this.playing.set(true);
      return;
    } catch {
      this.fileMissing.set(true);
      this.startAmbient();
      this.mode.set('ambient');
      this.playing.set(true);
    }
  }

  stop(): void {
    if (this.mode() === 'file') {
      this.audioEl?.pause();
    } else if (this.mode() === 'ambient') {
      this.stopAmbient();
    }
    this.playing.set(false);
    this.mode.set('idle');
  }

  async toggle(): Promise<void> {
    this.playing() ? this.stop() : await this.start();
  }

  // ── Internals ────────────────────────────────────────────────────────────

  private getAudioElement(): HTMLAudioElement {
    if (!this.audioEl) {
      this.audioEl = new Audio('assets/music/bg.mp3');
      this.audioEl.loop = true;
      this.audioEl.volume = 0.4;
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

    // Slightly darker low-pass than wedding — emphasises warmth, less air
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1500;
    filter.Q.value = 0.6;
    filter.connect(master);

    // G major 9 voicing: G3 B3 D4 F#4 A4 — dreamy, unresolved, contemplative
    const notes = [196.00, 246.94, 293.66, 369.99, 440.00];
    this.oscillators = notes.map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';   // root gets triangle for body
      osc.frequency.value = freq;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.07 * (1 - i * 0.14);

      // Each voice gets its own slow LFO detune
      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.08 + i * 0.025;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 3.5; // ±3.5 cents
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      lfo.start();
      return { osc, lfo };
    });

    // Slightly slower fade-in than wedding (2.4s) — feels like remembering
    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.4);
    this.masterGain = master;
  }

  private stopAmbient(): void {
    if (!this.audioCtx || !this.masterGain) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 1.4);

    const oscs = this.oscillators;
    this.oscillators = [];
    this.masterGain = undefined;

    setTimeout(() => {
      oscs.forEach(({ osc, lfo }) => {
        try { osc.stop(); } catch { /* already stopped */ }
        try { lfo.stop(); } catch { /* already stopped */ }
      });
    }, 1500);
  }
}
