import {
  ChangeDetectionStrategy, Component, computed, inject, signal,
} from '@angular/core';
import { WeddingAudioService } from '../../core/wedding-audio.service';

/**
 * Floating music toggle (bottom-right). Subscribes to WeddingAudioService —
 * the same service the welcome overlay uses to kick off audio on first
 * gesture. Subsequent clicks here just pause / resume.
 *
 * Shows a one-time tooltip when fallback ambient mode engages, telling the
 * user where to drop their MP3 file.
 *
 * Suggested file tracks (gentle wedding piano):
 *   • River Flows in You — Yiruma
 *   • Canon in D — Pachelbel
 *   • A Thousand Years instrumental — Christina Perri
 *   • Marry You acoustic — Bruno Mars
 *   • Hôm Nay Tôi Cưới Em piano cover
 */

@Component({
  selector: 'app-music-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="music-wrap" [class.show-tip]="showTip()">
      @if (showTip()) {
        <div class="tip" role="status">
          <strong>Đang phát nhạc nền tạm</strong>
          <span>Thay file <code>assets/music/bg.mp3</code> để dùng nhạc của bạn.</span>
          <button type="button" class="tip-close" (click)="dismissTip()" aria-label="Đóng">×</button>
        </div>
      }

      <button
        type="button"
        class="music-toggle"
        [class.playing]="audio.playing()"
        [class.muted]="!audio.playing()"
        [class.pristine]="!audio.touched()"
        [attr.data-mode]="audio.mode()"
        (click)="onToggle()"
        [attr.aria-label]="audio.playing() ? 'Tắt nhạc nền' : 'Bật nhạc nền'"
      >
        <span class="ring ring-1" aria-hidden="true"></span>
        <span class="ring ring-2" aria-hidden="true"></span>
        <span class="ring ring-3" aria-hidden="true"></span>

        @if (audio.playing()) {
          <span class="wave-bars" aria-hidden="true">
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
            <span class="bar"></span>
          </span>
        } @else {
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5"/>
            <line x1="22" y1="9" x2="16" y2="15"/>
            <line x1="16" y1="9" x2="22" y2="15"/>
          </svg>
        }

        <span class="hint italic-display" aria-hidden="true">{{ hintLabel() }}</span>
      </button>
    </div>
  `,
  styles: [`
    :host {
      position: fixed;
      bottom: 24px;
      right: 24px;
      z-index: var(--z-fixed);
    }

    .music-wrap {
      position: relative;
      display: inline-flex;
      flex-direction: column-reverse;
      align-items: flex-end;
      gap: 12px;
    }

    /* Tooltip above the button — appears when fallback kicks in */
    .tip {
      position: relative;
      display: flex;
      align-items: flex-start;
      gap: 10px;
      width: 280px;
      padding: 14px 30px 14px 16px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.3);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      animation: tip-rise 400ms var(--ease-out) both;
    }
    .tip strong {
      flex-shrink: 0;
      width: 100%;
      font-family: var(--font-display);
      font-size: 0.94rem;
      color: var(--burgundy);
      font-weight: 600;
      margin-bottom: 4px;
    }
    .tip span {
      font-size: 0.82rem;
      color: var(--ink-soft);
      line-height: 1.45;
    }
    .tip code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--cream-deep);
      padding: 1px 6px;
      border-radius: 3px;
      font-size: 0.78em;
      color: var(--rose-deep);
    }
    .tip-close {
      position: absolute;
      top: 6px;
      right: 8px;
      width: 22px;
      height: 22px;
      border-radius: 50%;
      border: none;
      background: transparent;
      color: var(--ink-faint);
      font-size: 1.2rem;
      line-height: 1;
      cursor: pointer;
      transition: background var(--duration), color var(--duration);
    }
    .tip-close:hover { background: var(--blush-pale); color: var(--rose-deep); }
    @keyframes tip-rise {
      from { opacity: 0; transform: translateY(8px); }
      to   { opacity: 1; transform: translateY(0); }
    }
    /* Triangle pointer toward the button below */
    .tip::after {
      content: '';
      position: absolute;
      bottom: -7px;
      right: 26px;
      width: 12px;
      height: 12px;
      background: var(--cream);
      border-right: 1px solid rgba(184, 95, 119, 0.3);
      border-bottom: 1px solid rgba(184, 95, 119, 0.3);
      transform: rotate(45deg);
    }

    /* The button itself */
    .music-toggle {
      position: relative;
      display: inline-flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      width: 64px;
      height: 64px;
      border-radius: 50%;
      background: var(--cream);
      color: var(--rose-deep);
      border: 1.5px solid var(--rose);
      cursor: pointer;
      box-shadow: var(--shadow);
      transition: background var(--duration), color var(--duration), transform var(--duration) var(--ease-out);
    }
    .music-toggle:hover {
      background: var(--rose);
      color: #fff;
      transform: translateY(-3px);
    }
    .music-toggle.playing {
      background: var(--rose);
      color: #fff;
      border-color: var(--rose-deep);
    }
    .music-toggle[data-mode="ambient"].playing {
      /* Slightly different hue so user knows it's the synth fallback */
      background: var(--gold);
      border-color: var(--gold-deep);
    }
    .music-toggle.muted .hint { color: var(--rose-deep); }
    .music-toggle.playing .hint { color: rgba(255, 255, 255, 0.9); }

    .hint {
      font-size: 0.6rem;
      letter-spacing: 0.16em;
      margin-top: -2px;
    }

    /* Concentric ripple rings — pulse OUT while paused, slow pulse while playing */
    .ring {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 1.5px solid var(--rose);
      opacity: 0;
      pointer-events: none;
    }
    .music-toggle.pristine .ring {
      animation: invite-pulse 2.6s ease-out infinite;
    }
    .music-toggle.pristine .ring-2 { animation-delay: 0.8s; }
    .music-toggle.pristine .ring-3 { animation-delay: 1.6s; }
    @keyframes invite-pulse {
      0%   { opacity: 0.65; transform: scale(1); }
      80%  { opacity: 0;    transform: scale(1.8); }
      100% { opacity: 0;    transform: scale(1.8); }
    }

    .music-toggle.playing .ring {
      border-color: rgba(255, 255, 255, 0.85);
      animation: playing-pulse 2.4s ease-out infinite;
    }
    .music-toggle.playing .ring-2 { animation-delay: 0.8s; }
    .music-toggle.playing .ring-3 { animation-delay: 1.6s; }
    .music-toggle[data-mode="ambient"].playing .ring {
      border-color: rgba(255, 255, 255, 0.9);
    }
    @keyframes playing-pulse {
      0%   { opacity: 0.7; transform: scale(1); }
      80%  { opacity: 0;   transform: scale(1.9); }
      100% { opacity: 0;   transform: scale(1.9); }
    }

    /* Animated wave bars — visible while music is playing */
    .wave-bars {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      gap: 2.5px;
      height: 20px;
      width: 22px;
    }
    .wave-bars .bar {
      display: inline-block;
      width: 2.5px;
      height: 100%;
      border-radius: 2px;
      background: currentColor;
      transform-origin: center;
      animation: wave-bounce 1s ease-in-out infinite;
    }
    .wave-bars .bar:nth-child(1) { animation-delay: -1.1s; }
    .wave-bars .bar:nth-child(2) { animation-delay: -0.85s; }
    .wave-bars .bar:nth-child(3) { animation-delay: -0.7s;  }
    .wave-bars .bar:nth-child(4) { animation-delay: -0.5s;  }
    .wave-bars .bar:nth-child(5) { animation-delay: -0.25s; }
    @keyframes wave-bounce {
      0%, 100% { transform: scaleY(0.32); opacity: 0.85; }
      50%      { transform: scaleY(1);    opacity: 1; }
    }
    @media (prefers-reduced-motion: reduce) {
      .wave-bars .bar { animation: none; transform: scaleY(0.6); }
    }

    @media (max-width: 480px) {
      :host { bottom: 16px; right: 16px; }
      .music-toggle { width: 56px; height: 56px; }
      .tip { width: 250px; }
    }
  `],
})
export class MusicToggleComponent {
  protected readonly audio = inject(WeddingAudioService);

  private readonly tipDismissed = signal(false);
  /** Shows once when ambient fallback engages, until user dismisses. */
  readonly showTip = computed(() =>
    !this.tipDismissed() && this.audio.fileMissing() && this.audio.mode() === 'ambient'
  );

  readonly hintLabel = computed(() => {
    if (!this.audio.playing()) return 'music';
    return this.audio.mode() === 'ambient' ? 'ambient' : '♪ on';
  });

  async onToggle(): Promise<void> {
    await this.audio.toggle();
  }

  dismissTip(): void {
    this.tipDismissed.set(true);
  }
}
