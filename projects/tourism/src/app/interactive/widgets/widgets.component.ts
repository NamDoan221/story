import {
  ChangeDetectionStrategy, Component, signal, computed, effect,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { TranslatePipe } from '@ngx-translate/core';
import { IconComponent } from '../../shared/icon/icon.component';
import { PageHeaderComponent } from '../../shared/page-header/page-header.component';

const CHECKLIST_STORAGE_KEY = 'tourism-widgets-checklist';

@Component({
  selector: 'app-widgets',
  standalone: true,
  imports: [FormsModule, TranslatePipe, IconComponent, PageHeaderComponent],
  templateUrl: './widgets.component.html',
  styleUrl: './widgets.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class WidgetsComponent {
  readonly Math = Math;

  // Budget Calculator
  readonly days = signal(5);
  readonly accommodation = signal(500);
  readonly food = signal(200);
  readonly transport = signal(150);
  readonly activities = signal(100);
  readonly misc = signal(50);

  readonly totalBudget = computed(() =>
    this.days() * (this.accommodation() + this.food() + this.transport() + this.activities() + this.misc())
  );

  // Currency Converter
  readonly vndAmount = signal(1000000);
  readonly rates: Record<string, number> = { USD: 0.000040, EUR: 0.000037, GBP: 0.000031, JPY: 0.006, KRW: 0.053, THB: 0.0014, SGD: 0.000053 };
  readonly toCurrency = signal('USD');
  readonly converted = computed(() =>
    (this.vndAmount() * (this.rates[this.toCurrency()] ?? 1)).toFixed(2)
  );

  // Best Time
  readonly weatherData: Record<string, { rain: number; temp: number; note?: { vi: string; en: string } }[]> = {
    'ha-noi': [
      { rain: 18, temp: 17 }, { rain: 26, temp: 18 }, { rain: 43, temp: 21 }, { rain: 80, temp: 25 },
      { rain: 188, temp: 29 }, { rain: 239, temp: 32 }, { rain: 288, temp: 33 }, { rain: 318, temp: 33 },
      { rain: 265, temp: 30 }, { rain: 130, temp: 26 }, { rain: 43, temp: 22 }, { rain: 21, temp: 18 },
    ],
    'ho-chi-minh': [
      { rain: 14, temp: 27 }, { rain: 3, temp: 28 }, { rain: 10, temp: 29 }, { rain: 43, temp: 30 },
      { rain: 218, temp: 30 }, { rain: 311, temp: 29 }, { rain: 293, temp: 28 }, { rain: 269, temp: 28 },
      { rain: 327, temp: 28 }, { rain: 266, temp: 28 }, { rain: 116, temp: 28 }, { rain: 48, temp: 27 },
    ],
  };

  readonly selectedCity = signal('ha-noi');

  // Currency: derive a readable per-1-unit rate for display ("1 USD ≈ Xk VNĐ")
  readonly currencyRate = computed(() => {
    const rate = this.rates[this.toCurrency()] ?? 1;
    return rate > 0 ? (1 / rate) : 0;
  });

  // Interactive checklist with localStorage persistence
  readonly checklistItems = [
    { key: 'docs1' },  { key: 'docs2' },  { key: 'docs3' },  { key: 'docs4' },
    { key: 'cloth1' }, { key: 'cloth2' }, { key: 'cloth3' }, { key: 'cloth4' },
    { key: 'health1' },{ key: 'health2' },{ key: 'health3' },{ key: 'health4' },
    { key: 'elec1' },  { key: 'elec2' },  { key: 'elec3' },  { key: 'elec4' },
  ];
  readonly checkedItems = signal<Record<string, boolean>>(this.loadChecklist());

  constructor() {
    effect(() => {
      try { localStorage.setItem(CHECKLIST_STORAGE_KEY, JSON.stringify(this.checkedItems())); } catch {}
    });
  }

  toggleCheck(key: string): void {
    this.checkedItems.update(state => ({ ...state, [key]: !state[key] }));
  }

  resetChecklist(): void {
    this.checkedItems.set({});
  }

  resetBudget(): void {
    this.days.set(5);
    this.accommodation.set(500);
    this.food.set(200);
    this.transport.set(150);
    this.activities.set(100);
    this.misc.set(50);
  }

  private loadChecklist(): Record<string, boolean> {
    try {
      const raw = localStorage.getItem(CHECKLIST_STORAGE_KEY);
      return raw ? JSON.parse(raw) : {};
    } catch {
      return {};
    }
  }
}
