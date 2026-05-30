import {
  ChangeDetectionStrategy, Component, OnInit, computed, inject, input, output, signal,
} from '@angular/core';
import { OanhAudioService } from '../../core/oanh-audio.service';

/**
 * Welcome — frontispiece overlay shown on first load.
 *
 * Visual: a centered peony emblem in rose, the name in Great Vibes script,
 * "Vol. I · A personal journal", year range, "MỞ QUYỂN SỔ" CTA, and a
 * torn-paper bottom edge. Clicking anywhere flips the cover page (rotateY)
 * and slides the overlay up to reveal the content.
 *
 * Click also engages music — the user gesture browsers require for
 * autoplay is satisfied here, so the floating toggle can just pause/resume
 * afterwards.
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
      (click)="openBook()"
      [attr.aria-hidden]="dismissed()"
      [attr.tabindex]="dismissed() ? -1 : 0"
      aria-label="Mở quyển sổ"
    >
      <!-- Torn-paper bottom edge — decorative -->
      <span class="torn-edge" aria-hidden="true"></span>

      <!-- Library catalog tag, upper-left -->
      <p class="library-tag">
        <span class="lib-no">LIBR. № </span>
        <span class="lib-num">{{ libraryNo }}</span>
      </p>

      <div class="cover" [class.flipping]="flipping()">
        <!-- Peony emblem in centered circle frame -->
        <div class="emblem" aria-hidden="true">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- Outer dotted ring -->
            <circle cx="100" cy="100" r="92" fill="none"
                    stroke="currentColor" stroke-width="1.2"
                    stroke-dasharray="1 4" opacity="0.5"/>
            <!-- Inner ring -->
            <circle cx="100" cy="100" r="74" fill="none"
                    stroke="currentColor" stroke-width="0.8" opacity="0.4"/>

            <!-- Peony — layered petals -->
            <g transform="translate(100 100)">
              <!-- Outer petals -->
              <g fill="currentColor" opacity="0.35">
                <ellipse cx="0" cy="-32" rx="14" ry="22"/>
                <ellipse cx="30" cy="-12" rx="14" ry="22" transform="rotate(60 30 -12)"/>
                <ellipse cx="30" cy="22" rx="14" ry="22" transform="rotate(120 30 22)"/>
                <ellipse cx="0" cy="34" rx="14" ry="22" transform="rotate(180 0 34)"/>
                <ellipse cx="-30" cy="22" rx="14" ry="22" transform="rotate(240 -30 22)"/>
                <ellipse cx="-30" cy="-12" rx="14" ry="22" transform="rotate(300 -30 -12)"/>
              </g>
              <!-- Inner petals -->
              <g fill="currentColor" opacity="0.6">
                <ellipse cx="0" cy="-16" rx="9" ry="14"/>
                <ellipse cx="14" cy="-2" rx="9" ry="14" transform="rotate(60 14 -2)"/>
                <ellipse cx="14" cy="14" rx="9" ry="14" transform="rotate(120 14 14)"/>
                <ellipse cx="0" cy="20" rx="9" ry="14" transform="rotate(180 0 20)"/>
                <ellipse cx="-14" cy="14" rx="9" ry="14" transform="rotate(240 -14 14)"/>
                <ellipse cx="-14" cy="-2" rx="9" ry="14" transform="rotate(300 -14 -2)"/>
              </g>
              <!-- Centre dot -->
              <circle cx="0" cy="0" r="6" fill="currentColor"/>
            </g>
          </svg>
        </div>

        <p class="welcome-eyebrow">Vol. I · A personal journal</p>

        <h1 class="welcome-name script-display">{{ name() }}</h1>

        <p class="welcome-place">
          <span class="place-rule" aria-hidden="true"></span>
          <span class="place-name">{{ hometown() }}</span>
          <span class="place-rule" aria-hidden="true"></span>
        </p>

        <p class="welcome-year">EST · {{ birthYear() }} — {{ thisYear }}</p>

        <span class="open-cta">
          <span class="cta-text">MỞ QUYỂN SỔ</span>
          <svg width="14" height="14" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="1.6"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
          </svg>
        </span>

        <p class="welcome-instruction italic-display">— Bấm vào để bắt đầu đọc —</p>
      </div>
    </button>
  `,
  styles: [`
    :host { display: contents; }

    .welcome {
      position: fixed;
      inset: 0;
      z-index: 300;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(ellipse at 30% 25%, rgba(244, 201, 208, 0.55), transparent 60%),
        radial-gradient(ellipse at 70% 80%, rgba(216, 138, 152, 0.25), transparent 55%),
        var(--cream);
      border: none;
      cursor: pointer;
      padding: 24px;
      font-family: inherit;
      text-align: center;
      color: var(--burgundy);
      transition: opacity 700ms var(--ease-out), transform 800ms var(--ease-out);
      overflow: hidden;
      perspective: 1600px;
    }
    .welcome.dismissed {
      opacity: 0;
      transform: translateY(-12%) scale(0.96);
      pointer-events: none;
    }

    .torn-edge {
      position: absolute;
      bottom: 0;
      left: 0; right: 0;
      height: 12px;
      background:
        radial-gradient(circle at 6px -1px, transparent 7px, var(--cream) 7px),
        radial-gradient(circle at 18px 12px, transparent 7px, var(--cream-deep) 7px);
      background-size: 24px 12px, 24px 12px;
      background-position: 0 0, 12px 0;
      background-repeat: repeat-x;
      pointer-events: none;
      opacity: 0.45;
    }

    .library-tag {
      position: absolute;
      top: 28px;
      left: 32px;
      margin: 0;
      padding: 6px 14px;
      border: 1px solid var(--rose);
      border-radius: 2px;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.7rem;
      letter-spacing: 0.2em;
      color: var(--rose-deep);
      text-transform: uppercase;
      background: var(--cream-soft);
    }
    .lib-no { opacity: 0.7; }
    .lib-num { color: var(--burgundy); }

    .cover {
      position: relative;
      max-width: 560px;
      animation: cover-rise 800ms var(--ease-out) both;
      transform-style: preserve-3d;
      transform-origin: left center;
      transition: transform 800ms var(--ease-out), opacity 600ms var(--ease-out);
    }
    .cover.flipping {
      transform: rotateY(-92deg);
      opacity: 0;
    }
    @keyframes cover-rise {
      from { opacity: 0; transform: translateY(20px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    .emblem {
      width: clamp(160px, 28vw, 220px);
      height: clamp(160px, 28vw, 220px);
      margin: 0 auto 32px;
      color: var(--rose);
      animation: emblem-breathe 6s ease-in-out infinite;
    }
    .emblem svg { width: 100%; height: 100%; }
    @keyframes emblem-breathe {
      0%, 100% { transform: rotate(0deg) scale(1); }
      50%      { transform: rotate(6deg) scale(1.02); }
    }

    .welcome-eyebrow {
      margin: 0 0 18px;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.72rem;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: var(--rose-deep);
    }

    .welcome-name {
      margin: 0;
      font-size: clamp(4rem, 11vw, 7.6rem);
      line-height: 1;
      color: var(--burgundy);
    }

    .welcome-place {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 18px;
      margin: 22px auto 8px;
      max-width: 420px;
    }
    .place-rule {
      flex: 1;
      height: 1px;
      background: var(--rose);
      opacity: 0.5;
    }
    .place-name {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.2rem;
      color: var(--ink-soft);
      letter-spacing: 0.04em;
    }

    .welcome-year {
      margin: 0 0 36px;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.72rem;
      letter-spacing: 0.32em;
      color: var(--rose-deep);
      opacity: 0.85;
    }

    .open-cta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 32px;
      border: 1.5px solid var(--rose);
      border-radius: 999px;
      background: var(--cream-soft);
      color: var(--burgundy);
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.78rem;
      letter-spacing: 0.28em;
      box-shadow: 0 8px 22px rgba(107, 42, 59, 0.12);
      transition: background var(--duration), color var(--duration), transform var(--duration) var(--ease-out), gap var(--duration);
    }
    .welcome:hover .open-cta {
      background: var(--rose);
      color: var(--cream);
      transform: translateY(-2px);
      gap: 14px;
    }

    .welcome-instruction {
      margin: 24px 0 0;
      font-size: 0.94rem;
      color: var(--ink-faint);
    }

    @media (prefers-reduced-motion: reduce) {
      .emblem { animation: none; }
      .cover.flipping { transform: none; }
    }

    @media (max-width: 560px) {
      .library-tag { top: 18px; left: 18px; }
      .emblem { margin-bottom: 22px; }
      .welcome-place { gap: 12px; max-width: 320px; }
      .place-name { font-size: 1rem; }
    }
  `],
})
export class WelcomeComponent implements OnInit {
  readonly name = input.required<string>();
  readonly birthYear = input.required<number>();
  readonly hometown = input.required<string>();
  readonly opened = output<void>();

  readonly thisYear = new Date().getFullYear();
  readonly libraryNo = String(Math.floor(420 + Math.random() * 580)).padStart(4, '0');

  private readonly audioSvc = inject(OanhAudioService);
  private readonly flippingState = signal(false);
  private readonly dismissedState = signal(false);
  readonly flipping = computed(() => this.flippingState());
  readonly dismissed = computed(() => this.dismissedState());

  ngOnInit(): void {
    document.body.style.overflow = 'hidden';
  }

  openBook(): void {
    if (this.dismissedState()) return;
    this.flippingState.set(true);

    // Engage audio inside the click handler so the gesture qualifies for
    // browser autoplay policy. Don't await — let it run alongside the
    // dismiss animation.
    void this.audioSvc.start();

    setTimeout(() => this.dismissedState.set(true), 350);
    setTimeout(() => {
      document.body.style.overflow = '';
      this.opened.emit();
    }, 1050);
  }
}
