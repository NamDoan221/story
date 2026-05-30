import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  input,
} from '@angular/core';
import { TranslateService } from '@ngx-translate/core';
import { LocaleService } from '../../core/services/locale.service';

/**
 * Bilingual stacked heading — Indochine Quarterly signature treatment.
 *
 * Renders the title in the current UI language at full display size, then
 * stacks the OTHER language below in italic serif at reduced size as a
 * whispered subtitle. Both Vietnamese diacritics and English italic become
 * typographic features rather than language switches.
 *
 * Sources:
 *   - `key="home.heroTitle"` reads both VI and EN from the loaded translations
 *   - `[text]="{vi: '...', en: '...'}"` for literal content (e.g. destination names)
 *
 * Output structure:
 *   <h1>
 *     Khám Phá Việt Nam       ← primary (current lang), display font
 *     <em>Discover Vietnam</em>  ← secondary (other lang), italic, smaller, faint
 *   </h1>
 */
@Component({
  selector: 'app-bilingual-heading',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  host: {
    '[class]': '"bh bh-" + level() + (align() === "center" ? " bh-center" : "")',
    '[attr.data-tone]': 'tone()',
  },
  template: `
    @switch (level()) {
      @case ('h1') {
        <h1 class="bh-primary">{{ primary() }}</h1>
      }
      @case ('h2') {
        <h2 class="bh-primary">{{ primary() }}</h2>
      }
      @case ('h3') {
        <h3 class="bh-primary">{{ primary() }}</h3>
      }
      @default {
        <p class="bh-primary">{{ primary() }}</p>
      }
    }
    @if (secondary() && secondary() !== primary()) {
      <em class="bh-secondary italic-display" [attr.lang]="otherLang()">{{ secondary() }}</em>
    }
  `,
  styles: [`
    :host {
      display: flex;
      flex-direction: column;
      gap: 6px;
    }
    :host(.bh-center) { align-items: center; text-align: center; }
    :host(.bh-center) .bh-secondary { text-align: center; }

    .bh-primary {
      margin: 0;
      font-family: var(--font-display);
      letter-spacing: -0.015em;
      line-height: 1.05;
      color: inherit;
    }

    /* Display scale — sans needs heavier weights than serif at large sizes */
    :host(.bh-h1) .bh-primary {
      font-size: clamp(2.4rem, 5.5vw, 4.6rem);
      font-weight: 800;
      letter-spacing: -0.03em;
    }
    :host(.bh-h2) .bh-primary {
      font-size: clamp(1.6rem, 3vw, 2.4rem);
      font-weight: 700;
      letter-spacing: -0.025em;
    }
    :host(.bh-h3) .bh-primary {
      font-size: clamp(1.2rem, 2vw, 1.6rem);
      font-weight: 600;
      letter-spacing: -0.018em;
    }

    /* The whispered secondary line — italic, smaller, faint */
    .bh-secondary {
      display: block;
      font-style: italic;
      font-family: var(--font-display);
      font-weight: 400;
      opacity: 0.55;
      letter-spacing: 0;
    }
    :host(.bh-h1) .bh-secondary {
      font-size: clamp(1rem, 1.8vw, 1.5rem);
      margin-top: 4px;
    }
    :host(.bh-h2) .bh-secondary {
      font-size: clamp(0.92rem, 1.4vw, 1.15rem);
      margin-top: 2px;
    }
    :host(.bh-h3) .bh-secondary {
      font-size: clamp(0.84rem, 1vw, 0.95rem);
      margin-top: 0;
    }

    /* Tone variants for use on dark hero vs light page bg */
    :host([data-tone='dark']) .bh-secondary { color: rgba(255, 255, 255, 0.7); opacity: 1; }
    :host([data-tone='accent']) .bh-secondary { color: var(--color-accent); opacity: 0.85; }

    @media (prefers-reduced-motion: no-preference) {
      .bh-primary, .bh-secondary {
        animation: bh-rise 700ms cubic-bezier(0.16, 1, 0.3, 1) both;
      }
      .bh-secondary { animation-delay: 120ms; --bh-target-opacity: 0.55; }
      :host([data-tone='dark']) .bh-secondary { --bh-target-opacity: 0.7; }
      @keyframes bh-rise {
        from { opacity: 0; transform: translateY(8px); }
        to   { opacity: var(--bh-target-opacity, 1); transform: translateY(0); }
      }
    }
  `],
})
export class BilingualHeadingComponent {
  private readonly translate = inject(TranslateService);
  private readonly locale = inject(LocaleService);

  /** i18n key path (dot-notation). When set, reads BOTH VI and EN translations. */
  readonly key = input<string>('');
  /** Literal bilingual text (overrides `key` if provided). */
  readonly text = input<{ vi: string; en: string } | null>(null);
  /** Heading semantic level. */
  readonly level = input<'h1' | 'h2' | 'h3' | 'plain'>('h2');
  /** Text alignment. */
  readonly align = input<'start' | 'center'>('start');
  /** Visual tone — affects secondary line color. */
  readonly tone = input<'default' | 'dark' | 'accent'>('default');

  /** Currently displayed (primary) language follows app locale. */
  private readonly primaryLang = computed(() => this.locale.currentLang());
  readonly otherLang = computed(() => (this.primaryLang() === 'vi' ? 'en' : 'vi'));

  readonly primary = computed(() => {
    const literal = this.text();
    if (literal) return literal[this.primaryLang()] ?? literal.vi;
    const k = this.key();
    if (!k) return '';
    return this.lookup(this.primaryLang(), k);
  });

  readonly secondary = computed(() => {
    const literal = this.text();
    if (literal) return literal[this.otherLang()] ?? '';
    const k = this.key();
    if (!k) return '';
    return this.lookup(this.otherLang(), k);
  });

  /** Walk the loaded translation map for the given language by dot-path. */
  private lookup(lang: string, dotPath: string): string {
    const map: any = (this.translate as any).translations?.[lang];
    if (!map) return '';
    return dotPath.split('.').reduce((acc: any, k) => acc?.[k], map) ?? '';
  }
}
