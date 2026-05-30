import { ChangeDetectionStrategy, Component, computed, signal } from '@angular/core';

interface PhotoSlot {
  num: number;
  rotate: number;        // tilt for polaroid feel
  caption: { vi: string; en: string };
}

/**
 * Polaroid-style gallery — 9 placeholder slots arranged in a masonry-ish grid.
 * Each slot is named `assets/photos/01.jpg` through `assets/photos/09.jpg`.
 * Drop your wedding photos into that folder using those filenames; the
 * placeholders disappear automatically once the image loads (onerror keeps
 * the placeholder visible).
 *
 * Hover a polaroid → it lifts and straightens slightly.
 */
@Component({
  selector: 'app-gallery',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="gallery">
      <header class="gallery-head">
        <p class="eyebrow">Khoảnh khắc</p>
        <h2 class="gallery-title script-display">Our Album</h2>
        <p class="gallery-sub italic-display">— Những bức ảnh ghi lại hành trình của chúng tôi —</p>
      </header>

      <ul class="gallery-grid">
        @for (s of slots; track s.num) {
          <li class="polaroid"
              [style.--rot]="s.rotate + 'deg'"
              [class.failed]="failedNums().has(s.num)">
            <figure>
              <div class="polaroid-frame">
                <!-- Placeholder visible until the real image loads -->
                <div class="placeholder" aria-hidden="true">
                  <span class="ph-num">{{ pad(s.num) }}</span>
                  <span class="ph-icon">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="5" width="18" height="14" rx="2"/>
                      <circle cx="9" cy="11" r="1.5"/>
                      <path d="m21 17-5-5-4 4-2-2-7 7"/>
                    </svg>
                  </span>
                  <span class="ph-hint italic-display">photo {{ pad(s.num) }}</span>
                </div>
                <img
                  [src]="'assets/photos/' + pad(s.num) + '.jpg'"
                  [alt]="(s.caption.vi)"
                  loading="lazy"
                  (error)="onLoadError(s.num)"
                  (load)="onLoaded(s.num)"
                />
              </div>
              <figcaption class="caption">
                <span class="cap-vi">{{ s.caption.vi }}</span>
                <span class="cap-en italic-display">{{ s.caption.en }}</span>
              </figcaption>
            </figure>
          </li>
        }
      </ul>

      <p class="gallery-hint italic-display">
        — Đặt ảnh vào <code>assets/photos/01.jpg → 09.jpg</code> để thay placeholder —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .gallery {
      padding: 96px 24px;
      background: linear-gradient(180deg, var(--cream) 0%, var(--cream-deep) 100%);
    }

    .gallery-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 56px;
    }
    .gallery-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 14px 0;
    }
    .gallery-sub {
      color: var(--ink-soft);
      margin: 0;
    }

    .gallery-grid {
      list-style: none;
      padding: 0;
      margin: 0 auto;
      max-width: 1080px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 32px 28px;
    }

    /* Each polaroid — small random rotation gives a scrapbook feel */
    .polaroid {
      transform: rotate(var(--rot, 0deg));
      transition: transform var(--duration) var(--ease-out), filter var(--duration);
    }
    .polaroid:hover {
      transform: rotate(0deg) translateY(-6px);
      filter: drop-shadow(0 12px 24px rgba(107, 42, 59, 0.18));
      z-index: 1;
      position: relative;
    }

    .polaroid figure {
      margin: 0;
      padding: 12px 12px 8px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.15);
      border-radius: 4px;
      box-shadow: var(--shadow-sm);
    }

    .polaroid-frame {
      position: relative;
      aspect-ratio: 4 / 5;
      background: var(--cream-deep);
      border-radius: 2px;
      overflow: hidden;
    }

    /* Placeholder — visible until the <img> reports load. Hidden via
       inline opacity transition when load fires. */
    .placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 8px;
      background:
        radial-gradient(ellipse at 30% 20%, rgba(244, 201, 208, 0.55), transparent 55%),
        var(--cream-deep);
      color: var(--rose-deep);
      transition: opacity var(--duration);
      pointer-events: none;
    }
    .placeholder::after {
      /* Inner dashed border to suggest a frame waiting for content */
      content: '';
      position: absolute;
      inset: 16px;
      border: 1.5px dashed rgba(184, 95, 119, 0.4);
      border-radius: 2px;
    }
    .ph-num {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 2rem;
      color: var(--rose);
      font-feature-settings: 'tnum' 1, 'lnum' 1;
      letter-spacing: -0.02em;
    }
    .ph-icon {
      display: inline-flex;
      color: var(--rose);
      opacity: 0.55;
    }
    .ph-hint {
      font-size: 0.74rem;
      letter-spacing: 0.16em;
      text-transform: uppercase;
      color: var(--ink-faint);
    }

    .polaroid-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      opacity: 0;
      transition: opacity 500ms var(--ease-out);
    }
    /* When image loaded successfully, fade it in (placeholder still behind it,
       but visually hidden by the cover image) */
    .polaroid-frame img[data-loaded="true"] { opacity: 1; }
    /* When image FAILED (no file present), keep placeholder visible */
    .polaroid.failed .polaroid-frame img { display: none; }

    .caption {
      display: flex;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 14px 6px 4px;
      gap: 2px;
    }
    .cap-vi {
      font-family: var(--font-display);
      font-size: 0.96rem;
      color: var(--burgundy);
      font-weight: 500;
      letter-spacing: -0.005em;
    }
    .cap-en {
      font-size: 0.78rem;
      color: var(--ink-faint);
    }

    .gallery-hint {
      text-align: center;
      margin: 36px 0 0;
      font-size: 0.86rem;
      color: var(--ink-faint);
    }
    .gallery-hint code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--cream);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--rose-deep);
      font-size: 0.9em;
    }

    @media (max-width: 820px) {
      .gallery-grid { grid-template-columns: repeat(2, 1fr); gap: 28px 22px; }
    }
    @media (max-width: 520px) {
      .gallery-grid { grid-template-columns: 1fr; max-width: 360px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .polaroid { transform: none; }
    }
  `],
})
export class GalleryComponent {
  readonly slots: PhotoSlot[] = [
    { num: 1, rotate: -3, caption: { vi: 'Hà Nội · 2019',    en: 'Where we met' } },
    { num: 2, rotate: 2,  caption: { vi: 'Đồi chè Tân Cương', en: 'Tea hills' } },
    { num: 3, rotate: -2, caption: { vi: 'Hội An · đèn lồng', en: 'Hoi An lanterns' } },
    { num: 4, rotate: 3,  caption: { vi: 'Mùa lúa chín',      en: 'Golden rice' } },
    { num: 5, rotate: -1, caption: { vi: 'Ngày cầu hôn',      en: 'The proposal' } },
    { num: 6, rotate: 2,  caption: { vi: 'Cùng cha mẹ',       en: 'With our parents' } },
    { num: 7, rotate: -3, caption: { vi: 'Pre-wedding',       en: 'Pre-wedding shoot' } },
    { num: 8, rotate: 1,  caption: { vi: 'Tuyên Quang',       en: 'Her hometown' } },
    { num: 9, rotate: -2, caption: { vi: 'Phú Thọ',           en: 'His hometown' } },
  ];

  private readonly _failed = signal<Set<number>>(new Set());
  readonly failedNums = computed(() => this._failed());

  pad(n: number): string {
    return n.toString().padStart(2, '0');
  }

  onLoadError(num: number): void {
    this._failed.update(set => {
      const next = new Set(set);
      next.add(num);
      return next;
    });
  }

  onLoaded(num: number): void {
    // Mark <img> as loaded so its opacity transitions to 1
    const img = document.querySelector(`img[src$="${this.pad(num)}.jpg"]`) as HTMLImageElement | null;
    if (img) img.dataset['loaded'] = 'true';
  }
}
