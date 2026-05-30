import {
  AfterViewInit, ChangeDetectionStrategy, Component, OnDestroy, signal,
} from '@angular/core';
import { OANH } from '../../oanh.config';

interface Chapter {
  sectionId: string;
  roman: string;
  label: string;
}

const CHAPTERS: Chapter[] = [
  { sectionId: 'sec-hero',          roman: 'I',    label: 'Tựa đề' },
  { sectionId: 'sec-numbers',       roman: 'II',   label: 'Con số' },
  { sectionId: 'sec-eras',          roman: 'III',  label: 'Chương' },
  { sectionId: 'sec-album',         roman: 'IV',   label: 'Khoảnh khắc' },
  { sectionId: 'sec-constellation', roman: 'V',    label: 'Mạch nối' },
  { sectionId: 'sec-sphere',        roman: 'VI',   label: 'Vũ trụ' },
  { sectionId: 'sec-places',        roman: 'VII',  label: 'Địa danh' },
  { sectionId: 'sec-reflections',   roman: 'VIII', label: 'Đã học' },
  { sectionId: 'sec-signature',     roman: 'F',    label: 'Finis' },
];

/**
 * BookmarkRibbon — rose-tinted ribbon hanging from the top-right edge,
 * updates as the reader scrolls. Mirrors the journey site's pattern but
 * uses Kim Oanh's wedding-style palette (rose + burgundy + gold).
 */
@Component({
  selector: 'app-bookmark-ribbon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <aside class="ribbon" aria-label="Đang ở chương">
      <span class="ribbon-pin" aria-hidden="true"></span>

      <div class="ribbon-body">
        <span class="ribbon-stitch" aria-hidden="true"></span>

        <p class="ribbon-eyebrow">CHƯƠNG</p>

        <p class="ribbon-roman" [attr.data-len]="active().roman.length">
          {{ active().roman }}
        </p>

        <p class="ribbon-label italic-display">{{ active().label }}</p>

        <ol class="ribbon-dots" aria-hidden="true">
          @for (c of chapters; track c.sectionId) {
            <li [class.active]="c.sectionId === active().sectionId"></li>
          }
        </ol>

        <p class="ribbon-read" [title]="readTimeTitle">
          <span class="read-num italic-display">{{ readMinutes }}</span>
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

    .ribbon-pin {
      width: 32px;
      height: 6px;
      background: var(--burgundy);
      border-radius: 1px;
      box-shadow:
        0 2px 4px rgba(0, 0, 0, 0.3),
        inset 0 -2px 2px rgba(0, 0, 0, 0.25);
    }

    .ribbon-body {
      position: relative;
      width: 64px;
      padding: 14px 8px 28px;
      background: linear-gradient(180deg, var(--rose) 0%, var(--rose-deep) 100%);
      color: var(--cream);
      text-align: center;
      box-shadow: 0 4px 14px rgba(107, 42, 59, 0.32);
      clip-path: polygon(
        0 0,
        100% 0,
        100% calc(100% - 14px),
        50% 100%,
        0 calc(100% - 14px)
      );
    }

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
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.5rem;
      letter-spacing: 0.32em;
      color: var(--gold);
      opacity: 0.95;
    }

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
    .ribbon-roman[data-len="3"] { font-size: 1.9rem; }
    .ribbon-roman[data-len="4"] { font-size: 1.6rem; }

    .ribbon-label {
      margin: 0;
      font-size: 0.72rem;
      color: var(--cream);
      opacity: 0.85;
      line-height: 1.2;
    }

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
      background: rgba(255, 255, 255, 0.3);
      transition: background var(--duration), transform var(--duration);
    }
    .ribbon-dots li.active {
      background: var(--gold);
      transform: scale(1.5);
      box-shadow: 0 0 4px var(--gold);
    }

    .ribbon-read {
      margin: 12px 0 0;
      padding-top: 8px;
      border-top: 1px solid rgba(255, 255, 255, 0.22);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
      cursor: help;
    }
    .read-num {
      font-size: 1.05rem;
      color: var(--gold);
      line-height: 1;
    }
    .read-unit {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.5rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--cream);
      opacity: 0.75;
      line-height: 1.2;
      text-align: center;
    }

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
  readonly active = signal<Chapter>(CHAPTERS[0]);

  readonly readMinutes = this.estimateReadMinutes();
  readonly readTimeTitle = `Ước tính khoảng ${this.readMinutes} phút để đọc hết quyển sổ`;

  private io?: IntersectionObserver;
  private readonly ratios = new Map<string, number>();

  private estimateReadMinutes(): number {
    const parts: string[] = [
      OANH.intro,
      ...OANH.eras.flatMap(e => [
        e.title.vi, e.body.vi, e.annotation ?? '',
        ...(e.moments ?? []).map(m => m.text),
        ...(e.marginalia ?? []),
      ]),
      ...OANH.places.map(p => `${p.name} ${p.note}`),
      OANH.reflections.quote.vi,
      ...OANH.reflections.lessons.map(l => l.vi),
      OANH.signature.inscription,
    ];
    const words = parts.join(' ').trim().split(/\s+/).length;
    return Math.max(1, Math.ceil(words / 180));
  }

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;

    this.io = new IntersectionObserver(
      entries => {
        for (const e of entries) {
          this.ratios.set(e.target.id, e.isIntersecting ? e.intersectionRatio : 0);
        }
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
