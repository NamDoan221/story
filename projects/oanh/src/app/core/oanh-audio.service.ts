import { Injectable, signal } from '@angular/core';

export type AudioMode = 'idle' | 'file' | 'ambient';

/**
 * Audio orchestrator for Kim Oanh's personal page.
 *
 * Two paths:
 *   1. FILE — plays `assets/music/bg.mp3` on loop, volume ≈ 0.42.
 *      Suggested: gentle Vietnamese piano covers, "Mùa thu cho em",
 *      "Đường tôi chở em về", soft acoustic instrumentals.
 *
 *   2. AMBIENT — Web Audio synth pad in F major 9 (F3 A3 C4 E4 G4) — warm,
 *      slightly nostalgic, suits "looking back at one's own years".
 *
 * First start requires a user gesture (browser autoplay policy). The
 * MusicToggle button or the WelcomeOverlay click both satisfy that.
 */
@Injectable({ providedIn: 'root' })
export class OanhAudioService {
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
      this.audioEl.volume = 0.42;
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

    // Warm low-pass — softer than wedding's, more nostalgic
    const filter = ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.value = 1600;
    filter.Q.value = 0.55;
    filter.connect(master);

    // F major 9: F3 A3 C4 E4 G4 — warm, nostalgic, slightly bittersweet
    const notes = [174.61, 220.00, 261.63, 329.63, 392.00];
    this.oscillators = notes.map((freq, i) => {
      const osc = ctx.createOscillator();
      osc.type = i === 0 ? 'triangle' : 'sine';
      osc.frequency.value = freq;

      const voiceGain = ctx.createGain();
      voiceGain.gain.value = 0.075 * (1 - i * 0.15);

      const lfo = ctx.createOscillator();
      lfo.type = 'sine';
      lfo.frequency.value = 0.1 + i * 0.028;
      const lfoGain = ctx.createGain();
      lfoGain.gain.value = 3.8;
      lfo.connect(lfoGain);
      lfoGain.connect(osc.detune);

      osc.connect(voiceGain);
      voiceGain.connect(filter);
      osc.start();
      lfo.start();
      return { osc, lfo };
    });

    master.gain.linearRampToValueAtTime(0.5, ctx.currentTime + 2.2);
    this.masterGain = master;
  }

  private stopAmbient(): void {
    if (!this.audioCtx || !this.masterGain) return;
    const ctx = this.audioCtx;
    const now = ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setValueAtTime(this.masterGain.gain.value, now);
    this.masterGain.gain.linearRampToValueAtTime(0.0001, now + 1.3);

    const oscs = this.oscillators;
    this.oscillators = [];
    this.masterGain = undefined;

    setTimeout(() => {
      oscs.forEach(({ osc, lfo }) => {
        try { osc.stop(); } catch { /* already stopped */ }
        try { lfo.stop(); } catch { /* already stopped */ }
      });
    }, 1400);
  }
}
