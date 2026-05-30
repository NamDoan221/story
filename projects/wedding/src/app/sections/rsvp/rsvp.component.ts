import { ChangeDetectionStrategy, Component, computed, effect, signal } from '@angular/core';
import { FormsModule } from '@angular/forms';

interface RsvpForm {
  name: string;
  attending: 'yes' | 'no' | '';
  guests: number;
  attendsCeremony: boolean;
  attendsReception: boolean;
  message: string;
}

interface Wish {
  id: string;
  name: string;
  message: string;
  attending: 'yes' | 'no' | '';
  createdAt: number;
}

const WISHES_KEY = 'wedding-wishes-v1';

@Component({
  selector: 'app-rsvp',
  standalone: true,
  imports: [FormsModule],
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="rsvp">
      <header class="rsvp-head">
        <p class="eyebrow">Xác nhận tham dự</p>
        <h2 class="rsvp-title script-display">RSVP</h2>
        <p class="rsvp-sub italic-display">— Sự hiện diện của bạn là món quà quý giá nhất —</p>
      </header>

      <div class="rsvp-card">
        @if (justSent()) {
          <div class="rsvp-success">
            <svg width="56" height="56" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
              <path d="M20 6 9 17l-5-5"/>
            </svg>
            <h3 class="script-display">Cảm ơn bạn</h3>
            <p class="italic-display">— We've received your reply with love —</p>
            <p class="success-detail">Lời chúc của bạn đã được thêm vào trang bên dưới.</p>
            <button type="button" class="success-again" (click)="resetForm()">
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                <path d="M3 12a9 9 0 1 0 9-9"/><polyline points="3 4 3 12 11 12"/>
              </svg>
              Gửi lời chúc khác
            </button>
          </div>
        } @else {
          <form class="rsvp-form" (ngSubmit)="onSubmit()">
            <label class="field">
              <span class="field-label">Họ và tên <em>· Full name</em></span>
              <input
                type="text"
                required
                [(ngModel)]="form.name"
                name="name"
                placeholder="Nguyễn Văn A"
              />
            </label>

            <fieldset class="field field-radio">
              <legend class="field-label">Bạn có tham dự không? <em>· Will you attend?</em></legend>
              <div class="radio-row">
                <label class="radio-pill" [class.active]="form.attending === 'yes'">
                  <input type="radio" name="attending" value="yes" [(ngModel)]="form.attending" required />
                  <span>Có, tôi sẽ đến</span>
                  <em>Joyfully accept</em>
                </label>
                <label class="radio-pill radio-pill-decline" [class.active]="form.attending === 'no'">
                  <input type="radio" name="attending" value="no" [(ngModel)]="form.attending" />
                  <span>Tiếc rằng không thể</span>
                  <em>Regretfully decline</em>
                </label>
              </div>
            </fieldset>

            @if (form.attending === 'yes') {
              <div class="extra-fields">
                <label class="field field-small">
                  <span class="field-label">Số khách đi cùng <em>· Guests</em></span>
                  <input
                    type="number"
                    min="1"
                    max="6"
                    [(ngModel)]="form.guests"
                    name="guests"
                  />
                </label>

                <fieldset class="field field-checks">
                  <legend class="field-label">Sẽ tham dự buổi nào? <em>· Which events?</em></legend>
                  <label class="check-row">
                    <input type="checkbox" [(ngModel)]="form.attendsCeremony" name="ceremony" />
                    <span class="check-box" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 6 9 17l-5-5"/>
                      </svg>
                    </span>
                    <span>Lễ Vu Quy <em class="italic-display">(09:00)</em></span>
                  </label>
                  <label class="check-row">
                    <input type="checkbox" [(ngModel)]="form.attendsReception" name="reception" />
                    <span class="check-box" aria-hidden="true">
                      <svg viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                        <path d="M20 6 9 17l-5-5"/>
                      </svg>
                    </span>
                    <span>Tiệc Cưới <em class="italic-display">(18:00)</em></span>
                  </label>
                </fieldset>
              </div>
            }

            <label class="field">
              <span class="field-label">Lời chúc <em>· A note for the couple</em></span>
              <textarea
                rows="3"
                [(ngModel)]="form.message"
                name="message"
                placeholder="Gửi đôi lời chúc đến hai bạn..."
              ></textarea>
            </label>

            <button type="submit" class="rsvp-submit">
              Gửi lời hồi đáp
              <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                   stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                <path d="M5 12h14"/><path d="m12 5 7 7-7 7"/>
              </svg>
            </button>
          </form>
        }
      </div>

      <!-- Wishes wall — appears once at least one message has been sent -->
      @if (visibleWishes().length > 0) {
        <div class="wishes-wall">
          <header class="wall-head">
            <span class="wall-rule" aria-hidden="true"></span>
            <p class="wall-eyebrow">
              <span class="we-vi">Lời chúc từ khách mời</span>
              <em class="we-en italic-display">— Wishes from our guests —</em>
            </p>
            <span class="wall-count">
              <span class="numeric">{{ visibleWishes().length }}</span>
              lời chúc
            </span>
          </header>

          @if (isMarquee()) {
            <!-- More than 4 wishes → infinite horizontal scroll (L→R). The
                 list is duplicated so the loop wraps seamlessly. Hover/touch
                 pauses; prefers-reduced-motion falls back to a static
                 horizontal scrollbar. -->
            <div
              class="wishes-marquee"
              [style.--marquee-duration]="marqueeDuration()"
            >
              <div class="wishes-track">
                <ul class="wishes-set">
                  @for (w of visibleWishes(); track w.id) {
                    <li class="wish" [class.wish-fresh]="w.id === freshId()">
                      <span class="wish-quote" aria-hidden="true">“</span>
                      <p class="wish-text">{{ w.message }}</p>
                      <footer class="wish-foot">
                        <span class="wish-name">— {{ w.name }}</span>
                        <span class="wish-time italic-display">{{ formatTime(w.createdAt) }}</span>
                        @if (w.attending === 'yes') {
                          <span class="wish-attending" title="Sẽ tham dự">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                              <path d="M20 6 9 17l-5-5"/>
                            </svg>
                            Sẽ đến
                          </span>
                        }
                      </footer>
                    </li>
                  }
                </ul>
                <ul class="wishes-set" aria-hidden="true">
                  @for (w of visibleWishes(); track w.id + '-dup') {
                    <li class="wish">
                      <span class="wish-quote" aria-hidden="true">“</span>
                      <p class="wish-text">{{ w.message }}</p>
                      <footer class="wish-foot">
                        <span class="wish-name">— {{ w.name }}</span>
                        <span class="wish-time italic-display">{{ formatTime(w.createdAt) }}</span>
                        @if (w.attending === 'yes') {
                          <span class="wish-attending">
                            <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                                 stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round">
                              <path d="M20 6 9 17l-5-5"/>
                            </svg>
                            Sẽ đến
                          </span>
                        }
                      </footer>
                    </li>
                  }
                </ul>
              </div>
            </div>
          } @else {
            <!-- 1–4 wishes → static grid, max 3 per row (4 wraps to 3+1) -->
            <ul class="wishes-list">
              @for (w of visibleWishes(); track w.id) {
                <li class="wish" [class.wish-fresh]="w.id === freshId()">
                  <span class="wish-quote" aria-hidden="true">“</span>
                  <p class="wish-text">{{ w.message }}</p>
                  <footer class="wish-foot">
                    <span class="wish-name">— {{ w.name }}</span>
                    <span class="wish-time italic-display">{{ formatTime(w.createdAt) }}</span>
                    @if (w.attending === 'yes') {
                      <span class="wish-attending" title="Sẽ tham dự">
                        <svg width="11" height="11" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                             stroke-width="2.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">
                          <path d="M20 6 9 17l-5-5"/>
                        </svg>
                        Sẽ đến
                      </span>
                    }
                  </footer>
                </li>
              }
            </ul>
          }
        </div>
      }
    </section>
  `,
  styles: [`
    :host { display: block; }

    .rsvp {
      padding: 96px 24px;
      background: linear-gradient(180deg, var(--cream) 0%, var(--cream-deep) 100%);
    }

    .rsvp-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 48px;
    }
    .rsvp-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 14px 0;
    }
    .rsvp-sub {
      color: var(--ink-soft);
      margin: 0;
    }

    .rsvp-card {
      max-width: 600px;
      margin: 0 auto;
      padding: 44px 40px;
      background: var(--cream-soft);
      border: 1px solid rgba(184, 95, 119, 0.2);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow);
      position: relative;
    }
    .rsvp-card::before {
      content: '';
      position: absolute;
      inset: 10px;
      border: 1px solid rgba(184, 95, 119, 0.08);
      border-radius: 12px;
      pointer-events: none;
    }

    .rsvp-form {
      display: flex;
      flex-direction: column;
      gap: 22px;
      position: relative;
    }

    .field {
      display: flex;
      flex-direction: column;
      gap: 8px;
    }
    .field-small { max-width: 140px; }

    .field-label {
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.2em;
      color: var(--rose-deep);
      font-weight: 500;
    }
    .field-label em {
      text-transform: none;
      letter-spacing: 0;
      font-size: 0.86rem;
      color: var(--ink-faint);
      font-style: italic;
      margin-left: 4px;
      font-weight: 400;
    }

    .field input[type="text"],
    .field input[type="number"],
    .field textarea {
      padding: 12px 16px;
      border: 1px solid rgba(184, 95, 119, 0.25);
      border-radius: var(--radius);
      background: var(--cream);
      font-size: 0.96rem;
      color: var(--ink);
      outline: none;
      transition: border-color var(--duration), background var(--duration);
      font-family: inherit;
    }
    .field input:focus,
    .field textarea:focus {
      border-color: var(--rose);
      background: #fff;
    }
    .field textarea { resize: vertical; min-height: 76px; }

    /* Radio pills — large attendance choice */
    .field-radio { border: none; padding: 0; margin: 0; }
    .radio-row {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 10px;
    }
    .radio-pill {
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 4px;
      padding: 18px 14px;
      border: 1.5px solid rgba(184, 95, 119, 0.3);
      border-radius: var(--radius);
      background: var(--cream);
      cursor: pointer;
      transition: all var(--duration);
      text-align: center;
    }
    .radio-pill input { position: absolute; opacity: 0; pointer-events: none; }
    .radio-pill span {
      font-family: var(--font-display);
      font-size: 1.05rem;
      color: var(--burgundy);
      font-weight: 500;
    }
    .radio-pill em {
      font-style: italic;
      font-size: 0.82rem;
      color: var(--ink-faint);
    }
    .radio-pill:hover {
      border-color: var(--rose);
      background: #fff;
    }
    .radio-pill.active {
      background: var(--rose);
      border-color: var(--rose);
    }
    .radio-pill.active span,
    .radio-pill.active em { color: #fff; }
    .radio-pill-decline.active {
      background: var(--ink-soft);
      border-color: var(--ink-soft);
    }

    .extra-fields {
      display: flex;
      flex-direction: column;
      gap: 22px;
      animation: slide-in var(--duration-slow) var(--ease-out) both;
    }
    @keyframes slide-in {
      from { opacity: 0; max-height: 0; transform: translateY(-8px); }
      to   { opacity: 1; max-height: 600px; transform: translateY(0); }
    }

    .field-checks { border: none; padding: 0; margin: 0; }
    .check-row {
      display: flex;
      align-items: center;
      gap: 12px;
      padding: 8px 0;
      cursor: pointer;
      user-select: none;
    }
    .check-row input {
      position: absolute;
      opacity: 0;
      pointer-events: none;
      width: 0;
      height: 0;
    }
    .check-box {
      display: inline-flex;
      align-items: center;
      justify-content: center;
      width: 22px;
      height: 22px;
      border: 1.5px solid var(--rose);
      border-radius: 5px;
      color: transparent;
      background: var(--cream);
      transition: background var(--duration), color var(--duration);
      flex-shrink: 0;
    }
    .check-row input:checked + .check-box {
      background: var(--rose);
      color: #fff;
    }
    .check-row > span:last-child {
      font-size: 0.95rem;
      color: var(--ink);
    }
    .check-row em { color: var(--ink-faint); margin-left: 4px; }

    .rsvp-submit {
      align-self: center;
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 14px 36px;
      border: none;
      border-radius: var(--radius-pill);
      background: var(--burgundy);
      color: var(--cream);
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.05rem;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background var(--duration), gap var(--duration), transform var(--duration-slow);
      margin-top: 8px;
    }
    .rsvp-submit:hover {
      background: var(--rose-deep);
      gap: 14px;
    }
    .rsvp-submit:active { transform: scale(0.97); }

    /* Success state */
    .rsvp-success {
      text-align: center;
      padding: 20px 0;
      color: var(--burgundy);
    }
    .rsvp-success svg {
      color: var(--rose);
      margin: 0 auto 14px;
      animation: pop 700ms var(--ease-out) both;
    }
    @keyframes pop {
      from { opacity: 0; transform: scale(0.4); }
      to   { opacity: 1; transform: scale(1); }
    }
    .rsvp-success h3 {
      font-size: clamp(2.4rem, 5vw, 3.4rem);
      margin: 0 0 4px;
    }
    .rsvp-success p {
      color: var(--ink-soft);
      margin: 0;
    }
    .success-detail {
      margin-top: 14px !important;
      font-size: 0.95rem;
    }
    .success-again {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      margin-top: 18px;
      padding: 9px 20px;
      border-radius: 999px;
      border: 1px solid var(--rose);
      background: transparent;
      color: var(--rose-deep);
      font-family: inherit;
      font-size: 0.86rem;
      cursor: pointer;
      transition: background var(--duration), color var(--duration);
    }
    .success-again:hover { background: var(--rose); color: #fff; }

    /* ── Wishes wall — guest messages listed under the form ─────────── */
    .wishes-wall {
      max-width: 720px;
      margin: 56px auto 0;
    }
    .wall-head {
      display: flex;
      align-items: center;
      gap: 14px;
      margin-bottom: 22px;
    }
    .wall-rule {
      flex: 1;
      height: 1px;
      background: linear-gradient(90deg, transparent, var(--rose), transparent);
      opacity: 0.55;
    }
    .wall-eyebrow {
      display: inline-flex;
      align-items: baseline;
      gap: 8px;
      flex-wrap: wrap;
      justify-content: center;
      margin: 0;
      text-align: center;
    }
    .we-vi {
      font-size: 0.74rem;
      letter-spacing: 0.22em;
      text-transform: uppercase;
      color: var(--rose-deep);
      font-weight: 500;
    }
    .we-en {
      font-size: 0.92rem;
      color: var(--ink-faint);
    }
    .wall-count {
      flex-shrink: 0;
      font-size: 0.78rem;
      color: var(--ink-faint);
      letter-spacing: 0.06em;
    }
    .wall-count .numeric {
      color: var(--rose-deep);
      font-weight: 500;
    }

    /* ── Static grid mode (1–4 wishes) — max 3 per row, 4th wraps below ─ */
    .wishes-list {
      list-style: none;
      padding: 0;
      margin: 0;
      display: grid;
      grid-template-columns: repeat(3, minmax(0, 1fr));
      gap: 16px;
      justify-content: center;
    }
    /* When there are fewer than 3 cards, center them instead of stretching. */
    .wishes-list:has(> :nth-child(1):last-child) { grid-template-columns: minmax(0, 360px); justify-content: center; }
    .wishes-list:has(> :nth-child(2):last-child) { grid-template-columns: repeat(2, minmax(0, 320px)); justify-content: center; }

    /* ── Marquee mode (>4 wishes) — infinite L→R horizontal scroll ────── */
    .wishes-marquee {
      position: relative;
      overflow: hidden;
      /* Soft fade at both edges so wishes appear / disappear gracefully */
      mask-image:         linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%);
      -webkit-mask-image: linear-gradient(90deg, transparent 0%, #000 6%, #000 94%, transparent 100%);
    }

    .wishes-track {
      display: flex;
      gap: 16px;
      width: max-content;
      animation: wishes-marquee-ltr var(--marquee-duration, 40s) linear infinite;
      will-change: transform;
    }

    /* L→R: track shifts rightward over time. Content is duplicated so the
       loop seam aligns exactly. */
    @keyframes wishes-marquee-ltr {
      from { transform: translateX(-50%); }
      to   { transform: translateX(0); }
    }

    .wishes-marquee:hover .wishes-track,
    .wishes-marquee:focus-within .wishes-track {
      animation-play-state: paused;
    }

    .wishes-set {
      list-style: none;
      padding: 0;
      margin: 0;
      display: flex;
      gap: 16px;
      flex-shrink: 0;
    }
    .wishes-marquee .wish {
      width: 280px;
      flex-shrink: 0;
    }

    /* Respect reduced-motion users — drop the animation, allow native
       horizontal scroll instead so all wishes remain reachable. */
    @media (prefers-reduced-motion: reduce) {
      .wishes-marquee {
        overflow-x: auto;
        mask-image: none;
        -webkit-mask-image: none;
        padding-bottom: 8px;
      }
      .wishes-track { animation: none; transform: none; }
      /* Hide the duplicate set when not animating */
      .wishes-track .wishes-set[aria-hidden="true"] { display: none; }
    }

    .wish {
      position: relative;
      padding: 22px 22px 18px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.18);
      border-radius: var(--radius);
      box-shadow: var(--shadow-sm);
      transition: box-shadow var(--duration);
    }
    .wish:hover { box-shadow: var(--shadow); }

    /* Large decorative open-quote — Cormorant italic, top-left */
    .wish-quote {
      position: absolute;
      top: 6px;
      left: 14px;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 3.6rem;
      line-height: 1;
      color: var(--rose);
      opacity: 0.32;
      pointer-events: none;
    }

    .wish-text {
      position: relative;
      z-index: 1;
      margin: 0 0 14px;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.04rem;
      line-height: 1.55;
      color: var(--ink);
      word-break: break-word;
    }

    .wish-foot {
      display: flex;
      align-items: baseline;
      flex-wrap: wrap;
      gap: 8px;
      padding-top: 10px;
      border-top: 1px dashed rgba(184, 95, 119, 0.25);
    }
    .wish-name {
      font-size: 0.86rem;
      color: var(--burgundy);
      font-weight: 500;
    }
    .wish-time {
      font-size: 0.74rem;
      color: var(--ink-faint);
    }
    .wish-attending {
      margin-left: auto;
      display: inline-flex;
      align-items: center;
      gap: 4px;
      padding: 2px 8px;
      background: rgba(147, 166, 137, 0.18);
      color: var(--leaf);
      border-radius: 999px;
      font-size: 0.7rem;
      letter-spacing: 0.04em;
    }
    .wish-attending svg { color: var(--leaf); }

    /* Fresh wish flash — soft accent ring + slight pop */
    .wish-fresh {
      animation: wish-pop 600ms var(--ease-out) both;
      border-color: var(--rose);
      box-shadow: 0 0 0 3px rgba(216, 138, 152, 0.25), var(--shadow);
    }
    @keyframes wish-pop {
      0%   { opacity: 0; transform: translateY(8px) scale(0.97); }
      60%  { transform: translateY(0)   scale(1.02); }
      100% { opacity: 1; transform: translateY(0) scale(1); }
    }

    @media (max-width: 560px) {
      .wall-head { flex-wrap: wrap; }
      .wall-rule { display: none; }
      .wishes-list { grid-template-columns: 1fr; }
    }

    @media (max-width: 560px) {
      .rsvp-card { padding: 32px 22px; }
      .radio-row { grid-template-columns: 1fr; }
    }
  `],
})
export class RsvpComponent {
  readonly form = this.blankForm();

  /** True for ~4s after a submission, then auto-resets so the user can send
   *  another. Also resets immediately when they click "Gửi lời chúc khác". */
  readonly justSent = signal(false);

  /** All wishes ever sent, persisted in localStorage. */
  private readonly _wishes = signal<Wish[]>(this.loadWishes());

  /** Wishes with a non-empty message — shown on the wall, newest first. */
  readonly visibleWishes = computed(() =>
    this._wishes()
      .filter(w => w.message.trim().length > 0)
      .sort((a, b) => b.createdAt - a.createdAt)
  );

  /** Switch to the scrolling marquee starting at the 4th wish. */
  readonly isMarquee = computed(() => this.visibleWishes().length >= 4);

  /** Duration scales with item count so a longer list still loops smoothly.
   *  Roughly one card per ~5 seconds, clamped to 30–80s. */
  readonly marqueeDuration = computed(() => {
    const n = this.visibleWishes().length;
    return `${Math.min(80, Math.max(30, n * 5))}s`;
  });

  /** Most-recently sent wish id — used to flash a highlight on it. */
  readonly freshId = signal<string>('');

  private freshTimer?: ReturnType<typeof setTimeout>;
  private successTimer?: ReturnType<typeof setTimeout>;

  constructor() {
    // Persist wishes whenever they change
    effect(() => {
      try {
        localStorage.setItem(WISHES_KEY, JSON.stringify(this._wishes()));
      } catch { /* localStorage blocked — ignore */ }
    });
  }

  onSubmit(): void {
    if (!this.form.name || !this.form.attending) return;

    // Add a wish only if there's a message — bare RSVP (no message) is still
    // a valid submission, just doesn't add to the wall.
    if (this.form.message.trim().length > 0) {
      const wish: Wish = {
        id: this.makeId(),
        name: this.form.name.trim(),
        message: this.form.message.trim(),
        attending: this.form.attending,
        createdAt: Date.now(),
      };
      this._wishes.update(list => [...list, wish]);
      this.freshId.set(wish.id);
      if (this.freshTimer) clearTimeout(this.freshTimer);
      this.freshTimer = setTimeout(() => this.freshId.set(''), 1800);
    }

    // In a real app: POST to Google Apps Script / your own backend here.
    console.log('RSVP submission', this.form);

    this.justSent.set(true);
    if (this.successTimer) clearTimeout(this.successTimer);
    this.successTimer = setTimeout(() => this.resetForm(), 5000);
  }

  resetForm(): void {
    if (this.successTimer) clearTimeout(this.successTimer);
    this.justSent.set(false);
    Object.assign(this.form, this.blankForm());
  }

  /** Friendly relative-time label: "vừa xong", "5 phút trước", "2 giờ trước"… */
  formatTime(ts: number): string {
    const diff = Date.now() - ts;
    const sec = Math.floor(diff / 1000);
    if (sec < 30) return 'vừa xong';
    if (sec < 60) return `${sec} giây trước`;
    const min = Math.floor(sec / 60);
    if (min < 60) return `${min} phút trước`;
    const hr = Math.floor(min / 60);
    if (hr < 24) return `${hr} giờ trước`;
    const day = Math.floor(hr / 24);
    if (day < 7) return `${day} ngày trước`;
    return new Date(ts).toLocaleDateString('vi-VN');
  }

  private blankForm(): RsvpForm {
    return {
      name: '',
      attending: '',
      guests: 1,
      attendsCeremony: false,
      attendsReception: true,
      message: '',
    };
  }

  private loadWishes(): Wish[] {
    try {
      const raw = localStorage.getItem(WISHES_KEY);
      if (!raw) return [];
      const parsed: unknown = JSON.parse(raw);
      return Array.isArray(parsed) ? (parsed as Wish[]) : [];
    } catch { return []; }
  }

  private makeId(): string {
    return Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
  }
}
