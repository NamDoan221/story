import { ChangeDetectionStrategy, Component } from '@angular/core';

/**
 * Petal fall — gentle decorative petals drifting down across the viewport.
 * 12 CSS-only animated petals, varied positions/delays/durations, behind
 * all content. Inert (`pointer-events: none`), behind app-root (z-index 0).
 *
 * Reused from the wedding pattern. Auto-hidden under prefers-reduced-motion.
 */
@Component({
  selector: 'app-petal-fall',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="petals" aria-hidden="true">
      @for (i of count; track $index) {
        <span class="petal"
              [style.left.%]="positions[$index]"
              [style.animation-delay.s]="delays[$index]"
              [style.animation-duration.s]="durations[$index]">
          <svg viewBox="0 0 20 20" width="14" height="14">
            <path d="M10 1 C13 5 13 10 10 16 C7 10 7 5 10 1 Z" fill="currentColor"/>
          </svg>
        </span>
      }
    </div>
  `,
  styles: [`
    :host {
      position: fixed;
      inset: 0;
      pointer-events: none;
      z-index: 0;
      overflow: hidden;
    }

    .petals { position: absolute; inset: 0; }

    .petal {
      position: absolute;
      top: -24px;
      color: var(--rose);
      opacity: 0.55;
      animation-name: drift;
      animation-iteration-count: infinite;
      animation-timing-function: linear;
      will-change: transform, opacity;
    }

    @keyframes drift {
      0% {
        transform: translateY(-30px) translateX(0) rotate(0deg);
        opacity: 0;
      }
      8%  { opacity: 0.55; }
      88% { opacity: 0.55; }
      100% {
        transform: translateY(105vh) translateX(40px) rotate(360deg);
        opacity: 0;
      }
    }

    /* Color + size variety via nth-child — no per-element JS needed */
    .petal:nth-child(3n)   { color: var(--blush); width: 14px; }
    .petal:nth-child(3n+1) { color: var(--rose);  width: 11px; }
    .petal:nth-child(3n+2) { color: var(--gold);  width: 9px;  opacity: 0.35; }

    @media (prefers-reduced-motion: reduce) {
      .petal { display: none; }
    }
  `],
})
export class PetalFallComponent {
  readonly count = Array.from({ length: 12 });
  /** Stable, deterministic positions/delays so SSR + CSR match. */
  readonly positions = [4, 12, 22, 33, 44, 53, 61, 70, 79, 86, 93, 96];
  readonly delays    = [0, 3.2, 6.5, 1.8, 4.4, 7.9, 2.6, 5.1, 8.3, 0.6, 3.8, 6.2];
  readonly durations = [22, 28, 24, 30, 26, 33, 21, 29, 25, 27, 31, 23];
}
