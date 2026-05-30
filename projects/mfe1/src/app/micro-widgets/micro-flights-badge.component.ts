import { ChangeDetectionStrategy, Component, signal } from '@angular/core';

/** Micro-component được expose riêng qua Native Federation (không phải route `/flights`). */
@Component({
  selector: 'app-micro-flights-badge',
  standalone: true,
  template: `
    <section class="micro-wrap">
      <h4>Micro-component (remote)</h4>
      <p class="hint">
        Build & deploy độc lập với shell; shell chỉ biết URL <code>remoteEntry.json</code> và key expose.
      </p>
      <button type="button" class="btn" (click)="booked.update((n) => n + 1)">
        Giả lập đặt chỗ · đã chọn <strong>{{ booked() }}</strong> ghế
      </button>
    </section>
  `,
  styles: `
    .micro-wrap {
      margin-top: 1rem;
      padding: 1rem;
      border-radius: 10px;
      border: 1px dashed #c2185b;
      background: #fce4ec;
    }
    .hint {
      margin: 0 0 0.75rem;
      font-size: 0.85rem;
      color: #444;
    }
    .btn {
      cursor: pointer;
      padding: 0.35rem 0.75rem;
      border-radius: 6px;
      border: none;
      background: #ad1457;
      color: #fff;
      font: inherit;
    }
    .btn:hover {
      filter: brightness(1.05);
    }
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class MicroFlightsBadgeComponent {
  readonly booked = signal(0);
}
