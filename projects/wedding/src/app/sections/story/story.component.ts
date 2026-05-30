import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { StoryStep } from '../../wedding.config';

/**
 * "Hành trình của chúng tôi" — vertical alternating timeline. Each step has
 * a year marker (numeric badge), bilingual VI/EN title and body. Dotted
 * connector runs down the center of the column.
 */
@Component({
  selector: 'app-story',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="story">
      <header class="story-head">
        <p class="eyebrow">Hành trình của chúng tôi</p>
        <h2 class="story-title script-display">Our Story</h2>
        <p class="story-sub italic-display">— Những khoảnh khắc đã viết nên hôm nay —</p>
      </header>

      <ol class="story-timeline">
        <span class="story-spine" aria-hidden="true"></span>

        @for (s of steps(); track s.year; let i = $index) {
          <li class="story-item" [class.story-item-right]="i % 2 === 1">
            <span class="story-marker" aria-hidden="true">
              <span class="marker-dot"></span>
            </span>
            <article class="story-card">
              <span class="story-year">{{ s.year }}</span>
              <h3 class="story-step-title">
                {{ s.title.vi }}
                <em class="italic-display">{{ s.title.en }}</em>
              </h3>
              <p class="story-body">{{ s.body.vi }}</p>
              <p class="story-body-en italic-display">{{ s.body.en }}</p>
            </article>
          </li>
        }
      </ol>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .story {
      padding: 96px 24px;
      background: linear-gradient(180deg, var(--cream-deep) 0%, var(--cream) 100%);
    }

    .story-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 64px;
    }
    .story-head .eyebrow { margin: 0 0 14px; }
    .story-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 0 0 14px;
    }
    .story-sub {
      color: var(--ink-soft);
      font-size: 1rem;
      margin: 0;
    }

    .story-timeline {
      list-style: none;
      padding: 0;
      margin: 0 auto;
      max-width: 920px;
      position: relative;
    }

    /* Center spine — dotted vertical line */
    .story-spine {
      position: absolute;
      top: 18px;
      bottom: 18px;
      left: 50%;
      width: 1px;
      transform: translateX(-50%);
      background-image: linear-gradient(180deg, var(--rose) 50%, transparent 0%);
      background-size: 1px 8px;
      background-repeat: repeat-y;
      opacity: 0.5;
    }

    .story-item {
      position: relative;
      display: grid;
      grid-template-columns: 1fr 56px 1fr;
      gap: 0;
      align-items: start;
      margin-bottom: 44px;
    }
    .story-item:last-child { margin-bottom: 0; }

    .story-marker {
      grid-column: 2;
      display: flex;
      align-items: center;
      justify-content: center;
      padding-top: 14px;
    }
    .marker-dot {
      width: 14px;
      height: 14px;
      border-radius: 50%;
      background: var(--cream);
      border: 2px solid var(--rose);
      box-shadow: 0 0 0 6px rgba(244, 201, 208, 0.4);
      transition: transform var(--duration);
    }
    .story-item:hover .marker-dot {
      background: var(--rose);
      transform: scale(1.15);
    }

    .story-card {
      grid-column: 1;
      grid-row: 1;
      padding: 22px 26px;
      background: var(--cream-soft);
      border: 1px solid rgba(184, 95, 119, 0.15);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      transition: transform var(--duration) var(--ease-out), box-shadow var(--duration) var(--ease-out);
      max-width: 420px;
      margin-left: auto;
      position: relative;
    }
    .story-card::after {
      /* Pointer triangle reaching toward the spine */
      content: '';
      position: absolute;
      top: 26px;
      right: -10px;
      width: 18px;
      height: 18px;
      background: var(--cream-soft);
      border-right: 1px solid rgba(184, 95, 119, 0.15);
      border-top: 1px solid rgba(184, 95, 119, 0.15);
      transform: rotate(45deg);
    }
    .story-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow);
    }

    .story-item-right .story-card {
      grid-column: 3;
      margin-left: 0;
      margin-right: auto;
    }
    .story-item-right .story-card::after {
      right: auto;
      left: -10px;
      border-right: none;
      border-top: none;
      border-left: 1px solid rgba(184, 95, 119, 0.15);
      border-bottom: 1px solid rgba(184, 95, 119, 0.15);
    }

    .story-year {
      display: inline-block;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.86rem;
      color: var(--rose-deep);
      letter-spacing: 0.18em;
      margin-bottom: 8px;
    }

    .story-step-title {
      margin: 0 0 12px;
      font-size: 1.4rem;
      color: var(--burgundy);
      font-weight: 500;
      line-height: 1.2;
    }
    .story-step-title em {
      display: block;
      font-size: 0.92rem;
      color: var(--ink-soft);
      font-weight: 400;
      letter-spacing: 0.02em;
      margin-top: 2px;
    }

    .story-body {
      margin: 0 0 6px;
      color: var(--ink);
      font-size: 0.95rem;
      line-height: 1.7;
    }
    .story-body-en {
      margin: 0;
      color: var(--ink-faint);
      font-size: 0.86rem;
      line-height: 1.6;
    }

    @media (max-width: 780px) {
      .story-timeline { max-width: 580px; }
      .story-item {
        grid-template-columns: 36px 1fr;
        gap: 14px;
      }
      .story-spine { left: 18px; transform: none; }
      .story-marker {
        grid-column: 1;
        justify-content: center;
        padding-top: 18px;
      }
      .story-card,
      .story-item-right .story-card {
        grid-column: 2;
        grid-row: 1;
        max-width: none;
        margin: 0;
      }
      .story-card::after,
      .story-item-right .story-card::after {
        top: 22px;
        left: -10px;
        right: auto;
        border-right: none;
        border-top: none;
        border-left: 1px solid rgba(184, 95, 119, 0.15);
        border-bottom: 1px solid rgba(184, 95, 119, 0.15);
      }
    }
  `],
})
export class StoryComponent {
  readonly steps = input.required<StoryStep[]>();
}
