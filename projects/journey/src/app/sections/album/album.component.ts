import {
  ChangeDetectionStrategy, Component, computed, input, signal,
} from '@angular/core';
import { PhotoEntry } from '../../journey.config';

/**
 * Album hành trình — photos taped into the atlas like a scrapbook.
 *
 * Each photo is a polaroid: cream paper frame, image area on top, year tag
 * (handwritten Caveat) + caption below. Photos sit on a slight rotation
 * (per-photo from config) so the spread feels physical, not grid-tidy.
 *
 * Hover any polaroid → it lifts, straightens to 0°, and the others dim
 * slightly, like reaching across the page to pick one up.
 *
 * Photo file convention: `assets/photos/p-NN.jpg`. Missing files keep the
 * placeholder (year-number-on-paper) visible.
 */
@Component({
  selector: 'app-album',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="album" (mouseleave)="hovered.set(null)">
      <header class="album-head">
        <span class="head-folio">IV</span>
        <h2 class="album-title">
          Khoảnh khắc <em>được giữ lại</em>
        </h2>
        <p class="album-sub">— Moments held onto —</p>
      </header>

      <!-- Tape strips at top of the spread — decorative -->
      <div class="album-tape album-tape-1" aria-hidden="true"></div>
      <div class="album-tape album-tape-2" aria-hidden="true"></div>

      <ul class="album-grid" [class.has-focus]="hovered() !== null">
        @for (p of photos(); track p.id) {
          <li class="polaroid"
              [style.--rot]="p.rotate + 'deg'"
              [class.is-focus]="hovered() === p.id"
              [class.is-dimmed]="hovered() !== null && hovered() !== p.id"
              (mouseenter)="hovered.set(p.id)"
              (focus)="hovered.set(p.id)">
            <!-- Pushpin top -->
            <span class="pin" aria-hidden="true"></span>

            <figure>
              <div class="polaroid-frame">
                <div class="placeholder" aria-hidden="true">
                  <span class="ph-year handwritten">{{ p.year }}</span>
                  <span class="ph-id numeric">№ {{ p.id }}</span>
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

      <p class="album-hint">
        — Đặt ảnh vào <code>assets/photos/p-01.jpg → p-{{ pad(photos().length) }}.jpg</code> —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .album {
      position: relative;
      padding: 100px 48px 120px;
      background: var(--paper-deep);
      overflow: hidden;
    }

    .album-head {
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
    .album-title {
      margin: 0;
      font-size: clamp(2.2rem, 5vw, 3.6rem);
      line-height: 1.1;
      letter-spacing: -0.015em;
      color: var(--ink);
    }
    .album-title em {
      font-style: italic;
      color: var(--rust);
    }
    .album-sub {
      margin: 14px 0 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      color: var(--ink-faint);
    }

    /* Decorative paper tape strips */
    .album-tape {
      position: absolute;
      width: 140px;
      height: 30px;
      background: rgba(255, 245, 220, 0.5);
      border: 1px dashed rgba(122, 74, 44, 0.2);
      box-shadow: 0 2px 6px rgba(33, 26, 15, 0.08);
      pointer-events: none;
    }
    .album-tape-1 {
      top: 32px;
      right: 80px;
      transform: rotate(-12deg);
    }
    .album-tape-2 {
      top: 92px;
      right: 14%;
      transform: rotate(6deg);
      width: 110px;
      height: 26px;
    }

    /* Photo grid — 3-up on desktop, 2-up on tablet, 1-up on mobile */
    .album-grid {
      list-style: none;
      padding: 0;
      margin: 0 auto;
      max-width: 1180px;
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
      gap: 40px 28px;
      transition: opacity var(--duration);
    }

    .polaroid {
      position: relative;
      transform: rotate(var(--rot, 0deg));
      transition: transform 400ms var(--ease-out), filter 300ms, opacity 300ms;
      cursor: pointer;
    }
    .polaroid.is-focus {
      transform: rotate(0deg) translateY(-10px) scale(1.05);
      z-index: 2;
      filter: drop-shadow(0 16px 36px rgba(33, 26, 15, 0.25));
    }
    .polaroid.is-dimmed {
      opacity: 0.45;
      filter: grayscale(0.25);
    }

    /* Pushpin on top */
    .pin {
      position: absolute;
      top: -4px;
      left: 50%;
      transform: translateX(-50%);
      width: 10px;
      height: 10px;
      border-radius: 50%;
      background: var(--rust);
      box-shadow:
        0 1px 2px rgba(33, 26, 15, 0.4),
        inset 0 -2px 2px rgba(0, 0, 0, 0.25);
      z-index: 1;
    }

    figure {
      margin: 0;
      padding: 12px 12px 8px;
      background: var(--paper-soft);
      border: 1px solid var(--paper-edge);
      border-radius: 3px;
      box-shadow: var(--shadow-sm);
    }

    .polaroid-frame {
      position: relative;
      aspect-ratio: 4 / 5;
      background: var(--paper-deep);
      border-radius: 1px;
      overflow: hidden;
    }

    .placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 6px;
      background:
        radial-gradient(ellipse at 30% 20%, rgba(184, 144, 72, 0.18), transparent 60%),
        var(--paper-deep);
      color: var(--sepia);
    }
    .placeholder::after {
      content: '';
      position: absolute;
      inset: 14px;
      border: 1.5px dashed rgba(107, 90, 62, 0.35);
    }
    .ph-year {
      font-size: 2.2rem;
      color: var(--rust);
    }
    .ph-id {
      font-size: 0.7rem;
      letter-spacing: 0.12em;
      color: var(--ink-faint);
    }

    .polaroid-frame img {
      width: 100%;
      height: 100%;
      object-fit: cover;
      display: block;
      opacity: 0;
      transition: opacity 500ms;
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
      color: var(--rust);
      line-height: 1;
    }
    .cap-text {
      font-size: 0.86rem;
      color: var(--ink-soft);
      line-height: 1.4;
    }

    .album-hint {
      text-align: center;
      margin: 56px 0 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.86rem;
      color: var(--ink-faint);
    }
    .album-hint code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--paper);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--rust-deep);
      font-size: 0.9em;
      font-style: normal;
    }

    @media (max-width: 560px) {
      .album { padding: 72px 24px 96px; }
      .album-tape-1, .album-tape-2 { display: none; }
      .album-grid { grid-template-columns: 1fr; gap: 32px; max-width: 320px; }
    }
    @media (prefers-reduced-motion: reduce) {
      .polaroid { transform: none; }
      .polaroid.is-focus { transform: translateY(-4px); }
    }
  `],
})
export class AlbumComponent {
  readonly photos = input.required<PhotoEntry[]>();

  /** Currently focused (hovered) photo id, or null. */
  readonly hovered = signal<string | null>(null);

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
