import { ChangeDetectionStrategy, Component, input } from '@angular/core';
import { TranslatePipe } from '@ngx-translate/core';

export type AdSize = 'banner' | 'rectangle' | 'leaderboard' | 'halfpage';

@Component({
  selector: 'app-ad-banner',
  standalone: true,
  imports: [TranslatePipe],
  template: `
    <div class="ad-container" [class]="'ad-' + size()">
      <div class="ad-label">{{ 'ad.label' | translate }}</div>
      <div class="ad-placeholder">
        <span>📢 {{ label() }}</span>
      </div>
    </div>
  `,
  styles: [`
    .ad-container { position: relative; margin: 16px 0; text-align: center; }
    .ad-label { font-size: 0.65rem; color: #999; text-transform: uppercase; letter-spacing: 0.08em; margin-bottom: 4px; }
    .ad-placeholder { background: #f5f5f5; border: 1px dashed #ddd; border-radius: 8px; display: flex; align-items: center; justify-content: center; color: #aaa; font-size: 0.85rem; }
    .ad-banner .ad-placeholder { height: 90px; }
    .ad-rectangle .ad-placeholder { height: 250px; }
    .ad-leaderboard .ad-placeholder { height: 90px; max-width: 728px; margin: 0 auto; }
    .ad-halfpage .ad-placeholder { height: 600px; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AdBannerComponent {
  readonly size = input<AdSize>('banner');
  readonly adSlot = input<string>('1234567890');
  readonly label = input<string>('');
}
