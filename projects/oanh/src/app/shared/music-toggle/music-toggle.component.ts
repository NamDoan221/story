import {
  ChangeDetectionStrategy, Component, computed, inject, signal,
} from '@angular/core';
import { OanhAudioService } from '../../core/oanh-audio.service';

/**
 * Floating music toggle for Kim Oanh's page. Positioned bottom-right
 * (matching the wedding site's pattern) and styled in rose / cream.
 *
 * Shows a one-time tooltip when ambient fallback engages, telling the user
 * where to drop their MP3.
 */
@Component({
  selector: 'app-oanh-music-toggle',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="wrap" [class.show-tip]="showTip()">
      @if (showTip()) {
        <div class="tip" role="status">
          <strong>Đang phát nhạc nền tạm</strong>
          <span>Thay file <code>assets/music/bg.mp3</code> để dùng nhạc của bạn.</span>
          <button type="button" class="tip-close" (click)="dismissTip()" aria-label="Đóng">×</button>
        </div>
      }

      <button
        type="button"
        class="toggle"
        [class.playing]="audio.playing()"
        [class.pristine]="!audio.touched()"
        [attr.data-mode]="audio.mode()"
        (click)="onToggle()"
        [attr.aria-label]="audio.playing() ? 'Tắt nhạc' : 'Bật nhạc'"
        [title]="audio.playing() ? 'Tắt nhạc' : 'Bật nhạc nền'"
      >
        <span class="ring ring-1" aria-hidden="true"></span>
        <span class="ring ring-2" aria-hidden="true"></span>
        <span class="ring ring-3" aria-hidden="true"></span>

        @if (audio.playing()) {
          <span class="bars" aria-hidden="true">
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

        <span class="hint italic-display">{{ hintLabel() }}</span>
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

    .wrap {
      position: relative;
      display: inline-flex;
      flex-direction: column-reverse;
      align-items: flex-end;
      gap: 12px;
    }

    .tip {
      position: relative;
      display: flex;
      flex-wrap: wrap;
      align-items: flex-start;
      gap: 4px;
      width: 280px;
      padding: 14px 30px 14px 16px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.3);
      border-radius: var(--radius);
      box-shadow: var(--shadow);
      animation: tip-rise 400ms var(--ease-out) both;
    }
    .tip strong {
      flex: 1 0 100%;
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

    .toggle {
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
    .toggle:hover {
      background: var(--rose);
      color: #fff;
      transform: translateY(-3px);
    }
    .toggle.playing {
      background: var(--rose);
      color: #fff;
      border-color: var(--rose-deep);
    }
    .toggle[data-mode="ambient"].playing {
      background: var(--gold);
      border-color: var(--gold-deep);
    }

    .hint {
      font-size: 0.6rem;
      letter-spacing: 0.16em;
      margin-top: -2px;
      opacity: 0.9;
    }

    .ring {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 1.5px solid var(--rose);
      opacity: 0;
      pointer-events: none;
    }
    .toggle.pristine .ring { animation: invite 2.6s ease-out infinite; }
    .toggle.pristine .ring-2 { animation-delay: 0.8s; }
    .toggle.pristine .ring-3 { animation-delay: 1.6s; }
    @keyframes invite {
      0%   { opacity: 0.65; transform: scale(1); }
      80%  { opacity: 0;    transform: scale(1.8); }
      100% { opacity: 0;    transform: scale(1.8); }
    }
    .toggle.playing .ring {
      border-color: rgba(255, 255, 255, 0.85);
      animation: heart 2.4s ease-out infinite;
    }
    .toggle.playing .ring-2 { animation-delay: 0.8s; }
    .toggle.playing .ring-3 { animation-delay: 1.6s; }
    @keyframes heart {
      0%   { opacity: 0.7; transform: scale(1); }
      80%  { opacity: 0;   transform: scale(1.9); }
      100% { opacity: 0;   transform: scale(1.9); }
    }

    .bars {
      display: inline-flex;
      align-items: center;
      gap: 2.5px;
      height: 20px;
      width: 22px;
    }
    .bars .bar {
      display: inline-block;
      width: 2.5px;
      height: 100%;
      border-radius: 2px;
      background: currentColor;
      transform-origin: center;
      animation: bar-bounce 1s ease-in-out infinite;
    }
    .bars .bar:nth-child(1) { animation-delay: -1.1s; }
    .bars .bar:nth-child(2) { animation-delay: -0.85s; }
    .bars .bar:nth-child(3) { animation-delay: -0.7s;  }
    .bars .bar:nth-child(4) { animation-delay: -0.5s;  }
    .bars .bar:nth-child(5) { animation-delay: -0.25s; }
    @keyframes bar-bounce {
      0%, 100% { transform: scaleY(0.32); opacity: 0.85; }
      50%      { transform: scaleY(1);    opacity: 1; }
    }

    @media (prefers-reduced-motion: reduce) {
      .ring { animation: none !important; }
      .bars .bar { animation: none; transform: scaleY(0.6); }
    }

    @media (max-width: 480px) {
      :host { bottom: 16px; right: 16px; }
      .toggle { width: 56px; height: 56px; }
      .tip { width: 240px; }
    }
  `],
})
export class MusicToggleComponent {
  protected readonly audio = inject(OanhAudioService);

  private readonly tipDismissed = signal(false);
  readonly showTip = computed(() =>
    !this.tipDismissed() && this.audio.fileMissing() && this.audio.mode() === 'ambient'
  );

  readonly hintLabel = computed(() => {
    if (!this.audio.playing()) return 'nhạc';
    return this.audio.mode() === 'ambient' ? 'ambient' : '♪ on';
  });

  async onToggle(): Promise<void> {
    await this.audio.toggle();
  }

  dismissTip(): void {
    this.tipDismissed.set(true);
  }
}
