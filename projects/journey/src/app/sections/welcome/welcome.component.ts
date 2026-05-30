import {
  ChangeDetectionStrategy, Component, OnInit, computed, input, output, signal,
} from '@angular/core';

/**
 * Welcome — the atlas frontispiece overlay shown on first load. Click
 * anywhere to "open the atlas": the cover dissolves with a soft page-flip
 * (rotateY) animation and the main content fades through.
 *
 * Visual signature: a centered illustration of a closed book + compass,
 * the author's name in DM Serif Display, the volume year, and a "MỞ QUYỂN
 * ATLAS" CTA in mono. Right corner has a torn-edge texture detail.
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
      (click)="openAtlas()"
      [attr.aria-hidden]="dismissed()"
      [attr.tabindex]="dismissed() ? -1 : 0"
      aria-label="Mở quyển atlas"
    >
      <!-- Decorative torn-paper bottom strip -->
      <span class="torn-edge" aria-hidden="true"></span>

      <!-- Corner mark — like a library label -->
      <p class="library-tag">
        <span class="lib-no">LIBR. № </span>
        <span class="lib-num numeric">{{ libraryNo }}</span>
      </p>

      <div class="cover" [class.flipping]="flipping()">
        <!-- Book + compass illustration -->
        <div class="emblem" aria-hidden="true">
          <svg viewBox="0 0 200 200" xmlns="http://www.w3.org/2000/svg">
            <!-- Outer ring with cardinal letters -->
            <circle cx="100" cy="100" r="92" fill="none"
                    stroke="currentColor" stroke-width="1.5"
                    stroke-dasharray="1 4" opacity="0.4"/>
            <text x="100" y="14" text-anchor="middle"
                  font-family="'JetBrains Mono', monospace" font-size="11"
                  fill="currentColor" font-weight="500" letter-spacing="0.2em">N</text>
            <text x="100" y="194" text-anchor="middle"
                  font-family="'JetBrains Mono', monospace" font-size="11"
                  fill="currentColor" font-weight="500" letter-spacing="0.2em">S</text>
            <text x="12" y="105" text-anchor="middle"
                  font-family="'JetBrains Mono', monospace" font-size="11"
                  fill="currentColor" font-weight="500" letter-spacing="0.2em">W</text>
            <text x="188" y="105" text-anchor="middle"
                  font-family="'JetBrains Mono', monospace" font-size="11"
                  fill="currentColor" font-weight="500" letter-spacing="0.2em">E</text>

            <!-- Inner ring -->
            <circle cx="100" cy="100" r="74" fill="none"
                    stroke="currentColor" stroke-width="0.8" opacity="0.45"/>

            <!-- Closed book silhouette in the centre -->
            <g class="book" transform="translate(58 60)">
              <!-- Book cover -->
              <rect x="0" y="0" width="84" height="80" rx="3"
                    fill="currentColor" opacity="0.92"/>
              <!-- Inner page edges (book spine right side) -->
              <line x1="84" y1="6" x2="84" y2="74"
                    stroke="var(--paper-soft)" stroke-width="1" opacity="0.5"/>
              <!-- Decorative cover label box -->
              <rect x="14" y="20" width="56" height="40"
                    fill="none" stroke="var(--paper-soft)"
                    stroke-width="1.2" opacity="0.7"/>
              <!-- "A" monogram on cover -->
              <text x="42" y="48" text-anchor="middle"
                    font-family="'DM Serif Display', serif" font-style="italic"
                    font-size="24" fill="var(--paper-soft)" opacity="0.85">A</text>
              <!-- Bookmark ribbon hanging out the bottom -->
              <path d="M58 78 L58 92 L62 88 L66 92 L66 78 Z"
                    fill="var(--gold)" opacity="0.9"/>
            </g>

            <!-- Centre dot -->
            <circle cx="100" cy="100" r="3" fill="currentColor"/>
          </svg>
        </div>

        <p class="welcome-eyebrow">Vol. I · A personal atlas</p>

        <h1 class="welcome-title">
          <span class="word-1">Hành trình</span>
          <span class="word-2 italic">cá nhân</span>
        </h1>

        <p class="welcome-author">
          <span class="auth-rule" aria-hidden="true"></span>
          <span class="auth-name">{{ name() }}</span>
          <span class="auth-rule" aria-hidden="true"></span>
        </p>

        <p class="welcome-year numeric">EST · {{ birthYear() }} — {{ thisYear }}</p>

        <span class="open-cta">
          <span class="cta-text">MỞ QUYỂN ATLAS</span>
          <svg width="14" height="14" viewBox="0 0 24 24"
               fill="none" stroke="currentColor" stroke-width="1.6"
               stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
            <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
          </svg>
        </span>

        <p class="welcome-instruction italic">— Bấm vào để bắt đầu đọc —</p>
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
        radial-gradient(ellipse at 30% 25%, rgba(184, 144, 72, 0.18), transparent 60%),
        radial-gradient(ellipse at 70% 80%, rgba(122, 74, 44, 0.10), transparent 55%),
        var(--paper-deep);
      border: none;
      cursor: pointer;
      padding: 24px;
      font-family: inherit;
      text-align: center;
      color: var(--ink);
      transition: opacity 700ms var(--ease-out), transform 800ms var(--ease-out);
      overflow: hidden;
      perspective: 1600px;
    }
    .welcome.dismissed {
      opacity: 0;
      transform: translateY(-12%) scale(0.96);
      pointer-events: none;
    }

    /* Torn-paper edge along the bottom — small decorative scallop */
    .torn-edge {
      position: absolute;
      bottom: 0;
      left: 0; right: 0;
      height: 12px;
      background:
        radial-gradient(circle at 6px -1px, transparent 7px, var(--paper-deep) 7px),
        radial-gradient(circle at 18px 12px, transparent 7px, var(--paper) 7px);
      background-size: 24px 12px, 24px 12px;
      background-position: 0 0, 12px 0;
      background-repeat: repeat-x;
      pointer-events: none;
      opacity: 0.4;
    }

    /* Library catalog tag, upper-left */
    .library-tag {
      position: absolute;
      top: 28px;
      left: 32px;
      margin: 0;
      padding: 6px 14px;
      border: 1px solid var(--rust);
      border-radius: 2px;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.2em;
      color: var(--rust);
      text-transform: uppercase;
      background: var(--paper-soft);
    }
    .lib-no { opacity: 0.7; }
    .lib-num { color: var(--rust-deep); }

    /* Cover content — flips on dismiss */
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

    /* Emblem — book + compass illustration */
    .emblem {
      width: clamp(160px, 28vw, 220px);
      height: clamp(160px, 28vw, 220px);
      margin: 0 auto 32px;
      color: var(--rust);
      animation: emblem-breathe 6s ease-in-out infinite;
    }
    .emblem svg { width: 100%; height: 100%; }
    @keyframes emblem-breathe {
      0%, 100% { transform: rotate(0deg) scale(1); }
      50%      { transform: rotate(3deg) scale(1.02); }
    }

    .welcome-eyebrow {
      margin: 0 0 18px;
      font-family: var(--font-mono);
      font-size: 0.72rem;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: var(--rust);
    }

    .welcome-title {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(2.8rem, 7vw, 4.6rem);
      line-height: 0.96;
      letter-spacing: -0.025em;
      color: var(--ink);
      display: flex;
      flex-direction: column;
      gap: 4px;
    }
    .word-1 { display: block; }
    .word-2 {
      display: block;
      font-style: italic;
      color: var(--rust);
      margin-left: clamp(24px, 6vw, 48px);
    }

    /* Author name surrounded by hairline rules */
    .welcome-author {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 18px;
      margin: 28px auto 8px;
      max-width: 420px;
    }
    .auth-rule {
      flex: 1;
      height: 1px;
      background: var(--rust);
      opacity: 0.5;
    }
    .auth-name {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.4rem;
      color: var(--ink);
      letter-spacing: -0.005em;
    }

    .welcome-year {
      margin: 0 0 36px;
      font-size: 0.72rem;
      letter-spacing: 0.32em;
      color: var(--rust);
      opacity: 0.85;
    }

    /* CTA pill */
    .open-cta {
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 32px;
      border: 1.5px solid var(--rust);
      border-radius: 999px;
      background: var(--paper-soft);
      color: var(--rust-deep);
      font-family: var(--font-mono);
      font-size: 0.78rem;
      letter-spacing: 0.28em;
      box-shadow: 0 6px 18px rgba(122, 74, 44, 0.12);
      transition: background var(--duration), color var(--duration), transform var(--duration) var(--ease-out), gap var(--duration);
    }
    .welcome:hover .open-cta {
      background: var(--rust);
      color: var(--paper-soft);
      transform: translateY(-2px);
      gap: 14px;
    }

    .welcome-instruction {
      margin: 24px 0 0;
      font-family: var(--font-display);
      font-style: italic;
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
      .welcome-author { gap: 12px; max-width: 320px; }
      .auth-name { font-size: 1.15rem; }
    }
  `],
})
export class WelcomeComponent implements OnInit {
  readonly name = input.required<string>();
  readonly birthYear = input.required<number>();
  readonly opened = output<void>();

  readonly thisYear = new Date().getFullYear();
  /** Random-stable library catalog number — pure decoration */
  readonly libraryNo = String(Math.floor(420 + Math.random() * 580)).padStart(4, '0');

  private readonly flippingState = signal(false);
  private readonly dismissedState = signal(false);
  readonly flipping = computed(() => this.flippingState());
  readonly dismissed = computed(() => this.dismissedState());

  ngOnInit(): void {
    // Lock body scroll until the atlas is opened
    document.body.style.overflow = 'hidden';
  }

  openAtlas(): void {
    if (this.dismissedState()) return;
    // Start the page-flip first
    this.flippingState.set(true);
    // Then fade out the whole overlay just after — feels like turning a leaf
    setTimeout(() => {
      this.dismissedState.set(true);
    }, 350);
    // Finally unlock scroll + emit when both animations have run
    setTimeout(() => {
      document.body.style.overflow = '';
      this.opened.emit();
    }, 1050);
  }
}
