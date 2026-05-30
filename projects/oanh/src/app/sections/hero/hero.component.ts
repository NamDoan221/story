import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { OanhConfig } from '../../oanh.config';

/**
 * Hero — the frontispiece of Kim Oanh's journal.
 *
 * Visual signature: the name in Great Vibes script at huge size (matches
 * wedding aesthetic), surrounded by botanical SVG corners (peony + leaves),
 * with hometown + birth year handwritten as a journal stamp.
 */
@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (config(); as c) {
      <section class="hero">
        <!-- Botanical line-art corners (peony + eucalyptus, same family as wedding hero) -->
        <svg class="hero-corner hero-corner-tl" viewBox="0 0 160 160" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round">
            <path d="M10 80 Q40 30 90 20 M30 60 Q50 50 70 50 M50 40 Q60 35 75 38" opacity="0.8"/>
            <ellipse cx="40" cy="55" rx="5" ry="9" transform="rotate(-30 40 55)"/>
            <ellipse cx="60" cy="40" rx="5" ry="9" transform="rotate(-50 60 40)"/>
            <ellipse cx="80" cy="28" rx="5" ry="9" transform="rotate(-65 80 28)"/>
            <circle cx="100" cy="22" r="9" stroke-width="1.2"/>
            <circle cx="100" cy="22" r="5"/>
            <circle cx="100" cy="22" r="2" fill="currentColor"/>
          </g>
        </svg>
        <svg class="hero-corner hero-corner-br" viewBox="0 0 160 160" aria-hidden="true">
          <g fill="none" stroke="currentColor" stroke-width="1" stroke-linecap="round">
            <path d="M150 80 Q120 130 70 140 M130 100 Q110 110 90 110 M110 120 Q100 125 85 122" opacity="0.8"/>
            <ellipse cx="120" cy="105" rx="5" ry="9" transform="rotate(150 120 105)"/>
            <ellipse cx="100" cy="120" rx="5" ry="9" transform="rotate(130 100 120)"/>
            <ellipse cx="80" cy="132" rx="5" ry="9" transform="rotate(115 80 132)"/>
            <circle cx="60" cy="138" r="9" stroke-width="1.2"/>
            <circle cx="60" cy="138" r="5"/>
            <circle cx="60" cy="138" r="2" fill="currentColor"/>
          </g>
        </svg>

        <!-- Folio mark at top-left like an open book -->
        <p class="hero-folio">
          <span>Vol. I</span>
          <span class="folio-sep" aria-hidden="true">·</span>
          <span>Personal journal</span>
        </p>

        <div class="hero-inner">
          <p class="hero-invite eyebrow">{{ c.tagline.vi }}</p>
          <p class="hero-invite-en italic-display">— {{ c.tagline.en }} —</p>

          <h1 class="hero-name script-display">{{ c.name }}</h1>

          <!-- Decorative hairline divider with center floral ornament -->
          <div class="hero-divider" aria-hidden="true">
            <span class="rule"></span>
            <span class="ornament">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                <circle cx="12" cy="12" r="3" fill="currentColor" opacity="0.5"/>
                <ellipse cx="12" cy="4" rx="2.5" ry="5"/>
                <ellipse cx="20" cy="12" rx="5" ry="2.5"/>
                <ellipse cx="12" cy="20" rx="2.5" ry="5"/>
                <ellipse cx="4" cy="12" rx="5" ry="2.5"/>
              </svg>
            </span>
            <span class="rule"></span>
          </div>

          <!-- Birth-year stamp + hometown -->
          <p class="hero-stamp">
            <span class="stamp-label">EST.</span>
            <span class="stamp-year">{{ c.birthYear }}</span>
            <span class="stamp-sep" aria-hidden="true">·</span>
            <span class="stamp-place">{{ c.hometown.commune }}, {{ c.hometown.province }}</span>
          </p>

          <!-- Hand-written annotation slanted, like a journal note -->
          <span class="hero-annotation handwritten" aria-hidden="true">
            <svg class="annotation-line" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 22 Q40 4 118 14" fill="none"
                    stroke="currentColor" stroke-width="0.8" opacity="0.5"
                    stroke-linecap="round"/>
            </svg>
            <span class="annot-text">{{ c.intro.split('—')[0].trim() }}…</span>
          </span>

          <!-- Bottom mark: present-day journal date -->
          <p class="hero-date">
            <span class="date-rule" aria-hidden="true"></span>
            <span class="date-label">{{ todayLabel() }}</span>
          </p>
        </div>

        <!-- Scroll hint -->
        <div class="scroll-hint" aria-hidden="true">
          <span class="hint-label handwritten">lật trang</span>
          <span class="scroll-line"></span>
        </div>
      </section>
    }
  `,
  styles: [`
    :host { display: block; }

    .hero {
      position: relative;
      min-height: 100vh;
      display: flex;
      align-items: center;
      justify-content: center;
      padding: 80px 24px;
      overflow: hidden;
      background:
        radial-gradient(ellipse at 30% 20%, rgba(244, 201, 208, 0.45), transparent 55%),
        radial-gradient(ellipse at 75% 80%, rgba(216, 138, 152, 0.18), transparent 55%),
        linear-gradient(180deg, var(--cream) 0%, var(--cream-deep) 100%);
    }

    /* Botanical corner art — sketchy peony + eucalyptus */
    .hero-corner {
      position: absolute;
      width: 200px;
      height: 200px;
      color: var(--leaf);
      opacity: 0.55;
      pointer-events: none;
    }
    .hero-corner-tl { top: 24px; left: 24px; }
    .hero-corner-br { bottom: 24px; right: 24px; }

    /* Folio top mark */
    .hero-folio {
      position: absolute;
      top: 36px;
      left: 48px;
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.7rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--rose-deep);
    }
    .folio-sep { opacity: 0.5; }

    .hero-inner {
      position: relative;
      z-index: 1;
      text-align: center;
      max-width: 820px;
    }

    .hero-invite {
      margin: 0 0 4px;
      animation: rise 700ms var(--ease-out) both;
    }
    .hero-invite-en {
      font-size: 0.95rem;
      color: var(--ink-soft);
      margin: 0 0 32px;
      letter-spacing: 0.04em;
      animation: rise 700ms 80ms var(--ease-out) both;
    }

    .hero-name {
      margin: 0;
      font-size: clamp(5rem, 14vw, 11rem);
      line-height: 0.95;
      color: var(--burgundy);
      animation: rise 900ms 160ms var(--ease-out) both;
    }

    /* Divider with center 4-petal ornament */
    .hero-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      max-width: 360px;
      margin: 28px auto 22px;
      color: var(--rose);
      animation: rise 800ms 360ms var(--ease-out) both;
    }
    .hero-divider .rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, currentColor 50%, transparent);
      opacity: 0.5;
    }

    /* Stamp line — est. year + hometown */
    .hero-stamp {
      display: inline-flex;
      align-items: baseline;
      gap: 12px;
      margin: 0 0 20px;
      flex-wrap: wrap;
      justify-content: center;
      animation: rise 800ms 440ms var(--ease-out) both;
    }
    .stamp-label {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.72rem;
      letter-spacing: 0.3em;
      color: var(--rose-deep);
    }
    .stamp-year {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.6rem;
      color: var(--burgundy);
      font-variant-numeric: tabular-nums;
    }
    .stamp-sep { color: var(--rose); opacity: 0.6; }
    .stamp-place {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      color: var(--ink-soft);
    }

    /* Handwritten note slanted top-right */
    .hero-annotation {
      position: absolute;
      top: clamp(20px, 3vw, 60px);
      right: clamp(40px, 8vw, 120px);
      color: var(--gold-deep);
      font-size: clamp(1.05rem, 2vw, 1.6rem);
      transform: rotate(-7deg);
      pointer-events: none;
      max-width: 280px;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
      text-align: right;
      animation: rise 800ms 700ms var(--ease-out) both;
    }
    .annotation-line { width: 90px; height: 22px; }
    .annot-text {
      color: var(--gold-deep);
      line-height: 1.2;
    }

    /* Journal date mark at bottom of hero */
    .hero-date {
      display: flex;
      align-items: center;
      gap: 16px;
      margin: 60px auto 0;
      max-width: 480px;
      animation: rise 800ms 540ms var(--ease-out) both;
    }
    .date-rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, var(--rose), transparent);
      opacity: 0.6;
    }
    .date-label {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.78rem;
      letter-spacing: 0.18em;
      color: var(--rose-deep);
      text-transform: uppercase;
    }

    /* Scroll hint, bottom-right */
    .scroll-hint {
      position: absolute;
      bottom: 28px;
      right: 48px;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      color: var(--rose);
      opacity: 0.7;
    }
    .hint-label {
      font-size: 1.2rem;
      transform: rotate(-4deg);
    }
    .scroll-line {
      width: 1px;
      height: 28px;
      background: var(--rose);
      animation: hint-pulse 2.4s ease-in-out infinite;
    }
    @keyframes hint-pulse {
      0%, 100% { transform: scaleY(0.6); opacity: 0.4; }
      50%      { transform: scaleY(1); opacity: 0.9; }
    }

    @keyframes rise {
      from { opacity: 0; transform: translateY(14px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 720px) {
      .hero-corner { width: 130px; height: 130px; }
      .hero-corner-tl { top: 12px; left: 12px; }
      .hero-corner-br { bottom: 12px; right: 12px; }
      .hero-folio { top: 20px; left: 24px; }
      .hero-annotation { right: 24px; top: 14px; }
      .scroll-hint { right: 24px; bottom: 18px; }
    }
  `],
})
export class HeroComponent {
  readonly config = input.required<OanhConfig>();

  todayLabel(): string {
    const d = new Date();
    return `Hôm nay · ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  }
}
