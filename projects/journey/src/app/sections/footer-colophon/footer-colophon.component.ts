import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { ColophonBlock } from '../../journey.config';

/**
 * Footer colophon — the very last page of the atlas. Centered, narrow column,
 * decorative flourishes above and below, a closing inscription, the author's
 * signature in handwritten script, the date/place "set on", and a folio mark
 * in mono small caps. Quiet and final.
 */
@Component({
  selector: 'app-footer-colophon',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="colophon">
      <div class="colophon-inner">
        <!-- Top flourish -->
        <svg class="flourish" viewBox="0 0 200 30" fill="none"
             stroke="currentColor" stroke-width="0.8" stroke-linecap="round" aria-hidden="true">
          <path d="M10 18 Q40 4 70 16 Q100 28 130 14 Q160 0 190 18"/>
          <circle cx="100" cy="20" r="2" fill="currentColor"/>
        </svg>

        <p class="end-tag">FINIS</p>

        <p class="inscription">{{ block().inscription }}</p>

        <p class="signature handwritten">{{ name() }}</p>

        <p class="set-on">{{ block().setOn }}</p>

        <p class="folio">{{ block().folio }}</p>

        <!-- Bottom flourish (mirrored) -->
        <svg class="flourish flip" viewBox="0 0 200 30" fill="none"
             stroke="currentColor" stroke-width="0.8" stroke-linecap="round" aria-hidden="true">
          <path d="M10 18 Q40 4 70 16 Q100 28 130 14 Q160 0 190 18"/>
          <circle cx="100" cy="20" r="2" fill="currentColor"/>
        </svg>
      </div>
    </footer>
  `,
  styles: [`
    :host { display: block; }

    .colophon {
      padding: 120px 24px 80px;
      background:
        radial-gradient(ellipse at 50% 40%, rgba(184, 144, 72, 0.10), transparent 60%),
        var(--paper-deep);
      text-align: center;
      color: var(--ink);
    }

    .colophon-inner {
      max-width: 480px;
      margin: 0 auto;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 28px;
    }

    .flourish {
      width: 200px;
      height: 30px;
      color: var(--rust);
      opacity: 0.7;
    }
    .flourish.flip { transform: scaleY(-1); }

    .end-tag {
      margin: 0;
      font-family: var(--font-mono);
      font-size: 0.74rem;
      letter-spacing: 0.4em;
      color: var(--rust);
    }

    .inscription {
      margin: 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      line-height: 1.7;
      color: var(--ink-soft);
      max-width: 420px;
    }

    .signature {
      font-size: 3rem;
      color: var(--rust-deep);
      line-height: 1;
      transform: rotate(-3deg);
      margin: 6px 0;
    }

    .set-on {
      margin: 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.94rem;
      color: var(--ink-faint);
    }

    .folio {
      margin: 0;
      font-family: var(--font-mono);
      font-size: 0.7rem;
      letter-spacing: 0.28em;
      text-transform: uppercase;
      color: var(--rust);
      opacity: 0.7;
    }

    @media (max-width: 560px) {
      .colophon { padding: 80px 24px 56px; }
      .signature { font-size: 2.4rem; }
    }
  `],
})
export class FooterColophonComponent {
  readonly name = input.required<string>();
  readonly block = input.required<ColophonBlock>();
}
