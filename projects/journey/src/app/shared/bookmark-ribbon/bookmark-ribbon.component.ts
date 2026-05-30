import {
  AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, computed,
  inject, signal,
} from '@angular/core';
import { JOURNEY } from '../../journey.config';

interface Chapter {
  /** Section id — matches the `id` attribute on each <app-*> in the page. */
  sectionId: string;
  /** Roman numeral shown large on the ribbon. */
  roman: string;
  /** Short label shown small under the numeral. */
  label: string;
}

/** Atlas chapters in scroll order — used by both the ribbon UI and the
 *  IntersectionObserver to know which is currently in view. */
const CHAPTERS: Chapter[] = [
  { sectionId: 'sec-hero',        roman: 'I',   label: 'Tựa đề' },
  { sectionId: 'sec-numbers',     roman: 'II',  label: 'Con số' },
  { sectionId: 'sec-eras',        roman: 'III', label: 'Chương' },
  { sectionId: 'sec-album',       roman: 'IV',  label: 'Khoảnh khắc' },
  { sectionId: 'sec-places',      roman: 'V',   label: 'Địa danh' },
  { sectionId: 'sec-reflections', roman: 'VI',  label: 'Đã học' },
  { sectionId: 'sec-colophon',    roman: 'F',   label: 'Finis' },
];

/**
 * Bookmark Ribbon — fixed-position vertical ribbon hanging from the right
 * edge of the page. Shows the current chapter's roman numeral large with a
 * small label below; updates as the user scrolls.
 *
 * Uses IntersectionObserver on the section IDs registered by AppComponent.
 * Whichever section has the largest intersection ratio wins.
 *
 * Visual: rust ribbon with V-notch at bottom (clip-path), gold inset stitch,
 * pinned to the top edge with a small "fastener" — like a real book ribbon.
 */
@Component({
  selector: 'app-bookmark-ribbon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="ribbon" aria-label="Đang ở chương">
      <!-- Pin / fastener at the top -->
      <span class="ribbon-pin" aria-hidden="true"></span>

      <!-- Ribbon body — rust w/ inner gold stitch line -->
      <div class="ribbon-body">
        <span class="ribbon-stitch" aria-hidden="true"></span>

        <p class="ribbon-eyebrow">CHƯƠNG</p>

        <p class="ribbon-roman" [attr.data-len]="active().roman.length">
          {{ active().roman }}
        </p>

        <p class="ribbon-label">{{ active().label }}</p>

        <!-- Progress dots — one dot per chapter -->
        <ol class="ribbon-dots" aria-hidden="true">
          @for (c of chapters; track c.sectionId) {
            <li [class.active]="c.sectionId === active().sectionId"></li>
          }
        </ol>

        <!-- Reading time estimate — small tag at the foot of the ribbon -->
        <p class="ribbon-read" [title]="readTimeTitle">
          <span class="read-num numeric">{{ readMinutes }}</span>
          <span class="read-unit">phút<br>đọc</span>
        </p>
      </div>
    </aside>
  `,
  styles: [`
    :host {
      position: fixed;
      top: 0;
      right: 32px;
      z-index: var(--z-fixed);
      pointer-events: none;
    }

    .ribbon {
      position: relative;
      display: flex;
      flex-direction: column;
      align-items: center;
      animation: ribbon-rise 700ms var(--ease-out) both;
    }
    @keyframes ribbon-rise {
      from { opacity: 0; transform: translateY(-20px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    /* Pin / fastener at the top — looks like a small bookmark clasp */
    .ribbon-pin {
      width: 32px;
      height: 6px;
      background: var(--rust-deep);
      border-radius: 1px;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.3),
        inset 0 -2px 2px rgba(0, 0, 0, 0.25);
    }

    /* Ribbon body — gradient rust with V-notch at bottom */
    .ribbon-body {
      position: relative;
      width: 64px;
      padding: 14px 8px 28px;
      background: linear-gradient(180deg, var(--rust) 0%, var(--rust-deep) 100%);
      color: var(--paper-soft);
      text-align: center;
      box-shadow: 0 4px 14px rgba(33, 26, 15, 0.32);
      /* V-notch at the bottom */
      clip-path: polygon(
        0 0,
        100% 0,
        100% calc(100% - 14px),
        50% 100%,
        0 calc(100% - 14px)
      );
    }

    /* Inner gold stitch line — runs vertically up the centre */
    .ribbon-stitch {
      position: absolute;
      top: 6px;
      bottom: 22px;
      left: 50%;
      width: 1px;
      transform: translateX(-50%);
      background-image: linear-gradient(180deg, var(--gold) 60%, transparent 0%);
      background-size: 1px 4px;
      background-repeat: repeat-y;
      opacity: 0.55;
    }

    .ribbon-eyebrow {
      margin: 0;
      font-family: var(--font-mono);
      font-size: 0.5rem;
      letter-spacing: 0.32em;
      color: var(--gold);
      opacity: 0.9;
    }

    /* The current roman numeral — large, italic, dramatic */
    .ribbon-roman {
      margin: 4px 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 2.4rem;
      line-height: 1;
      color: var(--gold);
      letter-spacing: -0.02em;
      transition: opacity var(--duration), transform var(--duration) var(--ease-out);
    }
    /* Slightly smaller size when the numeral is longer (e.g. "III") */
    .ribbon-roman[data-len="3"] { font-size: 1.9rem; }
    .ribbon-roman[data-len="4"] { font-size: 1.6rem; }

    .ribbon-label {
      margin: 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.7rem;
      color: var(--paper-soft);
      opacity: 0.78;
      line-height: 1.2;
    }

    /* Progress dots — one per chapter, current one filled gold */
    .ribbon-dots {
      list-style: none;
      padding: 0;
      margin: 10px 0 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
    }
    .ribbon-dots li {
      width: 4px;
      height: 4px;
      border-radius: 50%;
      background: rgba(255, 245, 220, 0.25);
      transition: background var(--duration), transform var(--duration);
    }
    .ribbon-dots li.active {
      background: var(--gold);
      transform: scale(1.5);
      box-shadow: 0 0 4px var(--gold);
    }

    /* Reading time tag at the foot — tiny, set on top of a faint divider */
    .ribbon-read {
      margin: 12px 0 0;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 245, 220, 0.18);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      cursor: help;
    }
    .read-num {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.05rem;
      color: var(--gold);
      line-height: 1;
    }
    .read-unit {
      font-family: var(--font-mono);
      font-size: 0.5rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--paper-soft);
      opacity: 0.7;
      line-height: 1.2;
      text-align: center;
    }

    /* Hide on narrow widths — would crowd the page */
    @media (max-width: 720px) {
      :host { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .ribbon { animation: none; }
      .ribbon-roman { transition: none; }
    }
  `],
})
export class BookmarkRibbonComponent implements AfterViewInit, OnDestroy {
  readonly chapters = CHAPTERS;

  /** The chapter currently most-visible in the viewport. */
  readonly active = signal<Chapter>(CHAPTERS[0]);

  /** Estimated reading time, computed once from the journey content.
   *  Uses ~180 wpm Vietnamese reading pace. */
  readonly readMinutes = this.estimateReadMinutes();
  readonly readTimeTitle = `Ước tính khoảng ${this.readMinutes} phút để đọc hết quyển atlas`;

  private io?: IntersectionObserver;
  /** Per-section intersection ratio so we can pick the largest one. */
  private readonly ratios = new Map<string, number>();

  private estimateReadMinutes(): number {
    const parts: string[] = [
      JOURNEY.intro,
      ...JOURNEY.eras.flatMap(e => [
        e.title.vi, e.body.vi, e.annotation ?? '',
        ...(e.moments ?? []).map(m => m.text),
        ...(e.marginalia ?? []),
      ]),
      ...JOURNEY.places.map(p => `${p.name} ${p.note}`),
      JOURNEY.reflections.quote.vi,
      ...JOURNEY.reflections.lessons.map(l => l.vi),
      JOURNEY.colophon.inscription,
    ];
    const words = parts.join(' ').trim().split(/\s+/).length;
    // VN comfortable pace ≈ 180 words / min; round up so it never reads "0"
    return Math.max(1, Math.ceil(words / 180));
  }

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    // Track each chapter section. rootMargin biased so the "current" section
    // is the one whose top is around the viewport's upper third.
    this.io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          this.ratios.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        }
        // Pick the section with the largest current intersection
        let bestId = CHAPTERS[0].sectionId;
        let bestRatio = -1;
        for (const c of CHAPTERS) {
          const r = this.ratios.get(c.sectionId) ?? 0;
          if (r > bestRatio) { bestRatio = r; bestId = c.sectionId; }
        }
        if (bestRatio > 0) {
          const next = CHAPTERS.find(c => c.sectionId === bestId);
          if (next && next.sectionId !== this.active().sectionId) {
            this.active.set(next);
          }
        }
      },
      {
        threshold: [0, 0.15, 0.3, 0.5, 0.75, 1],
        rootMargin: '-20% 0px -40% 0px',
      }
    );

    // Defer observe until after the page has rendered the sections
    queueMicrotask(() => {
      for (const c of CHAPTERS) {
        const el = document.getElementById(c.sectionId);
        if (el) this.io?.observe(el);
      }
    });
  }

  ngOnDestroy(): void {
    this.io?.disconnect();
  }
}
