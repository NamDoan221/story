import { ChangeDetectionStrategy, Component, input, signal } from '@angular/core';
import { GiftAccount } from '../../wedding.config';

/**
 * "Mừng cưới" — gift info. Polite Vietnamese phrasing for digital lì xì /
 * bank transfer accounts. Includes a copy-to-clipboard button per account.
 */
@Component({
  selector: 'app-gift',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="gift">
      <header class="gift-head">
        <p class="eyebrow">Mừng cưới</p>
        <h2 class="gift-title script-display">With Love</h2>
        <p class="gift-sub italic-display">
          — Sự hiện diện đã là quà tặng. Nếu bạn muốn gửi thêm lời chúc,
          dưới đây là thông tin —
        </p>
      </header>

      <div class="gift-grid">
        @for (acct of accounts(); track acct.number; let i = $index) {
          <article class="gift-card">
            <span class="gift-corner gift-corner-tl" aria-hidden="true"></span>
            <span class="gift-corner gift-corner-tr" aria-hidden="true"></span>
            <span class="gift-corner gift-corner-bl" aria-hidden="true"></span>
            <span class="gift-corner gift-corner-br" aria-hidden="true"></span>

            <!-- QR slot — placeholder until image loads -->
            <div class="qr-slot" [class.failed]="failedQrs().has(i)">
              <div class="qr-placeholder" aria-hidden="true">
                <!-- Corner brackets emulating a QR finder pattern -->
                <span class="qr-finder qr-finder-tl"></span>
                <span class="qr-finder qr-finder-tr"></span>
                <span class="qr-finder qr-finder-bl"></span>

                <!-- Decorative QR-like dot grid -->
                <svg class="qr-dots" viewBox="0 0 60 60" fill="currentColor" aria-hidden="true">
                  @for (cell of placeholderDots(i); track $index) {
                    <rect [attr.x]="cell.x" [attr.y]="cell.y"
                          [attr.width]="cell.s" [attr.height]="cell.s"
                          [attr.rx]="cell.r" />
                  }
                </svg>

                <span class="qr-label">
                  <span class="qr-num italic-display">QR {{ pad(i + 1) }}</span>
                  <span class="qr-hint">Mã QR · {{ acct.bank }}</span>
                </span>
              </div>
              <img
                [src]="acct.qrSrc || ('assets/qr/qr-' + pad(i + 1) + '.jpg')"
                [alt]="'Mã QR ' + acct.bank + ' — ' + acct.name"
                loading="lazy"
                (load)="onQrLoad($event)"
                (error)="onQrError(i)"
              />
            </div>

            <p class="gift-bank">{{ acct.bank }}</p>
            <p class="gift-name">{{ acct.name }}</p>
            <p class="gift-number">{{ acct.number }}</p>

            <button
              type="button"
              class="gift-copy"
              [class.copied]="copiedKey() === acct.number"
              (click)="copy(acct.number)"
              aria-label="Sao chép số tài khoản"
            >
              @if (copiedKey() === acct.number) {
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <path d="M20 6 9 17l-5-5"/>
                </svg>
                <span>Đã sao chép</span>
              } @else {
                <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                     stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                  <rect x="9" y="9" width="13" height="13" rx="2" ry="2"/>
                  <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1"/>
                </svg>
                <span>Sao chép số TK</span>
              }
            </button>
          </article>
        }
      </div>

      <p class="gift-hint italic-display">
        — Đặt ảnh QR vào <code>assets/qr/qr-01.jpg, qr-02.jpg</code> —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .gift {
      padding: 96px 24px;
      background: var(--cream-deep);
      position: relative;
    }

    .gift-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 56px;
    }
    .gift-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 14px 0;
    }
    .gift-sub {
      color: var(--ink-soft);
      font-size: 1rem;
      margin: 0;
      max-width: 540px;
      margin-left: auto;
      margin-right: auto;
    }

    .gift-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
      gap: 22px;
      max-width: 880px;
      margin: 0 auto;
    }

    .gift-card {
      position: relative;
      padding: 36px 28px 28px;
      background: var(--cream);
      border-radius: var(--radius-lg);
      text-align: center;
      transition: transform var(--duration) var(--ease-out), box-shadow var(--duration) var(--ease-out);
      box-shadow: var(--shadow-sm);
    }
    .gift-card:hover {
      transform: translateY(-3px);
      box-shadow: var(--shadow);
    }
    /* Four corner ornaments — small L brackets */
    .gift-corner {
      position: absolute;
      width: 16px;
      height: 16px;
      border: 1px solid var(--gold);
      opacity: 0.5;
    }
    .gift-corner-tl { top: 12px; left: 12px; border-right: none; border-bottom: none; }
    .gift-corner-tr { top: 12px; right: 12px; border-left: none; border-bottom: none; }
    .gift-corner-bl { bottom: 12px; left: 12px; border-right: none; border-top: none; }
    .gift-corner-br { bottom: 12px; right: 12px; border-left: none; border-top: none; }

    /* QR slot — square, centered above the bank info */
    .qr-slot {
      position: relative;
      width: 160px;
      height: 160px;
      margin: 0 auto 22px;
      background: var(--cream-soft);
      border: 1px solid rgba(184, 95, 119, 0.2);
      border-radius: var(--radius);
      overflow: hidden;
      box-shadow: inset 0 0 0 1px rgba(255, 255, 255, 0.5);
    }

    .qr-placeholder {
      position: absolute;
      inset: 0;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      color: var(--rose-deep);
    }

    /* Three corner finder patterns — the unmistakable QR "L" brackets */
    .qr-finder {
      position: absolute;
      width: 22px;
      height: 22px;
      border: 3px solid var(--burgundy);
      opacity: 0.55;
    }
    .qr-finder::before {
      content: '';
      position: absolute;
      inset: 4px;
      background: var(--burgundy);
      opacity: 0.75;
    }
    .qr-finder-tl { top: 12px; left: 12px; }
    .qr-finder-tr { top: 12px; right: 12px; }
    .qr-finder-bl { bottom: 12px; left: 12px; }

    .qr-dots {
      position: absolute;
      inset: 14px;
      width: calc(100% - 28px);
      height: calc(100% - 28px);
      color: var(--burgundy);
      opacity: 0.25;
      pointer-events: none;
    }

    .qr-label {
      position: absolute;
      bottom: 10px;
      left: 50%;
      transform: translateX(-50%);
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 0;
      padding: 4px 12px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.2);
      border-radius: var(--radius-sm);
      white-space: nowrap;
    }
    .qr-num {
      font-size: 0.95rem;
      color: var(--burgundy);
      font-weight: 500;
      letter-spacing: -0.01em;
    }
    .qr-hint {
      font-size: 0.62rem;
      letter-spacing: 0.14em;
      text-transform: uppercase;
      color: var(--ink-faint);
    }

    .qr-slot img {
      position: relative;
      z-index: 1;
      width: 100%;
      height: 100%;
      object-fit: contain;
      background: #fff;
      opacity: 0;
      transition: opacity 400ms var(--ease-out);
    }
    .qr-slot img[data-loaded="true"] { opacity: 1; }
    .qr-slot.failed img { display: none; }

    .gift-bank {
      font-size: 0.74rem;
      text-transform: uppercase;
      letter-spacing: 0.22em;
      color: var(--rose-deep);
      margin: 0 0 12px;
      font-weight: 500;
    }
    .gift-name {
      font-family: var(--font-display);
      font-size: 1.08rem;
      color: var(--burgundy);
      margin: 0 0 6px;
      letter-spacing: 0.04em;
      font-weight: 500;
    }
    .gift-number {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.3rem;
      color: var(--ink);
      margin: 0 0 20px;
      letter-spacing: 0.06em;
      font-variant-numeric: tabular-nums;
    }

    .gift-copy {
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 8px 18px;
      border: 1px solid var(--rose);
      border-radius: var(--radius-pill);
      background: transparent;
      color: var(--rose-deep);
      font-size: 0.82rem;
      letter-spacing: 0.04em;
      cursor: pointer;
      transition: background var(--duration), color var(--duration);
    }
    .gift-copy:hover { background: var(--blush-pale); }
    .gift-copy.copied {
      background: var(--rose);
      color: #fff;
      border-color: var(--rose);
    }

    .gift-hint {
      text-align: center;
      margin: 36px 0 0;
      font-size: 0.82rem;
      color: var(--ink-faint);
    }
    .gift-hint code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--cream);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--rose-deep);
      font-size: 0.9em;
    }

    @media (max-width: 520px) {
      .qr-slot { width: 140px; height: 140px; }
    }
  `],
})
export class GiftComponent {
  readonly accounts = input.required<GiftAccount[]>();
  readonly copiedKey = signal<string>('');
  private readonly _failedQrs = signal<Set<number>>(new Set());
  readonly failedQrs = this._failedQrs.asReadonly();
  private copyTimer?: ReturnType<typeof setTimeout>;

  copy(text: string): void {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(text.replace(/\s/g, '')).then(() => {
      this.copiedKey.set(text);
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copiedKey.set(''), 2000);
    });
  }

  pad(n: number): string {
    return n.toString().padStart(2, '0');
  }

  onQrLoad(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.dataset['loaded'] = 'true';
  }

  onQrError(index: number): void {
    this._failedQrs.update(set => {
      const next = new Set(set);
      next.add(index);
      return next;
    });
  }

  /**
   * Deterministic decorative dot grid for QR placeholder background. Two
   * cards get visually distinct patterns from the same algorithm — small
   * rectangles arranged in a 12×12 grid with a seed-derived "code" feel.
   */
  placeholderDots(seed: number): { x: number; y: number; s: number; r: number }[] {
    const cells: { x: number; y: number; s: number; r: number }[] = [];
    const grid = 12;
    const cellSize = 60 / grid;       // matches viewBox 0 0 60 60
    for (let y = 0; y < grid; y++) {
      for (let x = 0; x < grid; x++) {
        // Skip the three finder-pattern corners (4×4 cells each)
        const isTL = x < 4 && y < 4;
        const isTR = x >= grid - 4 && y < 4;
        const isBL = x < 4 && y >= grid - 4;
        if (isTL || isTR || isBL) continue;

        // Deterministic on/off bit derived from (x, y, seed) — feels random
        // but is stable across renders so the grid doesn't flicker.
        const bit = ((x * 7) ^ (y * 13) ^ ((seed + 1) * 17)) & 1;
        if (!bit) continue;

        cells.push({
          x: x * cellSize + 0.4,
          y: y * cellSize + 0.4,
          s: cellSize - 0.8,
          r: 0.3,
        });
      }
    }
    return cells;
  }
}
