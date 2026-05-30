import {
  ChangeDetectionStrategy, Component, computed, input, signal, OnInit, OnDestroy,
} from '@angular/core';

/**
 * Live countdown to the wedding date. Updates every second.
 * Renders 4 boxes: days, hours, minutes, seconds — with bilingual VI / EN labels.
 */
@Component({
  selector: 'app-countdown',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="countdown">
      <div class="cd-inner">
        <p class="eyebrow">Còn lại</p>
        <p class="cd-sub italic-display">— Until the great day —</p>

        @if (!isPast()) {
          <ol class="cd-grid">
            <li class="cd-box">
              <span class="cd-num">{{ pad(diff().days) }}</span>
              <span class="cd-lbl">Ngày <em class="italic-display">days</em></span>
            </li>
            <li class="cd-sep" aria-hidden="true">:</li>
            <li class="cd-box">
              <span class="cd-num">{{ pad(diff().hours) }}</span>
              <span class="cd-lbl">Giờ <em class="italic-display">hours</em></span>
            </li>
            <li class="cd-sep" aria-hidden="true">:</li>
            <li class="cd-box">
              <span class="cd-num">{{ pad(diff().minutes) }}</span>
              <span class="cd-lbl">Phút <em class="italic-display">min</em></span>
            </li>
            <li class="cd-sep" aria-hidden="true">:</li>
            <li class="cd-box">
              <span class="cd-num">{{ pad(diff().seconds) }}</span>
              <span class="cd-lbl">Giây <em class="italic-display">sec</em></span>
            </li>
          </ol>
        } @else {
          <p class="cd-happy">
            <span class="script-display">Hạnh phúc</span>
            <em class="italic-display">— A new chapter begins —</em>
          </p>
        }
      </div>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .countdown {
      padding: 88px 24px;
      background: var(--cream);
      position: relative;
    }
    .countdown::before, .countdown::after {
      content: '';
      position: absolute;
      left: 50%;
      transform: translateX(-50%);
      width: min(360px, 60%);
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--rose), transparent);
      opacity: 0.4;
    }
    .countdown::before { top: 36px; }
    .countdown::after  { bottom: 36px; }

    .cd-inner {
      max-width: 760px;
      margin: 0 auto;
      text-align: center;
    }

    .cd-sub {
      font-size: 0.98rem;
      color: var(--ink-soft);
      margin: 4px 0 30px;
    }

    .cd-grid {
      display: inline-flex;
      align-items: stretch;
      gap: 8px;
      list-style: none;
      padding: 0;
      margin: 0;
    }

    .cd-box {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 8px;
      min-width: 96px;
      padding: 18px 14px;
      background: var(--cream-soft);
      border: 1px solid rgba(184, 95, 119, 0.18);
      border-radius: var(--radius);
      box-shadow: inset 0 -2px 0 rgba(184, 95, 119, 0.06);
    }

    .cd-num {
      font-family: var(--font-display);
      font-size: clamp(2.4rem, 5vw, 3.6rem);
      font-weight: 500;
      line-height: 1;
      color: var(--burgundy);
      font-feature-settings: 'tnum' 1, 'lnum' 1;
      font-variant-numeric: tabular-nums;
      letter-spacing: -0.02em;
    }

    .cd-lbl {
      font-size: 0.72rem;
      text-transform: uppercase;
      letter-spacing: 0.22em;
      color: var(--rose-deep);
      font-weight: 500;
    }
    .cd-lbl em {
      display: block;
      text-transform: none;
      letter-spacing: 0;
      font-size: 0.88rem;
      color: var(--ink-faint);
      margin-top: 2px;
      font-style: italic;
      font-weight: 400;
    }

    .cd-sep {
      align-self: center;
      font-family: var(--font-display);
      font-size: clamp(2rem, 4vw, 2.6rem);
      color: var(--rose);
      opacity: 0.4;
      transform: translateY(-12px);
    }

    .cd-happy {
      margin: 20px 0 0;
    }
    .cd-happy .script-display {
      display: block;
      font-size: clamp(3rem, 8vw, 5rem);
      color: var(--burgundy);
      margin-bottom: 8px;
    }
    .cd-happy em {
      font-size: 1.05rem;
      color: var(--ink-soft);
    }

    @media (max-width: 640px) {
      .cd-grid { flex-wrap: wrap; justify-content: center; gap: 6px; }
      .cd-box { min-width: 72px; padding: 14px 10px; }
      .cd-sep { display: none; }
    }
  `],
})
export class CountdownComponent implements OnInit, OnDestroy {
  readonly date = input.required<string>();

  private readonly now = signal(Date.now());
  private timer?: ReturnType<typeof setInterval>;

  readonly diff = computed(() => {
    const target = new Date(this.date()).getTime();
    const ms = Math.max(0, target - this.now());
    const seconds = Math.floor((ms / 1000) % 60);
    const minutes = Math.floor((ms / 1000 / 60) % 60);
    const hours = Math.floor((ms / 1000 / 60 / 60) % 24);
    const days = Math.floor(ms / 1000 / 60 / 60 / 24);
    return { days, hours, minutes, seconds };
  });

  readonly isPast = computed(() =>
    Date.now() >= new Date(this.date()).getTime()
  );

  ngOnInit(): void {
    this.timer = setInterval(() => this.now.set(Date.now()), 1000);
  }

  ngOnDestroy(): void {
    if (this.timer) clearInterval(this.timer);
  }

  pad(n: number): string {
    return n.toString().padStart(2, '0');
  }
}
