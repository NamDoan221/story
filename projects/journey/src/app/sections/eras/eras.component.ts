import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy,
  input, viewChildren,
} from '@angular/core';
import { Era } from '../../journey.config';

/**
 * Eras — the spine of the journey. Each era is a "chapter" with:
 *   • Left rail: roman numeral chapter mark + year range
 *   • Centre: title (VI bold + EN italic underneath), body paragraph,
 *     optional list of key moments
 *   • A handwritten annotation that sits diagonally over the card
 *
 * The whole list is connected by a dotted vertical "trail" — like a path
 * drawn on a map between waypoints.
 */
@Component({
  selector: 'app-eras',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="eras">
      <header class="eras-head">
        <span class="head-folio">III</span>
        <h2 class="eras-title">
          Những <em>chương</em> đã đi qua
        </h2>
        <p class="eras-sub">— Chapters of the journey —</p>
      </header>

      <ol class="eras-list">
        <!-- Vertical trail line connecting all eras -->
        <span class="eras-trail" aria-hidden="true"></span>

        @for (era of eras(); track era.range; let i = $index) {
          <li class="era" [class.era-right]="i % 2 === 1">
            <!-- Trail waypoint dot -->
            <span class="era-pin" aria-hidden="true">
              <span class="pin-ring"></span>
              <span class="pin-dot"></span>
            </span>

            <article class="era-card">
              <!-- Chapter + year range with "time-travel" count-up reveal -->
              <header class="era-rail">
                <span class="era-chapter">CHAPTER {{ era.chapter }}</span>
                <span #yearRail
                      class="era-range numeric"
                      [attr.data-target]="era.range">{{ initialRangeDisplay(era.range) }}</span>
              </header>

              <!-- Main content -->
              <div class="era-body">
                <h3 class="era-title">
                  {{ era.title.vi }}
                  <em class="era-title-en">— {{ era.title.en }}</em>
                </h3>

                <p class="era-text">{{ era.body.vi }}</p>
                <p class="era-text-en">{{ era.body.en }}</p>

                @if (era.moments?.length) {
                  <ul class="era-moments">
                    @for (m of era.moments; track m.year) {
                      <li>
                        <span class="moment-year numeric">{{ m.year }}</span>
                        <span class="moment-text">{{ m.text }}</span>
                      </li>
                    }
                  </ul>
                }
              </div>

              <!-- Diagonal handwritten annotation -->
              @if (era.annotation) {
                <span class="era-annotation handwritten" aria-hidden="true">
                  "{{ era.annotation }}"
                </span>
              }

              <!-- Marginalia — handwritten side-notes floating in the outer margin -->
              @if (era.marginalia?.length) {
                <ul class="era-marginalia" aria-hidden="true">
                  @for (note of era.marginalia; track $index) {
                    <li class="marg-note handwritten">— {{ note }}</li>
                  }
                </ul>
              }
            </article>
          </li>
        }
      </ol>

      <!-- End mark — a small "thus far" colophon -->
      <p class="eras-colophon">
        <span class="colophon-rule" aria-hidden="true"></span>
        <span class="colophon-text handwritten">đã đi đến đây</span>
        <span class="colophon-rule" aria-hidden="true"></span>
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .eras {
      position: relative;
      padding: 100px 48px;
      background: var(--paper);
    }

    .eras-head {
      max-width: 1180px;
      margin: 0 auto 72px;
    }
    .head-folio {
      display: inline-block;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.4rem;
      color: var(--rust);
      letter-spacing: 0.18em;
      margin-bottom: 8px;
      padding: 2px 14px;
      border: 1px solid var(--rust);
      border-radius: 2px;
    }
    .eras-title {
      margin: 0;
      font-size: clamp(2.2rem, 5vw, 3.6rem);
      line-height: 1.1;
      letter-spacing: -0.015em;
      color: var(--ink);
      max-width: 720px;
    }
    .eras-title em {
      font-style: italic;
      color: var(--rust);
    }
    .eras-sub {
      margin: 14px 0 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      color: var(--ink-faint);
    }

    .eras-list {
      list-style: none;
      padding: 0;
      margin: 0;
      max-width: 1080px;
      margin-left: auto;
      margin-right: auto;
      position: relative;
    }

    /* Dashed vertical trail — runs down the centre */
    .eras-trail {
      position: absolute;
      left: 50%;
      top: 30px;
      bottom: 30px;
      width: 2px;
      transform: translateX(-50%);
      background-image: linear-gradient(
        180deg,
        var(--rust) 50%,
        transparent 0%
      );
      background-size: 2px 10px;
      background-repeat: repeat-y;
      opacity: 0.4;
    }

    .era {
      position: relative;
      display: grid;
      grid-template-columns: 1fr 80px 1fr;
      gap: 0;
      align-items: start;
      margin-bottom: 80px;
    }
    .era:last-child { margin-bottom: 0; }

    /* Waypoint pin sitting on the trail */
    .era-pin {
      grid-column: 2;
      justify-self: center;
      margin-top: 18px;
      position: relative;
      width: 18px;
      height: 18px;
    }
    .pin-ring {
      position: absolute;
      inset: 0;
      border-radius: 50%;
      border: 2px solid var(--rust);
      background: var(--paper);
    }
    .pin-dot {
      position: absolute;
      inset: 5px;
      border-radius: 50%;
      background: var(--gold);
      transition: transform var(--duration) var(--ease-out);
    }
    .era:hover .pin-dot { transform: scale(1.4); }

    /* Era card — paper card with subtle shadow */
    .era-card {
      grid-column: 1;
      grid-row: 1;
      position: relative;
      padding: 28px 32px;
      background: var(--paper-soft);
      border: 1px solid var(--paper-edge);
      border-radius: var(--radius);
      box-shadow: var(--shadow-sm);
      transition: transform var(--duration) var(--ease-out), box-shadow var(--duration) var(--ease-out);
    }
    .era-card::after {
      content: '';
      position: absolute;
      top: 22px;
      right: -10px;
      width: 18px; height: 18px;
      background: var(--paper-soft);
      border-right: 1px solid var(--paper-edge);
      border-top: 1px solid var(--paper-edge);
      transform: rotate(45deg);
    }
    .era:hover .era-card {
      transform: translateY(-3px);
      box-shadow: var(--shadow);
    }
    .era-right .era-card {
      grid-column: 3;
      grid-row: 1;
    }
    .era-right .era-card::after {
      right: auto; left: -10px;
      border-right: none; border-top: none;
      border-left: 1px solid var(--paper-edge);
      border-bottom: 1px solid var(--paper-edge);
    }

    /* Era header — chapter + year range */
    .era-rail {
      display: flex;
      align-items: baseline;
      justify-content: space-between;
      gap: 16px;
      margin-bottom: 18px;
      padding-bottom: 14px;
      border-bottom: 1px solid var(--paper-edge);
    }
    .era-chapter {
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.22em;
      color: var(--rust);
      text-transform: uppercase;
    }
    .era-range {
      font-size: 1.05rem;
      color: var(--ink);
      font-weight: 500;
      letter-spacing: -0.01em;
    }

    .era-title {
      margin: 0 0 12px;
      font-family: var(--font-display);
      font-size: clamp(1.6rem, 3vw, 2.4rem);
      font-weight: 400;
      line-height: 1.1;
      color: var(--ink);
    }
    .era-title-en {
      font-style: italic;
      font-size: 0.65em;
      color: var(--ink-faint);
      font-weight: 400;
      letter-spacing: 0;
    }

    .era-text {
      margin: 0 0 10px;
      font-size: 1rem;
      line-height: 1.7;
      color: var(--ink-soft);
    }
    .era-text-en {
      margin: 0 0 18px;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.94rem;
      line-height: 1.6;
      color: var(--ink-faint);
      opacity: 0.85;
    }

    .era-moments {
      list-style: none;
      padding: 14px 16px;
      margin: 0;
      background: var(--paper);
      border-radius: var(--radius-sm);
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    .era-moments li {
      display: grid;
      grid-template-columns: 64px 1fr;
      gap: 14px;
      align-items: baseline;
    }
    .moment-year {
      font-size: 0.86rem;
      color: var(--gold-deep);
      font-weight: 500;
    }
    .moment-text {
      font-size: 0.92rem;
      color: var(--ink-soft);
    }

    /* Handwritten marginalia — short notes floating in the OUTER margin of the
       opened atlas spread (right for left-side cards, left for right-side). */
    .era-marginalia {
      position: absolute;
      top: 32px;
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      flex-direction: column;
      gap: 8px;
      max-width: 160px;
      pointer-events: none;
    }
    .era-card .era-marginalia {
      /* Left-aligned cards → marginalia hangs off to the RIGHT */
      left: calc(100% + 28px);
      transform: rotate(-3deg);
    }
    .era-right .era-card .era-marginalia {
      /* Right-aligned cards → marginalia hangs off to the LEFT */
      left: auto;
      right: calc(100% + 28px);
      transform: rotate(2deg);
      align-items: flex-end;
      text-align: right;
    }
    .marg-note {
      margin: 0;
      font-size: 1.05rem;
      color: var(--gold-deep);
      line-height: 1.3;
      letter-spacing: 0.01em;
      opacity: 0.85;
    }
    /* Slight stagger per note so they don't look mechanical */
    .marg-note:nth-child(2) { transform: rotate(2deg) translateX(8px); }
    .marg-note:nth-child(3) { transform: rotate(-1deg) translateX(-4px); }
    .era-right .marg-note:nth-child(2) { transform: rotate(-2deg) translateX(-8px); }
    .era-right .marg-note:nth-child(3) { transform: rotate(1deg) translateX(4px); }

    /* Hide marginalia on narrow viewports — no room beside cards */
    @media (max-width: 1100px) {
      .era-marginalia { display: none; }
    }

    /* Diagonal handwritten annotation, top-right of card */
    .era-annotation {
      position: absolute;
      top: -14px;
      right: 18px;
      font-size: 1.4rem;
      color: var(--gold-deep);
      transform: rotate(-6deg);
      pointer-events: none;
      background: var(--paper-soft);
      padding: 2px 10px;
      border-radius: 2px;
    }
    .era-right .era-annotation {
      right: auto;
      left: 18px;
      transform: rotate(4deg);
    }

    /* Colophon at the end */
    .eras-colophon {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 18px;
      margin: 100px auto 0;
      max-width: 460px;
      color: var(--rust);
    }
    .colophon-rule {
      flex: 1;
      height: 1px;
      background: var(--rust);
      opacity: 0.4;
    }
    .colophon-text {
      font-size: 1.6rem;
      color: var(--gold-deep);
      transform: rotate(-2deg);
    }

    @media (max-width: 880px) {
      .eras { padding: 72px 24px; }
      .era {
        grid-template-columns: 36px 1fr;
        gap: 14px;
        margin-bottom: 56px;
      }
      .eras-trail { left: 18px; transform: none; }
      .era-pin { grid-column: 1; margin-top: 22px; }
      .era-card, .era-right .era-card {
        grid-column: 2;
        grid-row: 1;
      }
      .era-card::after, .era-right .era-card::after {
        top: 22px;
        left: -10px;
        right: auto;
        border-right: none;
        border-top: none;
        border-left: 1px solid var(--paper-edge);
        border-bottom: 1px solid var(--paper-edge);
      }
      .era-rail { flex-direction: column; align-items: flex-start; gap: 4px; }
    }
  `],
})
export class ErasComponent implements AfterViewInit, OnDestroy {
  readonly eras = input.required<Era[]>();

  private readonly yearRails = viewChildren<ElementRef<HTMLElement>>('yearRail');
  private io?: IntersectionObserver;

  /** Initial render text for the year range — starts at "—— — ——" so the
   *  count-up reveal has somewhere to come from. */
  initialRangeDisplay(range: string): string {
    const reduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    return reduced ? range : range.replace(/[0-9]/g, '—');
  }

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          if (!e.isIntersecting) continue;
          this.animateRange(e.target as HTMLElement, reduced);
          this.io?.unobserve(e.target);
        }
      },
      { threshold: 0.4 }
    );
    for (const ref of this.yearRails()) {
      this.io.observe(ref.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }

  /** Reveals the actual year range by counting both numbers up to target —
   *  feels like a clock catching up. ~1s, eased. */
  private animateRange(el: HTMLElement, reduced: boolean): void {
    const target = el.dataset['target'] ?? el.textContent ?? '';
    if (reduced) { el.textContent = target; return; }

    // Parse "YYYY — YYYY" or "YYYY — current". Pull every 4-digit run.
    const matches = [...target.matchAll(/\d{4}/g)].map(m => Number(m[0]));
    if (matches.length === 0) { el.textContent = target; return; }

    const startOffset = 5;  // count begins 5 years before each number
    const duration = 900;
    const startTime = performance.now();

    const startValues = matches.map(v => Math.max(0, v - startOffset));

    const tick = (now: number) => {
      const p = Math.min((now - startTime) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      let i = 0;
      const rendered = target.replace(/\d{4}/g, () => {
        const sv = startValues[i];
        const tv = matches[i];
        i++;
        return String(Math.round(sv + (tv - sv) * eased));
      });
      el.textContent = rendered;
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
