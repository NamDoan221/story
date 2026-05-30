import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { BilingualHeadingComponent } from '../bilingual-heading/bilingual-heading.component';

export interface BreadcrumbItem {
  /** Translation key OR plain label (see `keyed`). */
  label: string;
  /** When true, `label` is treated as a translation key. */
  keyed?: boolean;
  /** Optional Angular router link. Omit for the current/last crumb. */
  link?: string;
}

/**
 * Shared page header — title + subtitle + optional eyebrow + breadcrumb.
 * Renders a deep-green gradient surface with subtle wave motif corner and a
 * curve divider transitioning into the next section.
 *
 * Used by list/utility pages (destinations, blog, map, widgets). Detail pages
 * with image hero do their own treatment.
 */
@Component({
  selector: 'app-page-header',
  standalone: true,
  imports: [RouterLink, TranslatePipe, BilingualHeadingComponent],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <header class="page-header">
      <div class="page-header-motif" aria-hidden="true"></div>
      <div class="page-header-inner">
        @if (breadcrumb().length) {
          <nav class="ph-breadcrumb" aria-label="Breadcrumb">
            @for (item of breadcrumb(); track $index; let last = $last) {
              @if (item.link && !last) {
                <a [routerLink]="item.link">
                  {{ item.keyed ? (item.label | translate) : item.label }}
                </a>
              } @else {
                <span [class.current]="last">
                  {{ item.keyed ? (item.label | translate) : item.label }}
                </span>
              }
              @if (!last) { <span class="ph-sep" aria-hidden="true">/</span> }
            }
          </nav>
        }

        @if (eyebrow()) {
          <p class="ph-eyebrow">
            @if (roman()) {
              <span class="ph-roman">{{ roman() }}</span>
              <span class="ph-eyebrow-sep">·</span>
            }
            {{ eyebrowKeyed() ? (eyebrow() | translate) : eyebrow() }}
          </p>
        }

        @if (titleKeyed()) {
          <app-bilingual-heading level="h1" tone="dark" [key]="title()" />
        } @else {
          <h1 class="ph-title">{{ title() }}</h1>
        }

        @if (subtitle()) {
          <p class="ph-subtitle">
            {{ subtitleKeyed() ? (subtitle() | translate) : subtitle() }}
          </p>
        }
      </div>

      <svg class="page-header-divider" viewBox="0 0 1440 60" preserveAspectRatio="none" aria-hidden="true">
        <path d="M0,60 C360,10 1080,10 1440,60 L1440,60 L0,60 Z" fill="var(--color-bg)"/>
      </svg>
    </header>
  `,
  styles: [`
    :host { display: block; }

    .page-header {
      position: relative;
      background:
        radial-gradient(ellipse at top right, rgba(201, 162, 39, 0.12), transparent 60%),
        linear-gradient(135deg, var(--color-ink) 0%, var(--color-primary-700) 100%);
      color: #fff;
      padding: calc(70px + 36px) 24px 80px;
      overflow: hidden;
      isolation: isolate;
    }

    /* Subtle wave motif at top-right */
    .page-header-motif {
      position: absolute;
      top: 0;
      right: 0;
      width: 300px;
      height: 300px;
      pointer-events: none;
      opacity: 0.08;
      background-image: url("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 200 200' fill='none' stroke='%23c9a227' stroke-width='1.5'><path d='M0 60 Q50 20 100 60 T200 60'/><path d='M0 100 Q50 60 100 100 T200 100'/><path d='M0 140 Q50 100 100 140 T200 140'/><path d='M0 180 Q50 140 100 180 T200 180'/></svg>");
      background-repeat: no-repeat;
      background-position: top right;
      background-size: contain;
      z-index: 0;
    }

    .page-header-inner {
      position: relative;
      z-index: 1;
      max-width: 1280px;
      margin: 0 auto;
    }

    .ph-breadcrumb {
      display: flex;
      flex-wrap: wrap;
      align-items: center;
      gap: 6px;
      font-size: 0.8rem;
      color: rgba(255, 255, 255, 0.65);
      margin-bottom: 14px;
    }
    .ph-breadcrumb a {
      color: var(--color-accent);
      text-decoration: none;
      transition: color var(--duration) var(--ease-out);
    }
    .ph-breadcrumb a:hover { color: #fff; }
    .ph-breadcrumb .current { color: rgba(255, 255, 255, 0.85); }
    .ph-sep { opacity: 0.4; }

    .ph-eyebrow {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.22em;
      color: var(--color-accent);
      font-weight: 500;
      margin: 0 0 14px;
      font-family: var(--font-body);
    }
    .ph-roman {
      display: inline-block;
      padding: 2px 10px;
      background: rgba(201, 162, 39, 0.16);
      border: 1px solid rgba(201, 162, 39, 0.4);
      border-radius: 2px;
      letter-spacing: 0.05em;
      font-family: var(--font-mono);
      font-size: 0.72rem;
    }
    .ph-eyebrow-sep { opacity: 0.5; }

    .ph-title {
      font-family: var(--font-display);
      font-size: clamp(2rem, 4.5vw, 3.4rem);
      color: #fff;
      margin: 0 0 14px;
      line-height: 1.05;
      font-weight: 800;
      letter-spacing: -0.028em;
    }

    .page-header-inner app-bilingual-heading {
      margin-bottom: 14px;
    }

    .ph-subtitle {
      font-size: clamp(0.95rem, 1.2vw, 1.1rem);
      color: rgba(255, 255, 255, 0.78);
      margin: 0;
      line-height: 1.6;
      max-width: 720px;
    }

    .page-header-divider {
      position: absolute;
      left: 0;
      right: 0;
      bottom: -1px;
      width: 100%;
      height: 60px;
      z-index: 2;
      pointer-events: none;
      display: block;
    }

    @media (max-width: 640px) {
      .page-header { padding: calc(70px + 24px) 20px 60px; }
      .page-header-divider { height: 36px; }
    }
  `],
})
export class PageHeaderComponent {
  readonly title = input.required<string>();
  readonly titleKeyed = input<boolean>(true);
  readonly subtitle = input<string>('');
  readonly subtitleKeyed = input<boolean>(true);
  readonly eyebrow = input<string>('');
  readonly eyebrowKeyed = input<boolean>(true);
  /** Roman-numeral chapter label (e.g. "II") — magazine touch */
  readonly roman = input<string>('');
  readonly breadcrumb = input<BreadcrumbItem[]>([]);
}
