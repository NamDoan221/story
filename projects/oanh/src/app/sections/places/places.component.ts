import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PlaceEntry } from '../../oanh.config';

/**
 * Places — cities Kim Oanh has passed through, rendered as a wall of
 * passport-style stamps tinted in rose. Each stamp shows a small motif,
 * the place name, region tag, and year first visited.
 */
@Component({
  selector: 'app-places',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="places">
      <header class="places-head">
        <span class="head-folio">VII</span>
        <h2 class="places-title">
          Những nơi <em>đã đi qua</em>
        </h2>
        <p class="places-sub italic-display">— Marks on the map —</p>
      </header>

      <ul class="stamps-grid">
        @for (p of places(); track p.name; let i = $index) {
          <li class="stamp" [style.--rot]="rotateFor(i) + 'deg'">
            <div class="stamp-frame">
              <span class="corner corner-tl" aria-hidden="true"></span>
              <span class="corner corner-tr" aria-hidden="true"></span>
              <span class="corner corner-bl" aria-hidden="true"></span>
              <span class="corner corner-br" aria-hidden="true"></span>

              <p class="arc-top">VIETNAM JOURNEY</p>

              <span class="motif" aria-hidden="true">
                @switch (p.motif) {
                  @case ('mountain') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
                      <path d="M2 18 L10 6 L16 14 L22 4 L30 18 Z"/>
                      <circle cx="22" cy="4" r="0.8" fill="currentColor"/>
                    </svg>
                  }
                  @case ('wave') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
                      <path d="M2 8 Q8 2 14 8 T26 8"/>
                      <path d="M2 14 Q8 8 14 14 T26 14"/>
                    </svg>
                  }
                  @case ('lantern') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
                      <line x1="6" y1="2" x2="6" y2="18"/>
                      <line x1="16" y1="2" x2="16" y2="18"/>
                      <line x1="26" y1="2" x2="26" y2="18"/>
                      <circle cx="6"  cy="10" r="3" fill="currentColor" opacity="0.3"/>
                      <circle cx="16" cy="8"  r="3" fill="currentColor" opacity="0.5"/>
                      <circle cx="26" cy="11" r="3" fill="currentColor" opacity="0.4"/>
                    </svg>
                  }
                  @case ('temple') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
                      <path d="M4 18 L4 10 L16 4 L28 10 L28 18 Z"/>
                      <line x1="10" y1="18" x2="10" y2="10"/>
                      <line x1="16" y1="18" x2="16" y2="10"/>
                      <line x1="22" y1="18" x2="22" y2="10"/>
                    </svg>
                  }
                  @case ('rice') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linecap="round">
                      <path d="M3 18 L6 4 M6 18 L9 4 M9 18 L12 4 M14 18 L17 4 M17 18 L20 4 M20 18 L23 4 M25 18 L28 4"/>
                      <path d="M0 18 L32 18"/>
                    </svg>
                  }
                  @case ('forest') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
                      <path d="M6 18 L6 12 M4 12 L8 12 L6 4 L4 12 Z"/>
                      <path d="M16 18 L16 10 M13 10 L19 10 L16 2 L13 10 Z"/>
                      <path d="M26 18 L26 13 M24 13 L28 13 L26 6 L24 13 Z"/>
                    </svg>
                  }
                  @case ('city') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
                      <rect x="3"  y="10" width="5" height="8"/>
                      <rect x="10" y="6"  width="5" height="12"/>
                      <rect x="17" y="2"  width="5" height="16"/>
                      <rect x="24" y="8"  width="5" height="10"/>
                    </svg>
                  }
                  @case ('cafe') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
                      <path d="M7 6 L7 14 Q7 18 12 18 L18 18 Q23 18 23 14 L23 6 Z"/>
                      <path d="M23 8 L26 8 Q28 8 28 11 Q28 14 26 14 L23 14"/>
                      <path d="M11 1 Q12 4 11 5 M14 1 Q15 4 14 5 M17 1 Q18 4 17 5"/>
                    </svg>
                  }
                  @case ('flower') {
                    <svg viewBox="0 0 32 20" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round">
                      <ellipse cx="16" cy="6" rx="3" ry="4.5"/>
                      <ellipse cx="22" cy="11" rx="3" ry="4.5" transform="rotate(60 22 11)"/>
                      <ellipse cx="22" cy="16" rx="3" ry="4.5" transform="rotate(120 22 16)"/>
                      <ellipse cx="10" cy="16" rx="3" ry="4.5" transform="rotate(240 10 16)"/>
                      <ellipse cx="10" cy="11" rx="3" ry="4.5" transform="rotate(300 10 11)"/>
                      <circle cx="16" cy="11" r="1.5" fill="currentColor"/>
                    </svg>
                  }
                }
              </span>

              <p class="place-name">{{ p.name }}</p>
              <p class="place-region">{{ p.region }}</p>

              <p class="arc-bottom">
                <span class="year-line"></span>
                <span class="year numeric">{{ p.year }}</span>
                <span class="year-line"></span>
              </p>
            </div>

            <p class="place-note italic-display">— {{ p.note }}</p>
          </li>
        }
      </ul>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .places {
      padding: 100px 48px;
      background: linear-gradient(180deg, var(--cream) 0%, var(--cream) 50%, var(--cream-deep) 100%);
    }

    .places-head {
      max-width: 1180px;
      margin: 0 auto 72px;
    }
    .head-folio {
      display: inline-block;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.4rem;
      color: var(--rose-deep);
      letter-spacing: 0.18em;
      margin-bottom: 8px;
      padding: 2px 14px;
      border: 1px solid var(--rose);
      border-radius: 2px;
    }
    .places-title {
      margin: 0;
      font-size: clamp(2.2rem, 5vw, 3.6rem);
      line-height: 1.1;
      color: var(--burgundy);
    }
    .places-title em { font-style: italic; color: var(--rose-deep); }
    .places-sub { margin: 14px 0 0; font-size: 1.1rem; color: var(--ink-faint); }

    .stamps-grid {
      list-style: none;
      padding: 0;
      margin: 0 auto;
      max-width: 1180px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
      gap: 44px 28px;
      justify-items: center;
    }

    .stamp {
      max-width: 200px;
      transform: rotate(var(--rot, 0deg));
      transition: transform var(--duration) var(--ease-out), filter var(--duration);
      cursor: pointer;
    }
    .stamp:hover {
      transform: rotate(0deg) translateY(-4px) scale(1.04);
      z-index: 2;
      filter: drop-shadow(0 12px 24px rgba(184, 95, 119, 0.25));
    }

    .stamp-frame {
      position: relative;
      width: 170px;
      height: 170px;
      padding: 16px 14px 14px;
      border: 2px solid var(--rose);
      color: var(--rose-deep);
      background:
        radial-gradient(ellipse at 30% 25%, rgba(244, 201, 208, 0.35), transparent 65%),
        var(--cream-soft);
      box-shadow: inset 0 0 16px rgba(184, 95, 119, 0.08);
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: space-between;
      gap: 4px;
      margin: 0 auto;
      opacity: 0.95;
    }

    .corner {
      position: absolute;
      width: 10px; height: 10px;
      border-color: var(--rose);
      border-style: solid;
      border-width: 0;
    }
    .corner-tl { top: -3px; left: -3px; border-top-width: 2px; border-left-width: 2px; }
    .corner-tr { top: -3px; right: -3px; border-top-width: 2px; border-right-width: 2px; }
    .corner-bl { bottom: -3px; left: -3px; border-bottom-width: 2px; border-left-width: 2px; }
    .corner-br { bottom: -3px; right: -3px; border-bottom-width: 2px; border-right-width: 2px; }

    .arc-top, .arc-bottom {
      margin: 0;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.6rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--rose-deep);
      opacity: 0.85;
    }
    .arc-bottom {
      display: flex;
      align-items: center;
      gap: 6px;
      width: 100%;
      justify-content: center;
    }
    .year-line {
      flex: 1;
      max-width: 24px;
      height: 1px;
      background: currentColor;
      opacity: 0.5;
    }
    .year {
      font-size: 0.74rem;
      letter-spacing: 0.1em;
    }

    .motif {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 48px;
      height: 30px;
      color: var(--rose-deep);
      opacity: 0.85;
    }
    .motif svg { width: 100%; height: 100%; }

    .place-name {
      margin: 0;
      font-family: var(--font-display);
      font-size: 1.3rem;
      font-style: italic;
      color: var(--burgundy);
      letter-spacing: -0.01em;
      line-height: 1;
    }
    .place-region {
      margin: 0;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.62rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--rose-deep);
      opacity: 0.7;
    }

    .place-note {
      margin: 14px 6px 0;
      text-align: center;
      font-size: 0.92rem;
      color: var(--ink-soft);
      line-height: 1.4;
    }

    @media (max-width: 560px) {
      .places { padding: 72px 24px; }
      .stamps-grid { gap: 36px 16px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .stamp { transform: none; }
      .stamp:hover { transform: translateY(-2px); }
    }
  `],
})
export class PlacesComponent {
  readonly places = input.required<PlaceEntry[]>();

  rotateFor(i: number): number {
    const seq = [-6, 4, -3, 5, -4, 3, -5, 2, -2, 4, -3, 5];
    return seq[i % seq.length];
  }
}
