import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { PhotoEntry } from '../../oanh.config';

/**
 * Album — modeled directly after the wedding site's "Our Album" gallery.
 *
 * 3-column responsive polaroid grid (4:5 aspect frame, cream paper border,
 * caption strip below with year + place). Tilt-on-rest from config rotate,
 * straightens to 0° on hover with a lift and drop-shadow.
 *
 * File path: `assets/photos/p-NN.jpg`. Missing files keep the placeholder
 * camera-icon visible (image is `display: none` on `error`).
 */
@Component({
  selector: 'app-album',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="album">
      <header class="album-head">
        <span class="head-folio">IV</span>
        <h2 class="album-title">
          Khoảnh khắc <em>được giữ lại</em>
        </h2>
        <p class="album-sub italic-display">— Moments held onto —</p>
      </header>

      <ul class="album-grid">
        @for (p of photos(); track p.id) {
          <li class="polaroid" [style.--rot]="p.rotate + 'deg'">
            <figure>
              <div class="polaroid-frame">
                <div class="placeholder" aria-hidden="true">
                  <span class="ph-year handwritten">{{ p.year }}</span>
                  <span class="ph-icon">
                    <svg width="34" height="34" viewBox="0 0 24 24" fill="none"
                         stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
                      <rect x="3" y="5" width="18" height="14" rx="2"/>
                      <circle cx="9" cy="11" r="1.5"/>
                      <path d="m21 17-5-5-4 4-2-2-7 7"/>
                    </svg>
                  </span>
                  <span class="ph-hint italic-display">photo {{ p.id }}</span>
                </div>
                <img
                  [src]="'assets/photos/p-' + p.id + '.jpg'"
                  [alt]="p.caption"
                  loading="lazy"
                  (load)="onLoad($event)"
                  (error)="onError($event)"
                />
              </div>
              <figcaption class="caption">
                <span class="cap-year handwritten">{{ p.year }}</span>
                <span class="cap-text">{{ p.caption }}</span>
              </figcaption>
            </figure>
          </li>
        }
      </ul>

      <p class="album-hint italic-display">
        — Đặt ảnh vào <code>assets/photos/p-01.jpg → p-{{ pad(photos().length) }}.jpg</code> —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .album {
      padding: 96px 24px;
      background: linear-gradient(180deg, var(--cream-deep) 0%, var(--cream) 100%);
    }

    .album-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 56px;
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
    .album-title {
      margin: 14px 0;
      font-size: clamp(2.4rem, 5vw, 3.6rem);
      line-height: 1.1;
      color: var(--burgundy);
    }
    .album-title em { font-style: italic; color: var(--rose-deep); }
    .album-sub { color: var(--ink-faint); font-size: 1.05rem; margin: 0; }

    /* Photo grid — 3-col on desktop, 2 on tablet, 1 on mobile (wedding style) */
    .album-grid {
      list-style: none;
      padding: 0;
      margin: 0 auto;
      max-width: 1080px;
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 32px 28px;
    }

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
      pointer-events: none;
    }
    .placeholder::after {
      content: '';
      position: absolute;
      inset: 16px;
      border: 1.5px dashed rgba(184, 95, 119, 0.4);
      border-radius: 2px;
    }
    .ph-year {
      font-size: 2rem;
      color: var(--rose);
      line-height: 1;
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

    /* Stack img ABOVE the placeholder. Block flow would put img under the
       absolute-positioned placeholder, so even loaded images stayed hidden. */
    .polaroid-frame img {
      position: absolute;
      inset: 0;
      z-index: 1;
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      opacity: 0;
      transition: opacity 500ms var(--ease-out);
    }
    .polaroid-frame img[data-loaded="true"] { opacity: 1; }

    .caption {
      display: flex;
      align-items: baseline;
      gap: 8px;
      padding: 14px 6px 4px;
    }
    .cap-year {
      font-size: 1.4rem;
      color: var(--rose-deep);
      line-height: 1;
    }
    .cap-text {
      font-size: 0.86rem;
      color: var(--ink-soft);
      line-height: 1.4;
    }

    .album-hint {
      text-align: center;
      margin: 36px 0 0;
      font-size: 0.86rem;
      color: var(--ink-faint);
    }
    .album-hint code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--cream);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--rose-deep);
      font-size: 0.9em;
    }

    @media (max-width: 820px) {
      .album-grid { grid-template-columns: repeat(2, 1fr); gap: 28px 22px; }
    }
    @media (max-width: 520px) {
      .album-grid { grid-template-columns: 1fr; max-width: 360px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .polaroid { transform: none; }
    }
  `],
})
export class AlbumComponent {
  readonly photos = input.required<PhotoEntry[]>();

  pad(n: number): string {
    return n.toString().padStart(2, '0');
  }

  onLoad(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.dataset['loaded'] = 'true';
  }

  onError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
