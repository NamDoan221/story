import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';

/**
 * Decorative "passport stamp" mark — a rotated red square with bilingual
 * text and corner ticks, evoking entry visas / wax seals on travel documents.
 *
 * Editorial signature for Indochine Quarterly direction. Use sparingly:
 *   - One per hero (top-right of dest detail / article hero)
 *   - Not on every card — saturates the motif
 *
 * Usage:
 *   <app-stamp-seal label="Hội An" sublabel="HOI AN" code="VN-CTC" />
 */
@Component({
  selector: 'app-stamp-seal',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="stamp" [class.stamp-light]="tone() === 'light'" [class.stamp-compact]="size() === 'compact'">
      <span class="stamp-corner stamp-corner-tl" aria-hidden="true"></span>
      <span class="stamp-corner stamp-corner-tr" aria-hidden="true"></span>
      <span class="stamp-corner stamp-corner-bl" aria-hidden="true"></span>
      <span class="stamp-corner stamp-corner-br" aria-hidden="true"></span>

      @if (size() !== 'compact') {
        <span class="stamp-arc-top" aria-hidden="true">{{ arcText() }}</span>
      }
      <span class="stamp-label">{{ label() }}</span>
      @if (sublabel() && size() !== 'compact') {
        <span class="stamp-sublabel">{{ sublabel() }}</span>
      }
      @if (code() && size() !== 'compact') {
        <span class="stamp-code">{{ code() }}</span>
      }
      @if (size() === 'compact') {
        <span class="stamp-code-compact">{{ code() || year() }}</span>
      }
      @if (size() !== 'compact') {
        <span class="stamp-arc-bottom" aria-hidden="true">{{ year() }}</span>
      }
    </div>
  `,
  styles: [`
    :host {
      display: inline-block;
      pointer-events: none;
      user-select: none;
    }

    .stamp {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 2px;
      width: 130px;
      height: 130px;
      padding: 18px 12px;
      border: 2px solid var(--color-stamp);
      color: var(--color-stamp);
      background: transparent;
      transform: rotate(-6deg);
      font-family: var(--font-mono);
      letter-spacing: 0.06em;
      text-align: center;
      /* Slightly weathered look — subtle inset shadow + grain */
      box-shadow: inset 0 0 18px rgba(160, 48, 30, 0.08);
      opacity: 0.88;
    }

    .stamp-light {
      color: rgba(255, 255, 255, 0.85);
      border-color: rgba(255, 255, 255, 0.7);
      box-shadow: inset 0 0 22px rgba(255, 255, 255, 0.08);
    }

    /* Compact variant — small chip-style stamp for card corners */
    .stamp-compact {
      width: 56px;
      height: 56px;
      padding: 6px 4px;
      border-width: 1.5px;
      gap: 1px;
      transform: rotate(-8deg);
      box-shadow: inset 0 0 8px rgba(160, 48, 30, 0.1);
      opacity: 0.92;
    }
    .stamp-compact .stamp-corner { width: 6px; height: 6px; }
    .stamp-compact .stamp-corner-tl,
    .stamp-compact .stamp-corner-tr,
    .stamp-compact .stamp-corner-bl,
    .stamp-compact .stamp-corner-br {
      border-width: 0;
    }
    .stamp-compact .stamp-corner-tl { border-top-width: 1.5px; border-left-width: 1.5px; }
    .stamp-compact .stamp-corner-tr { border-top-width: 1.5px; border-right-width: 1.5px; }
    .stamp-compact .stamp-corner-bl { border-bottom-width: 1.5px; border-left-width: 1.5px; }
    .stamp-compact .stamp-corner-br { border-bottom-width: 1.5px; border-right-width: 1.5px; }
    .stamp-compact .stamp-label {
      font-size: 0.7rem;
      line-height: 1;
      font-style: italic;
      font-weight: 700;
      letter-spacing: -0.02em;
    }
    .stamp-code-compact {
      font-family: var(--font-mono);
      font-size: 0.46rem;
      letter-spacing: 0.14em;
      opacity: 0.75;
      text-transform: uppercase;
      margin-top: 1px;
    }

    /* Four corner ticks suggesting an interrupted frame */
    .stamp-corner {
      position: absolute;
      width: 12px;
      height: 12px;
      border-color: inherit;
      border-style: solid;
      border-width: 0;
    }
    .stamp-corner-tl { top: -2px; left: -2px; border-top-width: 2px; border-left-width: 2px; }
    .stamp-corner-tr { top: -2px; right: -2px; border-top-width: 2px; border-right-width: 2px; }
    .stamp-corner-bl { bottom: -2px; left: -2px; border-bottom-width: 2px; border-left-width: 2px; }
    .stamp-corner-br { bottom: -2px; right: -2px; border-bottom-width: 2px; border-right-width: 2px; }

    .stamp-arc-top,
    .stamp-arc-bottom {
      font-size: 0.6rem;
      letter-spacing: 0.2em;
      opacity: 0.85;
      text-transform: uppercase;
    }

    .stamp-label {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      font-weight: 700;
      letter-spacing: -0.02em;
      line-height: 1.05;
    }

    .stamp-sublabel {
      font-size: 0.62rem;
      letter-spacing: 0.22em;
      opacity: 0.75;
      text-transform: uppercase;
    }

    .stamp-code {
      margin-top: 4px;
      font-size: 0.58rem;
      padding: 1px 6px;
      border: 1px solid currentColor;
      border-radius: 1px;
      opacity: 0.75;
      letter-spacing: 0.16em;
    }

    /* Gentle pulse so the stamp feels physically printed, not pixel-perfect */
    @media (prefers-reduced-motion: no-preference) {
      .stamp {
        animation: stamp-settle 800ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
      }
      @keyframes stamp-settle {
        0%   { transform: rotate(-22deg) scale(0.6); opacity: 0; }
        60%  { transform: rotate(-3deg) scale(1.06); opacity: 0.9; }
        100% { transform: rotate(-6deg) scale(1); opacity: 0.88; }
      }
      .stamp-compact {
        animation: stamp-settle-compact 700ms cubic-bezier(0.34, 1.56, 0.64, 1) both;
      }
      @keyframes stamp-settle-compact {
        0%   { transform: rotate(-22deg) scale(0.5); opacity: 0; }
        60%  { transform: rotate(-5deg) scale(1.08); opacity: 0.95; }
        100% { transform: rotate(-8deg) scale(1); opacity: 0.92; }
      }
    }
  `],
})
export class StampSealComponent {
  /** Primary text (e.g. destination name). */
  readonly label = input.required<string>();
  /** Secondary line, usually English / romanized. */
  readonly sublabel = input<string>('');
  /** Optional country/region code badge at bottom (e.g. "VN-CTC"). */
  readonly code = input<string>('');
  /** Arc text at top of stamp. Defaults to a generic entry stamp. */
  readonly arcText = input<string>('VIETNAM ENTRY');
  /** Year shown at bottom arc. Defaults to current year. */
  readonly year = input<string | number>(new Date().getFullYear());
  /** "light" on dark backgrounds (hero), default red ink on light. */
  readonly tone = input<'default' | 'light'>('default');
  /** Size variant — 'default' (130px hero) or 'compact' (56px card corner) */
  readonly size = input<'default' | 'compact'>('default');
}
