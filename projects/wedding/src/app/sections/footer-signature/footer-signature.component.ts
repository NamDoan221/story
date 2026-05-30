import { ChangeDetectionStrategy, Component, input } from '@angular/core';

@Component({
  selector: 'app-footer-signature',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <footer class="signature">
      <div class="sig-inner">
        <svg class="sig-flourish" viewBox="0 0 200 30" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" aria-hidden="true">
          <path d="M10 18 Q40 4 70 16 Q100 28 130 14 Q160 0 190 18"/>
          <circle cx="100" cy="20" r="2.4" fill="currentColor"/>
        </svg>

        <p class="sig-thanks italic-display">— Trân trọng cảm ơn —</p>
        <h2 class="sig-names script-display">
          {{ bride().name }} <span class="sig-amp">&amp;</span> {{ groom().name }}
        </h2>
        <p class="sig-meta">14 · 12 · 2026</p>

        <svg class="sig-flourish flip" viewBox="0 0 200 30" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round" aria-hidden="true">
          <path d="M10 18 Q40 4 70 16 Q100 28 130 14 Q160 0 190 18"/>
          <circle cx="100" cy="20" r="2.4" fill="currentColor"/>
        </svg>
      </div>
      <p class="sig-fine">Made with <span aria-hidden="true">♡</span> in Hà Nội</p>
    </footer>
  `,
  styles: [`
    :host { display: block; }

    .signature {
      padding: 80px 24px 56px;
      text-align: center;
      background:
        radial-gradient(ellipse at 50% 0%, rgba(244, 201, 208, 0.4), transparent 60%),
        var(--cream);
      position: relative;
    }

    .sig-inner {
      max-width: 520px;
      margin: 0 auto;
      color: var(--burgundy);
    }

    .sig-flourish {
      width: 200px;
      height: 30px;
      color: var(--rose);
      opacity: 0.6;
      margin: 0 auto;
    }
    .sig-flourish.flip { transform: scaleY(-1); margin-top: 18px; }

    .sig-thanks {
      font-size: 1rem;
      color: var(--ink-soft);
      margin: 18px 0 6px;
      letter-spacing: 0.04em;
    }

    .sig-names {
      font-size: clamp(3.6rem, 8vw, 5.6rem);
      line-height: 1;
      margin: 0;
    }
    .sig-amp {
      font-family: var(--font-script);
      color: var(--rose);
      margin: 0 6px;
    }

    .sig-meta {
      margin: 10px 0 0;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1rem;
      color: var(--ink-faint);
      letter-spacing: 0.32em;
      font-variant-numeric: tabular-nums;
    }

    .sig-fine {
      margin-top: 36px;
      font-size: 0.74rem;
      color: var(--ink-faint);
      letter-spacing: 0.18em;
      text-transform: uppercase;
    }
    .sig-fine span { color: var(--rose); }
  `],
})
export class FooterSignatureComponent {
  readonly bride = input.required<{ name: string; family: string }>();
  readonly groom = input.required<{ name: string; family: string }>();
}
