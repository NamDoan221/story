import { ChangeDetectionStrategy, Component, computed, input } from '@angular/core';
import { JourneyConfig } from '../../journey.config';

/**
 * Hero — the atlas frontispiece. Big DM Serif Display name with a
 * hand-drawn compass rose to its left, a slanted handwritten birth-year
 * annotation, latitude/longitude grid lines as decoration, and a brief
 * intro paragraph below.
 *
 * Visual signature: the name is oversized (clamp 5–14rem) and tracks the
 * eye like an atlas title page. The compass rose breathes (subtle pulse).
 */
@Component({
  selector: 'app-hero',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    @if (config(); as c) {
      <section class="hero">
        <!-- Decorative latitude grid lines as background hint -->
        <div class="hero-grid" aria-hidden="true">
          <span class="grid-line" style="top: 28%;"></span>
          <span class="grid-line" style="top: 50%;"></span>
          <span class="grid-line" style="top: 72%;"></span>
          <span class="grid-line vert" style="left: 22%;"></span>
          <span class="grid-line vert" style="left: 78%;"></span>
        </div>

        <!-- Corner mark: chapter/folio number, like atlas marginalia -->
        <p class="hero-folio">
          <span class="numeric">Vol. I</span>
          <span class="folio-sep" aria-hidden="true">·</span>
          <span class="numeric">Atlas of a life</span>
        </p>

        <div class="hero-inner">
          <p class="eyebrow hero-eyebrow">{{ c.tagline.vi }}</p>
          <p class="hero-eyebrow-en">{{ c.tagline.en }}</p>

          <div class="hero-headline">
            <!-- Hand-drawn compass rose, small icon to the left of the name -->
            <span class="compass" aria-hidden="true">
              <svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
                <!-- Outer dotted ring -->
                <circle cx="50" cy="50" r="46" fill="none"
                        stroke="currentColor" stroke-width="0.8"
                        stroke-dasharray="1 2.5" opacity="0.6"/>
                <!-- Inner solid ring -->
                <circle cx="50" cy="50" r="38" fill="none"
                        stroke="currentColor" stroke-width="0.8" opacity="0.5"/>
                <!-- Four-point star (the rose) -->
                <path d="M50 6 L55 45 L94 50 L55 55 L50 94 L45 55 L6 50 L45 45 Z"
                      fill="currentColor" opacity="0.85"/>
                <!-- Diagonal cross spokes -->
                <path d="M22 22 L78 78 M78 22 L22 78"
                      stroke="currentColor" stroke-width="0.6" opacity="0.35"/>
                <!-- Cardinal letters -->
                <text x="50" y="14" text-anchor="middle" font-family="var(--font-mono, monospace)"
                      font-size="8" fill="currentColor" font-weight="500"
                      letter-spacing="0.2em">N</text>
                <text x="50" y="93" text-anchor="middle" font-family="var(--font-mono, monospace)"
                      font-size="8" fill="currentColor" font-weight="500"
                      letter-spacing="0.2em">S</text>
                <!-- Centre cap -->
                <circle cx="50" cy="50" r="3" fill="currentColor"/>
              </svg>
            </span>

            <h1 class="hero-name">
              <span class="name-word">{{ firstWord() }}</span>
              <span class="name-word name-word-last italic">{{ lastWord() }}</span>
            </h1>
          </div>

          <!-- Hand-written birth-year annotation, slanted across the name -->
          <span class="hero-annotation handwritten" aria-hidden="true">
            <svg class="annotation-line" viewBox="0 0 120 30" preserveAspectRatio="none" aria-hidden="true">
              <path d="M2 22 Q40 4 118 14" fill="none"
                    stroke="currentColor" stroke-width="0.8" opacity="0.5"
                    stroke-linecap="round"/>
            </svg>
            <span class="annot-text">est. <span class="numeric">{{ c.birthYear }}</span></span>
          </span>

          <p class="hero-intro">{{ c.intro }}</p>

          <!-- Bottom marker: present-day timestamp like a journal date -->
          <p class="hero-date">
            <span class="date-rule" aria-hidden="true"></span>
            <span class="date-label numeric">{{ todayLabel() }}</span>
          </p>
        </div>

        <!-- Scroll hint -->
        <div class="scroll-hint" aria-hidden="true">
          <span class="hint-label handwritten">lật trang</span>
          <span class="hint-line"></span>
        </div>
      </section>
    }
  `,
  styles: [`
    :host { display: block; }

    .hero {
      position: relative;
      min-height: 100vh;
      padding: 80px 48px 100px;
      background:
        radial-gradient(ellipse at 25% 15%, rgba(184, 144, 72, 0.10), transparent 55%),
        radial-gradient(ellipse at 80% 85%, rgba(122, 74, 44, 0.08), transparent 55%),
        var(--paper);
      overflow: hidden;
      display: flex;
      flex-direction: column;
      justify-content: center;
    }

    /* Decorative latitude / longitude grid in the background */
    .hero-grid {
      position: absolute;
      inset: 60px;
      pointer-events: none;
    }
    .grid-line {
      position: absolute;
      left: 0; right: 0;
      height: 1px;
      background-image:
        linear-gradient(90deg,
          transparent 0%,
          rgba(122, 74, 44, 0.18) 12%,
          rgba(122, 74, 44, 0.18) 88%,
          transparent 100%);
    }
    .grid-line.vert {
      top: 0; bottom: 0; left: auto; right: auto;
      width: 1px; height: auto;
      background-image:
        linear-gradient(180deg,
          transparent 0%,
          rgba(122, 74, 44, 0.14) 10%,
          rgba(122, 74, 44, 0.14) 90%,
          transparent 100%);
    }

    /* Corner folio mark — top left like an atlas page */
    .hero-folio {
      position: absolute;
      top: 32px;
      left: 48px;
      margin: 0;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      font-size: 0.74rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: var(--rust);
    }
    .folio-sep { opacity: 0.5; }

    .hero-inner {
      position: relative;
      z-index: 1;
      max-width: 1180px;
      margin: 0 auto;
      width: 100%;
    }

    .hero-eyebrow {
      margin: 0 0 4px;
      color: var(--rust);
    }
    .hero-eyebrow-en {
      margin: 0 0 36px;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.1rem;
      color: var(--ink-faint);
    }

    /* The headline block — compass + name side-by-side */
    .hero-headline {
      display: flex;
      align-items: center;
      gap: clamp(20px, 4vw, 60px);
      position: relative;
    }

    .compass {
      flex-shrink: 0;
      width: clamp(80px, 12vw, 160px);
      height: clamp(80px, 12vw, 160px);
      color: var(--rust);
      animation: compass-breathe 6s ease-in-out infinite;
    }
    .compass svg { width: 100%; height: 100%; }
    @keyframes compass-breathe {
      0%, 100% { transform: rotate(0deg) scale(1); }
      50%      { transform: rotate(4deg) scale(1.02); }
    }

    /* Name — oversized DM Serif Display, broken into two words for layout
       freedom. Second word italic for editorial contrast. */
    .hero-name {
      margin: 0;
      font-family: var(--font-display);
      font-size: clamp(3.8rem, 14vw, 11rem);
      font-weight: 400;
      line-height: 0.92;
      letter-spacing: -0.025em;
      color: var(--ink);
      display: flex;
      flex-direction: column;
      gap: 0.04em;
    }
    .name-word {
      display: block;
    }
    .name-word-last {
      font-style: italic;
      color: var(--rust);
      margin-left: clamp(20px, 6vw, 80px);  /* offset like editorial layout */
    }

    /* Hand-written birth-year annotation, slanted */
    .hero-annotation {
      position: absolute;
      top: clamp(20px, 3vw, 60px);
      right: clamp(40px, 8vw, 120px);
      color: var(--gold-deep);
      font-size: clamp(1.2rem, 2.4vw, 2rem);
      transform: rotate(-8deg);
      pointer-events: none;
      display: flex;
      flex-direction: column;
      align-items: flex-end;
      gap: 2px;
    }
    .annotation-line {
      width: 90px;
      height: 22px;
    }
    .annot-text {
      color: var(--gold-deep);
    }
    .annot-text .numeric {
      font-family: var(--font-hand);  /* keep mono digits, but in hand style */
      font-size: 1em;
    }

    .hero-intro {
      margin: 56px 0 0;
      max-width: 620px;
      font-size: 1.04rem;
      line-height: 1.75;
      color: var(--ink-soft);
    }

    /* Journal date mark at bottom of hero */
    .hero-date {
      display: flex;
      align-items: center;
      gap: 16px;
      margin: 80px 0 0;
      max-width: 480px;
    }
    .date-rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, var(--rust), transparent);
      opacity: 0.6;
    }
    .date-label {
      font-size: 0.78rem;
      letter-spacing: 0.18em;
      color: var(--rust);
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
      color: var(--rust);
      opacity: 0.7;
    }
    .hint-label {
      font-size: 1.2rem;
      transform: rotate(-4deg);
    }
    .hint-line {
      width: 1px;
      height: 28px;
      background: var(--rust);
      animation: hint-pulse 2.4s ease-in-out infinite;
    }
    @keyframes hint-pulse {
      0%, 100% { transform: scaleY(0.6); opacity: 0.4; }
      50%      { transform: scaleY(1); opacity: 0.9; }
    }

    /* Staggered reveal on load */
    @media (prefers-reduced-motion: no-preference) {
      .hero-eyebrow, .hero-eyebrow-en, .hero-name, .hero-annotation,
      .hero-intro, .hero-date {
        animation: rise 700ms var(--ease-out) both;
      }
      .hero-eyebrow-en  { animation-delay: 80ms; }
      .hero-name        { animation-delay: 200ms; }
      .hero-annotation  { animation-delay: 600ms; }
      .hero-intro       { animation-delay: 380ms; }
      .hero-date        { animation-delay: 480ms; }
      @keyframes rise {
        from { opacity: 0; transform: translateY(14px); }
        to   { opacity: 1; transform: translateY(0); }
      }
    }

    @media (max-width: 720px) {
      .hero { padding: 64px 24px 80px; }
      .hero-folio { top: 20px; left: 24px; }
      .hero-headline { flex-direction: column; align-items: flex-start; gap: 16px; }
      .compass { width: 72px; height: 72px; }
      .name-word-last { margin-left: 0; }
      .hero-annotation { right: 24px; top: 14px; }
      .scroll-hint { right: 24px; bottom: 18px; }
    }
  `],
})
export class HeroComponent {
  readonly config = input.required<JourneyConfig>();

  /** Split the name so we can style the family-name and given-name distinctly. */
  readonly firstWord = computed(() => {
    const parts = this.config().name.split(' ');
    return parts.slice(0, -1).join(' ') || this.config().name;
  });
  readonly lastWord = computed(() => {
    const parts = this.config().name.split(' ');
    return parts.length > 1 ? parts[parts.length - 1] : '';
  });

  /** "Hôm nay · DD.MM.YYYY" formatted like a journal date stamp. */
  todayLabel(): string {
    const d = new Date();
    return `Hôm nay · ${String(d.getDate()).padStart(2, '0')}.${String(d.getMonth() + 1).padStart(2, '0')}.${d.getFullYear()}`;
  }
}
