import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ReflectionsBlock } from '../../oanh.config';

/**
 * Reflections — quiet page near the back of the journal. One large pull-quote
 * centered, then a numbered list of "lessons learned" each as a small roman
 * numeral + bilingual line.
 */
@Component({
  selector: 'app-reflections',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (block(); as r) {
      <section class="refl">
        <header class="refl-head">
          <span class="head-folio">VIII</span>
          <h2 class="refl-title">
            Đã <em>học được</em>
          </h2>
          <p class="refl-sub italic-display">— Things learned along the way —</p>
        </header>

        <blockquote class="pull-quote">
          <span class="quote-mark quote-open" aria-hidden="true">"</span>
          <p class="quote-vi italic-display">{{ r.quote.vi }}</p>
          <p class="quote-en italic-display">{{ r.quote.en }}</p>
          <span class="quote-mark quote-close" aria-hidden="true">"</span>
          @if (r.attribution) {
            <footer class="quote-cite">
              <span class="cite-rule" aria-hidden="true"></span>
              <span class="cite-name">{{ r.attribution }}</span>
            </footer>
          }
        </blockquote>

        <ol class="lessons">
          @for (l of r.lessons; track l.num) {
            <li class="lesson">
              <span class="lesson-num italic-display" aria-hidden="true">{{ l.num }}.</span>
              <div class="lesson-text">
                <p class="lesson-vi">{{ l.vi }}</p>
                <p class="lesson-en italic-display">{{ l.en }}</p>
              </div>
            </li>
          }
        </ol>
      </section>
    }
  `,
  styles: [`
    :host { display: block; }

    .refl {
      padding: 120px 48px;
      background: var(--cream);
    }

    .refl-head {
      max-width: 1180px;
      margin: 0 auto 80px;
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
    .refl-title {
      margin: 0;
      font-size: clamp(2.2rem, 5vw, 3.6rem);
      line-height: 1.1;
      color: var(--burgundy);
    }
    .refl-title em { font-style: italic; color: var(--rose-deep); }
    .refl-sub {
      margin: 14px 0 0;
      font-size: 1.1rem;
      color: var(--ink-faint);
    }

    .pull-quote {
      position: relative;
      max-width: 820px;
      margin: 0 auto 100px;
      padding: 30px 60px;
      text-align: center;
    }
    .quote-mark {
      position: absolute;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 8rem;
      line-height: 0;
      color: var(--gold);
      opacity: 0.55;
      pointer-events: none;
      user-select: none;
    }
    .quote-open  { top: 32px;  left: -10px; }
    .quote-close { bottom: -22px; right: -10px; transform: rotate(180deg); }

    .quote-vi {
      margin: 0;
      font-size: clamp(1.6rem, 3.4vw, 2.4rem);
      line-height: 1.5;
      color: var(--burgundy);
      letter-spacing: -0.01em;
    }
    .quote-en {
      margin: 16px 0 0;
      font-size: clamp(1rem, 1.6vw, 1.2rem);
      color: var(--ink-faint);
      line-height: 1.5;
    }

    .quote-cite {
      margin-top: 28px;
      display: inline-flex;
      align-items: center;
      gap: 12px;
    }
    .cite-rule {
      display: inline-block;
      width: 36px;
      height: 1px;
      background: var(--rose);
      opacity: 0.6;
    }
    .cite-name {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.72rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--rose-deep);
    }

    .lessons {
      list-style: none;
      padding: 0;
      margin: 0 auto;
      max-width: 720px;
      display: flex;
      flex-direction: column;
      gap: 32px;
    }
    .lesson {
      display: grid;
      grid-template-columns: 56px 1fr;
      gap: 24px;
      padding-bottom: 28px;
      border-bottom: 1px dashed rgba(184, 95, 119, 0.28);
    }
    .lesson:last-child { border-bottom: none; }

    .lesson-num {
      font-size: 2rem;
      color: var(--rose-deep);
      line-height: 1;
      align-self: start;
      padding-top: 4px;
    }

    .lesson-text { margin: 0; }
    .lesson-vi {
      margin: 0 0 6px;
      font-size: 1.08rem;
      color: var(--burgundy);
      line-height: 1.6;
      letter-spacing: -0.005em;
    }
    .lesson-en {
      margin: 0;
      font-size: 0.94rem;
      color: var(--ink-faint);
      line-height: 1.55;
    }

    @media (max-width: 560px) {
      .refl { padding: 80px 24px; }
      .pull-quote { padding: 20px 30px; }
      .quote-mark { font-size: 5rem; }
      .quote-open  { top: 16px; left: -6px; }
      .quote-close { bottom: -10px; right: -6px; }
      .lessons { gap: 24px; }
      .lesson { grid-template-columns: 40px 1fr; gap: 14px; }
      .lesson-num { font-size: 1.5rem; }
    }
  `],
})
export class ReflectionsComponent {
  readonly block = input.required<ReflectionsBlock>();
}
