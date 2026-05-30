import { ChangeDetectionStrategy, Component, input } from '@angular/core';

/**
 * Editorial section break — a centered fleuron/asterism, used to mark
 * transitions between magazine articles or thematic blocks. Three variants:
 *
 *   variant="fleuron"  — three-diamond asterism with hairlines (default)
 *   variant="lotus"    — small lotus glyph between dotted rules
 *   variant="rule"     — gold double-rule with center dot
 *
 * Used between major sections on the homepage and at the end of article body.
 * Inherits color from parent so it adapts to dark or light surfaces.
 */
@Component({
  selector: 'app-section-ornament',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <div class="ornament" [attr.data-variant]="variant()" role="separator" aria-hidden="true">
      @switch (variant()) {
        @case ('lotus') {
          <span class="rule"></span>
          <svg width="22" height="22" viewBox="0 0 24 24" fill="none"
               stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M12 22c0-4 2-7 5-9-3-1-5-3-5-6 0 3-2 5-5 6 3 2 5 5 5 9z"/>
            <path d="M12 22c-3-3-7-4-10-4 1 2 4 4 10 4z"/>
            <path d="M12 22c3-3 7-4 10-4-1 2-4 4-10 4z"/>
          </svg>
          <span class="rule"></span>
        }
        @case ('rule') {
          <span class="dbl-rule"></span>
          <span class="dot" aria-hidden="true"></span>
          <span class="dbl-rule"></span>
        }
        @default {
          <span class="rule"></span>
          <span class="asterism">
            <svg width="64" height="14" viewBox="0 0 64 14" xmlns="http://www.w3.org/2000/svg">
              <g fill="currentColor">
                <path d="M8 7 L11 4 L14 7 L11 10 Z" opacity="0.85"/>
                <path d="M28 7 L32 3 L36 7 L32 11 Z"/>
                <path d="M50 7 L53 4 L56 7 L53 10 Z" opacity="0.85"/>
              </g>
            </svg>
          </span>
          <span class="rule"></span>
        }
      }
    </div>
  `,
  styles: [`
    :host {
      display: block;
      width: 100%;
      padding: 32px 24px;
      color: var(--color-accent);
    }

    .ornament {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 16px;
      max-width: 720px;
      margin: 0 auto;
    }

    .rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, currentColor 50%, transparent);
      opacity: 0.5;
      max-width: 200px;
    }

    .dbl-rule {
      flex: 1;
      max-width: 200px;
      height: 5px;
      border-top: 1px solid currentColor;
      border-bottom: 1px solid currentColor;
      opacity: 0.4;
    }

    .dot {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: currentColor;
      opacity: 0.7;
    }

    .asterism {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      color: currentColor;
      flex-shrink: 0;
    }

    /* Tone variants */
    :host([data-tone='dark']) { color: var(--color-accent); }
    :host([data-tone='subtle']) { color: var(--color-text-faint); opacity: 0.7; }
  `],
  host: {
    '[attr.data-tone]': 'tone()',
  },
})
export class SectionOrnamentComponent {
  readonly variant = input<'fleuron' | 'lotus' | 'rule'>('fleuron');
  readonly tone = input<'default' | 'dark' | 'subtle'>('default');
}
