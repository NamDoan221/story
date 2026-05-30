import {
  ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal,
} from '@angular/core';
import { WeddingAudioService } from '../../core/wedding-audio.service';

/**
 * Welcome overlay — full-screen "open the invitation" gateway shown on first
 * load. Click anywhere → music starts (the click is the user gesture browsers
 * require for autoplay) and the overlay slides up to reveal the page.
 *
 * Internally just calls `WeddingAudioService.start()` and emits `opened`.
 */
@Component({
  selector: 'app-welcome',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <button
      type="button"
      class="welcome"
      [class.dismissed]="dismissed()"
      (click)="openInvitation()"
      [attr.aria-hidden]="dismissed()"
      [attr.tabindex]="dismissed() ? -1 : 0"
    >
      <div class="welcome-inner" [class.fade-out]="dismissed()">
        <!-- Hand-drawn envelope SVG illustration -->
        <div class="envelope-wrap">
          <svg class="envelope" viewBox="0 0 200 140" xmlns="http://www.w3.org/2000/svg" aria-hidden="true">
            <!-- Envelope body -->
            <rect x="20" y="36" width="160" height="92" rx="4"
                  fill="var(--cream)" stroke="var(--rose)" stroke-width="1.5"/>
            <!-- Letter peeking out from top -->
            <rect x="34" y="22" width="132" height="56" rx="2"
                  fill="var(--cream-soft)" stroke="var(--rose)" stroke-width="1" opacity="0.85"/>
            <!-- Letter text lines -->
            <line x1="44" y1="38" x2="106" y2="38" stroke="var(--rose-deep)" stroke-width="0.8" opacity="0.55"/>
            <line x1="44" y1="46" x2="138" y2="46" stroke="var(--rose-deep)" stroke-width="0.8" opacity="0.45"/>
            <line x1="44" y1="54" x2="120" y2="54" stroke="var(--rose-deep)" stroke-width="0.8" opacity="0.45"/>
            <line x1="44" y1="62" x2="142" y2="62" stroke="var(--rose-deep)" stroke-width="0.8" opacity="0.35"/>
            <!-- Envelope flap (top triangle) — animates open via CSS -->
            <path class="env-flap"
                  d="M20 36 L100 88 L180 36 Z"
                  fill="var(--blush-pale)" stroke="var(--rose)" stroke-width="1.5"
                  style="transform-origin: 50% 36px"/>
            <!-- Wax seal -->
            <circle cx="100" cy="86" r="11" fill="var(--rose)" opacity="0.9"/>
            <text x="100" y="91" text-anchor="middle" fill="var(--cream)"
                  font-family="var(--font-script), cursive" font-size="13">N&amp;O</text>
          </svg>
        </div>

        <p class="welcome-eyebrow eyebrow">Thiệp mời điện tử</p>
        <h1 class="welcome-names script-display">
          {{ bride() }} <span class="amp">&amp;</span> {{ groom() }}
        </h1>
        <p class="welcome-sub italic-display">— Wedding invitation · 14.12.2026 —</p>

        <span class="open-cta">
          <span class="cta-text">Bấm vào thiệp để mở</span>
          <span class="cta-en italic-display">Click to open</span>
          <svg class="cta-chevron" width="14" height="14" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="1.6"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <polyline points="6 9 12 15 18 9"/>
          </svg>
        </span>

        <p class="welcome-music-hint italic-display">
          ♪ Nhạc nền sẽ tự động phát khi mở thiệp
        </p>
      </div>
    </button>
  `,
  styles: [`
    :host { display: contents; }

    .welcome {
      position: fixed;
      inset: 0;
      z-index: 200;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(ellipse at 30% 25%, rgba(244, 201, 208, 0.55), transparent 55%),
        radial-gradient(ellipse at 70% 80%, rgba(216, 138, 152, 0.3),  transparent 55%),
        var(--cream);
      border: none;
      cursor: pointer;
      padding: 24px;
      font-family: inherit;
      text-align: center;
      transition: opacity 700ms var(--ease-out), transform 800ms var(--ease-out);
      overflow: hidden;
    }
    .welcome::before {
      /* Soft inset paper edge */
      content: '';
      position: absolute;
      inset: 32px;
      border: 1px solid rgba(184, 95, 119, 0.18);
      border-radius: 14px;
      pointer-events: none;
    }
    .welcome.dismissed {
      opacity: 0;
      transform: translateY(-100%);
      pointer-events: none;
    }

    .welcome-inner {
      position: relative;
      max-width: 560px;
      animation: welcome-rise 900ms var(--ease-out) both;
    }
    .welcome-inner.fade-out { opacity: 0; transform: scale(0.96); transition: opacity 500ms, transform 500ms; }
    @keyframes welcome-rise {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .envelope-wrap {
      display: flex;
      justify-content: center;
      margin-bottom: 28px;
    }
    .envelope {
      width: 180px;
      height: 126px;
      filter: drop-shadow(0 12px 32px rgba(107, 42, 59, 0.18));
      animation: env-float 4s ease-in-out infinite;
    }
    .env-flap {
      transform-origin: 100px 36px;
      animation: flap-tease 5.5s ease-in-out infinite;
    }
    @keyframes env-float {
      0%, 100% { transform: translateY(0); }
      50%      { transform: translateY(-6px); }
    }
    /* Gentle peek — flap eases open ~5° then closes */
    @keyframes flap-tease {
      0%, 60%, 100% { transform: rotateX(0deg); }
      75%           { transform: rotateX(-25deg); }
      88%           { transform: rotateX(0deg); }
    }

    .welcome-eyebrow {
      margin: 0 0 12px;
      color: var(--rose-deep);
    }

    .welcome-names {
      font-size: clamp(3.5rem, 9vw, 6.5rem);
      line-height: 1;
      margin: 0;
      color: var(--burgundy);
    }
    .amp {
      font-family: var(--font-script);
      color: var(--rose);
      margin: 0 4px;
    }

    .welcome-sub {
      margin: 14px 0 36px;
      color: var(--ink-soft);
      font-size: 1rem;
      letter-spacing: 0.04em;
    }

    /* CTA pill */
    .open-cta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 28px 14px 30px;
      border: 1.5px solid var(--rose);
      border-radius: 999px;
      background: var(--cream);
      color: var(--burgundy);
      font-family: var(--font-display);
      font-size: 1.05rem;
      letter-spacing: 0.01em;
      box-shadow: 0 8px 22px rgba(107, 42, 59, 0.12);
      transition: background var(--duration), color var(--duration), transform var(--duration) var(--ease-out);
      position: relative;
    }
    .cta-text { font-weight: 500; }
    .cta-en {
      font-size: 0.86rem;
      color: var(--ink-faint);
      margin: 0 4px 0 -2px;
    }
    .cta-chevron {
      color: var(--rose);
      animation: chev-bounce 1.6s ease-in-out infinite;
    }
    @keyframes chev-bounce {
      0%, 100% { transform: translateY(0); }
      50%      { transform: translateY(3px); }
    }
    .welcome:hover .open-cta {
      background: var(--rose);
      color: var(--cream);
      transform: translateY(-2px);
    }
    .welcome:hover .cta-chevron,
    .welcome:hover .cta-en { color: var(--cream); }

    .welcome-music-hint {
      margin: 24px 0 0;
      font-size: 0.86rem;
      color: var(--ink-faint);
      letter-spacing: 0.04em;
    }

    @media (prefers-reduced-motion: reduce) {
      .envelope, .env-flap, .cta-chevron { animation: none; }
    }

    @media (max-width: 560px) {
      .envelope { width: 140px; height: 98px; }
      .welcome-music-hint { font-size: 0.78rem; }
    }
  `],
})
export class WelcomeComponent implements OnInit {
  readonly bride = input.required<string>();
  readonly groom = input.required<string>();
  readonly opened = output<void>();

  private readonly audioSvc = inject(WeddingAudioService);
  private readonly dismissing = signal(false);
  readonly dismissed = computed(() => this.dismissing());

  ngOnInit(): void {
    // Lock body scroll while overlay is visible
    document.body.style.overflow = 'hidden';
  }

  async openInvitation(): Promise<void> {
    if (this.dismissing()) return;
    this.dismissing.set(true);

    // Fire audio start synchronously inside the click handler to satisfy
    // browser autoplay gesture requirement. Don't `await` — let it run in
    // parallel with the dismiss animation.
    void this.audioSvc.start();

    // Wait for slide-up animation to finish, then unlock scroll + emit
    setTimeout(() => {
      document.body.style.overflow = '';
      this.opened.emit();
    }, 700);
  }
}
