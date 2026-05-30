import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { WeddingConfig } from '../../wedding.config';

@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (config(); as c) {
      <section class="hero">
        <!-- Decorative botanical corners (eucalyptus + peony sketch) -->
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

        <div class="hero-inner">
          <p class="hero-invite eyebrow">Trân trọng kính mời</p>
          <p class="hero-invite-en italic-display">— You are cordially invited —</p>

          <!-- Couple names in script with floating ampersand -->
          <h1 class="hero-names">
            <span class="hero-name">{{ c.bride.name }}</span>
            <span class="hero-amp" aria-hidden="true">&amp;</span>
            <span class="hero-name">{{ c.groom.name }}</span>
          </h1>

          @if (c.bride.family || c.groom.family) {
            <p class="hero-families italic-display">
              {{ c.bride.family }} <span>·</span> {{ c.groom.family }}
            </p>
          }

          <!-- Decorative hairline divider with center ornament -->
          <div class="hero-divider" aria-hidden="true">
            <span class="rule"></span>
            <span class="ornament">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none"
                   stroke="currentColor" stroke-width="1" stroke-linecap="round" stroke-linejoin="round">
                <path d="M12 20c0-4 2-6 4-7-2-1-4-2-4-5 0 3-2 4-4 5 2 1 4 3 4 7z"/>
              </svg>
            </span>
            <span class="rule"></span>
          </div>

          <p class="hero-date">
            <span class="date-day">14</span>
            <span class="date-middle">
              <span class="date-weekday">Chủ Nhật</span>
              <span class="date-month italic-display">Tháng Mười Hai</span>
            </span>
            <span class="date-year">2026</span>
          </p>

          <p class="hero-venue italic-display">
            Hà Nội · Việt Nam
          </p>
        </div>

        <!-- Soft scroll hint -->
        <div class="scroll-hint" aria-hidden="true">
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

    /* Decorative botanical corners — sketchy line drawing */
    .hero-corner {
      position: absolute;
      width: 200px;
      height: 200px;
      color: var(--leaf);
      opacity: 0.5;
      pointer-events: none;
    }
    .hero-corner-tl { top: 24px; left: 24px; }
    .hero-corner-br { bottom: 24px; right: 24px; }

    .hero-inner {
      position: relative;
      z-index: 1;
      text-align: center;
      max-width: 720px;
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

    /* Couple names — Great Vibes script, larger than life */
    .hero-names {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: clamp(16px, 4vw, 40px);
      flex-wrap: wrap;
      margin: 0;
      font-family: var(--font-script);
      font-size: clamp(4.5rem, 12vw, 9rem);
      font-weight: 400;
      line-height: 1;
      color: var(--burgundy);
    }
    .hero-name {
      animation: rise 900ms 160ms var(--ease-out) both;
    }
    .hero-name:nth-child(3) {
      animation-delay: 320ms;
    }
    .hero-amp {
      font-family: var(--font-script);
      color: var(--rose);
      font-size: 0.7em;
      transform: translateY(0.1em);
      animation: amp-pulse 4s ease-in-out infinite;
    }
    @keyframes amp-pulse {
      0%, 100% { transform: translateY(0.1em) scale(1); }
      50%      { transform: translateY(0.08em) scale(1.04); }
    }

    .hero-families {
      margin: 18px 0 30px;
      font-size: clamp(1rem, 1.6vw, 1.2rem);
      color: var(--ink-soft);
      letter-spacing: 0.04em;
      animation: rise 800ms 420ms var(--ease-out) both;
    }
    .hero-families span { margin: 0 10px; color: var(--gold); }

    /* Divider with center lotus ornament */
    .hero-divider {
      display: flex;
      align-items: center;
      justify-content: center;
      gap: 14px;
      max-width: 360px;
      margin: 0 auto 30px;
      color: var(--rose);
      animation: rise 800ms 520ms var(--ease-out) both;
    }
    .hero-divider .rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, currentColor 50%, transparent);
      opacity: 0.5;
    }

    /* Date — large display with weekday/month italic between */
    .hero-date {
      display: inline-flex;
      align-items: center;
      gap: clamp(18px, 4vw, 36px);
      margin: 0;
      font-family: var(--font-display);
      color: var(--burgundy);
      animation: rise 800ms 600ms var(--ease-out) both;
    }
    .date-day, .date-year {
      font-size: clamp(2.4rem, 5vw, 4rem);
      font-weight: 400;
      line-height: 1;
      letter-spacing: -0.02em;
      position: relative;
    }
    /* Hairline accent above each numeric */
    .date-day::before, .date-year::before {
      content: '';
      position: absolute;
      top: -10px;
      left: 50%;
      transform: translateX(-50%);
      width: 30px;
      height: 1px;
      background: var(--rose);
      opacity: 0.5;
    }
    .date-middle {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 2px;
    }
    .date-weekday {
      font-size: 0.78rem;
      letter-spacing: 0.32em;
      text-transform: uppercase;
      color: var(--rose-deep);
      font-family: var(--font-body);
      font-weight: 500;
    }
    .date-month {
      font-size: 1.1rem;
      color: var(--ink-soft);
      font-weight: 400;
    }

    .hero-venue {
      margin: 26px 0 0;
      font-size: 1rem;
      color: var(--rose-deep);
      font-weight: 400;
      letter-spacing: 0.04em;
      animation: rise 800ms 700ms var(--ease-out) both;
    }

    /* Scroll hint at bottom */
    .scroll-hint {
      position: absolute;
      bottom: 28px;
      left: 50%;
      transform: translateX(-50%);
      width: 1px;
      height: 40px;
      animation: scroll-pulse 2.4s ease-in-out infinite;
    }
    .scroll-line {
      display: block;
      width: 1px;
      height: 100%;
      background: linear-gradient(180deg, transparent, var(--rose));
    }
    @keyframes scroll-pulse {
      0%, 100% { opacity: 0.4; transform: translate(-50%, 0); }
      50%      { opacity: 0.9; transform: translate(-50%, 8px); }
    }

    @keyframes rise {
      from { opacity: 0; transform: translateY(14px); }
      to   { opacity: 1; transform: translateY(0); }
    }

    @media (max-width: 640px) {
      .hero-corner { width: 130px; height: 130px; }
      .hero-corner-tl { top: 12px; left: 12px; }
      .hero-corner-br { bottom: 12px; right: 12px; }
      .hero-date {
        flex-direction: column;
        gap: 14px;
      }
      .date-day::before, .date-year::before { top: -8px; width: 24px; }
    }
  `],
})
export class HeroComponent {
  readonly config = input.required<WeddingConfig>();
}
