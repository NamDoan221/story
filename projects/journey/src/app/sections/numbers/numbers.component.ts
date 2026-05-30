import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy,
  input, viewChildren,
} from '@angular/core';
import { StatItem } from '../../journey.config';

/**
 * "By the numbers" — life through tabular figures.
 *
 * Renders the stats in a sparse asymmetric grid, each cell with an oversized
 * monospace numeric, a small uppercase label, and an optional sepia note in
 * handwritten script. When the section enters view, each number counts up
 * from 0 with eased velocity, giving the page a soft "page-flip into life"
 * feel.
 */
@Component({
  selector: 'app-numbers',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="numbers">
      <header class="numbers-head">
        <span class="head-folio">II</span>
        <h2 class="numbers-title">
          Cuộc đời <em>qua những con số</em>
        </h2>
        <p class="numbers-sub">— A life by the numbers —</p>
      </header>

      <dl class="stats-grid">
        @for (s of stats(); track $index) {
          <div class="stat">
            <dt class="stat-value">
              <span #counter
                    class="counter numeric"
                    [attr.data-target]="s.value">0</span>
              @if (s.suffix) { <span class="stat-suffix">{{ s.suffix }}</span> }
            </dt>
            <dd class="stat-label">
              <span class="lbl-vi">{{ s.label.vi }}</span>
              <span class="lbl-en">— {{ s.label.en }}</span>
              @if (s.note) {
                <span class="lbl-note handwritten">"{{ s.note }}"</span>
              }
            </dd>
          </div>
        }
      </dl>

      <!-- Closing horizontal rule with center ornament -->
      <div class="numbers-rule" aria-hidden="true">
        <span class="rule-line"></span>
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none"
             stroke="currentColor" stroke-width="1.4">
          <circle cx="12" cy="12" r="4" fill="currentColor"/>
          <circle cx="12" cy="12" r="9"/>
        </svg>
        <span class="rule-line"></span>
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .numbers {
      position: relative;
      padding: 100px 48px;
      background:
        linear-gradient(180deg, var(--paper) 0%, var(--paper-deep) 100%);
    }

    .numbers-head {
      max-width: 1180px;
      margin: 0 auto 64px;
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
    .numbers-title {
      margin: 0;
      font-size: clamp(2.2rem, 5vw, 3.6rem);
      line-height: 1.1;
      letter-spacing: -0.015em;
      color: var(--ink);
      max-width: 720px;
    }
    .numbers-title em {
      font-style: italic;
      color: var(--rust);
    }
    .numbers-sub {
      margin: 14px 0 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      color: var(--ink-faint);
    }

    /* Asymmetric responsive grid — feels intentional rather than tiled */
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(12, 1fr);
      gap: 36px 28px;
      max-width: 1180px;
      margin: 0 auto;
      padding: 0;
    }
    .stat {
      margin: 0;
      padding-bottom: 22px;
      border-bottom: 1px dashed rgba(122, 74, 44, 0.32);
      grid-column: span 4;
    }
    /* Stagger spans so the grid feels hand-laid like an atlas spread */
    .stat:nth-child(6n+1) { grid-column: span 5; }
    .stat:nth-child(6n+2) { grid-column: span 4; }
    .stat:nth-child(6n+3) { grid-column: span 3; }
    .stat:nth-child(6n+4) { grid-column: span 3; }
    .stat:nth-child(6n+5) { grid-column: span 5; }
    .stat:nth-child(6n+6) { grid-column: span 4; }

    .stat-value {
      display: flex;
      align-items: baseline;
      gap: 4px;
      margin: 0 0 8px;
      color: var(--ink);
    }
    .counter {
      font-size: clamp(3.4rem, 8vw, 6.4rem);
      font-weight: 500;
      line-height: 0.9;
      letter-spacing: -0.03em;
    }
    .stat-suffix {
      font-family: var(--font-display);
      font-style: italic;
      font-size: clamp(1.4rem, 2.5vw, 2.2rem);
      color: var(--rust);
      margin-left: 6px;
    }

    .stat-label {
      margin: 0;
      display: flex;
      flex-wrap: wrap;
      align-items: baseline;
      gap: 8px;
    }
    .lbl-vi {
      font-size: 0.94rem;
      color: var(--ink-soft);
      font-weight: 500;
      letter-spacing: -0.005em;
    }
    .lbl-en {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.86rem;
      color: var(--ink-faint);
    }
    .lbl-note {
      width: 100%;
      margin-top: 4px;
      font-size: 1.1rem;
      color: var(--gold-deep);
      font-style: italic;
    }

    .numbers-rule {
      display: flex;
      align-items: center;
      gap: 18px;
      max-width: 720px;
      margin: 80px auto 0;
      color: var(--rust);
      opacity: 0.7;
    }
    .numbers-rule .rule-line {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--rust), transparent);
    }

    @media (max-width: 760px) {
      .numbers { padding: 72px 24px; }
      .stats-grid { grid-template-columns: repeat(6, 1fr); gap: 32px 18px; }
      .stat, .stat:nth-child(6n+1), .stat:nth-child(6n+2),
      .stat:nth-child(6n+3), .stat:nth-child(6n+4),
      .stat:nth-child(6n+5), .stat:nth-child(6n+6) {
        grid-column: span 6;
      }
    }
  `],
})
export class NumbersComponent implements AfterViewInit, OnDestroy {
  readonly stats = input.required<StatItem[]>();

  private readonly counters = viewChildren<ElementRef<HTMLElement>>('counter');
  private io?: IntersectionObserver;

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    this.io = new IntersectionObserver(
      entries => {
        for (const entry of entries) {
          if (!entry.isIntersecting) continue;
          const el = entry.target as HTMLElement;
          this.animateCount(el, reduced);
          this.io?.unobserve(el);
        }
      },
      { threshold: 0.4 }
    );

    for (const ref of this.counters()) {
      this.io.observe(ref.nativeElement);
    }
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }

  /** Cubic-eased count-up from 0 → data-target over 1.4s. */
  private animateCount(el: HTMLElement, reduced: boolean): void {
    const target = Number(el.dataset['target'] ?? '0');
    if (!Number.isFinite(target)) return;
    if (reduced) { el.textContent = String(target); return; }

    const duration = 1400;
    const start = performance.now();
    const tick = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      el.textContent = String(Math.round(target * eased));
      if (p < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}
