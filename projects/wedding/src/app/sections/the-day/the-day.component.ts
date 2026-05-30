import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { EventItem } from '../../wedding.config';

/**
 * "The Day" — two paper-card events (Lễ Vu Quy + Tiệc Cưới). Each card
 * shows a time, venue, address, dress code and a directions link. The
 * cards share a common letterpress treatment with a foil-stamped roman
 * numeral header.
 */
@Component({
  selector: 'app-the-day',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="day">
      <header class="day-head">
        <p class="eyebrow">Ngày hôm ấy</p>
        <h2 class="day-title script-display">The Day</h2>
        <p class="day-sub italic-display">— Chương trình ngày trọng đại —</p>
      </header>

      <div class="day-grid">
        @for (ev of events(); track ev.kind; let i = $index) {
          <article class="event-card" [class.event-reception]="ev.kind === 'reception'">
            <span class="event-roman" aria-hidden="true">{{ i === 0 ? 'I' : 'II' }}</span>

            <div class="event-floral" aria-hidden="true">
              <svg viewBox="0 0 80 30" fill="none" stroke="currentColor" stroke-width="0.8" stroke-linecap="round">
                <path d="M5 20 Q20 5 40 15 Q60 5 75 20"/>
                <circle cx="40" cy="14" r="4"/>
                <circle cx="40" cy="14" r="1.5" fill="currentColor"/>
                <ellipse cx="22" cy="12" rx="2.5" ry="5" transform="rotate(-30 22 12)"/>
                <ellipse cx="58" cy="12" rx="2.5" ry="5" transform="rotate(30 58 12)"/>
              </svg>
            </div>

            <h3 class="event-title">{{ ev.titleVi }}</h3>
            <p class="event-title-en italic-display">{{ ev.titleEn }}</p>

            <dl class="event-list">
              <div class="ev-row">
                <dt>Ngày</dt>
                <dd>{{ ev.dateLabel }}</dd>
              </div>
              <div class="ev-row">
                <dt>Giờ</dt>
                <dd>{{ ev.timeLabel }}</dd>
              </div>
              <div class="ev-row">
                <dt>Địa điểm</dt>
                <dd>
                  <strong>{{ ev.venue }}</strong>
                  <span class="ev-address">{{ ev.address }}</span>
                </dd>
              </div>
              @if (ev.dressCode) {
                <div class="ev-row">
                  <dt>Trang phục</dt>
                  <dd>{{ ev.dressCode }}</dd>
                </div>
              }
            </dl>

            <a class="ev-map" [href]="ev.mapsUrl" target="_blank" rel="noopener noreferrer">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M20 10c0 4.993-5.539 10.193-7.399 11.799a1 1 0 0 1-1.202 0C9.539 20.193 4 14.993 4 10a8 8 0 0 1 16 0"/>
                <circle cx="12" cy="10" r="3"/>
              </svg>
              <span>Mở Google Maps</span>
            </a>
          </article>
        }
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .day {
      padding: 96px 24px;
      background:
        radial-gradient(ellipse at 50% 0%, rgba(244, 201, 208, 0.25), transparent 55%),
        var(--cream);
    }

    .day-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 56px;
    }
    .day-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 14px 0;
    }
    .day-sub {
      color: var(--ink-soft);
      font-size: 1rem;
      margin: 0;
    }

    .day-grid {
      display: grid;
      grid-template-columns: repeat(2, 1fr);
      gap: 28px;
      max-width: 1080px;
      margin: 0 auto;
    }

    /* Event card — letterpressed paper with foil roman numeral */
    .event-card {
      position: relative;
      padding: 50px 36px 44px;
      background: var(--cream-soft);
      border: 1px solid rgba(184, 95, 119, 0.18);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm), inset 0 0 0 1px rgba(255, 255, 255, 0.5);
      text-align: center;
      color: var(--ink);
      transition: transform var(--duration) var(--ease-out), box-shadow var(--duration) var(--ease-out);
      overflow: hidden;
    }
    .event-card:hover {
      transform: translateY(-4px);
      box-shadow: var(--shadow);
    }

    /* Subtle paper edge — second border inset */
    .event-card::before {
      content: '';
      position: absolute;
      inset: 10px;
      border: 1px solid rgba(184, 95, 119, 0.08);
      border-radius: 12px;
      pointer-events: none;
    }

    /* Foil-stamped roman numeral, top-left */
    .event-roman {
      position: absolute;
      top: 22px;
      left: 28px;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.88rem;
      letter-spacing: 0.22em;
      color: var(--gold);
      font-weight: 500;
    }

    .event-floral {
      display: flex;
      justify-content: center;
      margin-bottom: 18px;
      color: var(--leaf);
      opacity: 0.7;
    }

    .event-title {
      font-family: var(--font-display);
      font-size: clamp(1.7rem, 3vw, 2.2rem);
      color: var(--burgundy);
      margin: 0;
      font-weight: 500;
      letter-spacing: -0.005em;
    }
    .event-title-en {
      font-size: 0.95rem;
      color: var(--ink-faint);
      margin: 4px 0 28px;
      letter-spacing: 0.04em;
    }

    .event-list {
      display: flex;
      flex-direction: column;
      gap: 12px;
      margin: 0 0 26px;
      text-align: left;
    }
    .ev-row {
      display: grid;
      grid-template-columns: 100px 1fr;
      gap: 18px;
      padding: 10px 0;
      border-bottom: 1px dotted rgba(184, 95, 119, 0.25);
    }
    .ev-row:last-child { border-bottom: none; }
    .ev-row dt {
      font-family: var(--font-body);
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      color: var(--rose-deep);
      margin: 0;
      font-weight: 500;
      padding-top: 2px;
    }
    .ev-row dd {
      margin: 0;
      font-size: 0.95rem;
      color: var(--ink);
      font-weight: 400;
    }
    .ev-row dd strong {
      display: block;
      font-weight: 500;
      color: var(--burgundy);
      margin-bottom: 4px;
    }
    .ev-address {
      display: block;
      font-size: 0.85rem;
      color: var(--ink-soft);
      font-style: italic;
    }

    .ev-map {
      display: inline-flex;
      align-items: center;
      gap: 8px;
      padding: 10px 20px;
      border: 1px solid var(--rose);
      border-radius: var(--radius-pill);
      color: var(--rose-deep);
      text-decoration: none;
      font-size: 0.85rem;
      letter-spacing: 0.04em;
      transition: background var(--duration), color var(--duration), gap var(--duration);
    }
    .ev-map:hover {
      background: var(--rose);
      color: #fff;
      gap: 12px;
    }

    @media (max-width: 820px) {
      .day-grid { grid-template-columns: 1fr; }
      .event-card { padding: 44px 24px 36px; }
      .ev-row { grid-template-columns: 88px 1fr; gap: 14px; }
    }
  `],
})
export class TheDayComponent {
  readonly events = input.required<EventItem[]>();
}
