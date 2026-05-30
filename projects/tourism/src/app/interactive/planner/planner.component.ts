import {
  ChangeDetectionStrategy, Component, inject, signal, computed, OnInit,
} from '@angular/core';
import { DecimalPipe } from '@angular/common';
import { FormsModule } from '@angular/forms';
import { ActivatedRoute } from '@angular/router';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { DestinationService } from '../../core/services/destination.service';
import { ActivityService } from '../../core/services/activity.service';
import { LocaleService } from '../../core/services/locale.service';
import {
  Destination, Activity, ActivityDay, LocalizedText, TravelService, TimeOfDay,
} from '../../core/models/destination.model';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent } from '../../shared/icon/icon.component';

const STORAGE_KEY = 'tourism-itinerary-v2';
const STORAGE_DEST_KEY = 'tourism-selected-dest';

@Component({
  selector: 'app-planner',
  standalone: true,
  imports: [FormsModule, DecimalPipe, TranslatePipe, LocalizePipe, IconComponent],
  templateUrl: './planner.component.html',
  styleUrl: './planner.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class PlannerComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly locale = inject(LocaleService);
  private readonly destSvc = inject(DestinationService);
  private readonly actSvc = inject(ActivityService);
  private readonly route = inject(ActivatedRoute);

  // ── Bước 1: chọn destination ─────────────────────────────────────────────
  readonly allDestinations = computed(() => this.destSvc.getAll());
  readonly destSearch = signal('');
  readonly filteredDestinations = computed(() => {
    this.locale.currentLang();
    const q = this.destSearch().toLowerCase();
    const all = this.allDestinations();
    return q
      ? all.filter(d =>
          this.locale.pick(d.name).toLowerCase().includes(q) ||
          d.province.toLowerCase().includes(q)
        )
      : all;
  });

  readonly selectedDestination = signal<Destination | null>(null);
  readonly dayCount = signal(3);

  // ── Bước 2: lịch trình ───────────────────────────────────────────────────
  readonly days = signal<ActivityDay[]>([]);
  readonly dragItem = signal<Activity | null>(null);
  readonly sourceLabel = signal<LocalizedText | null>(null);

  readonly activityPool = computed(() => {
    const dest = this.selectedDestination();
    if (!dest) return [];
    return this.actSvc.getByDestination(dest.id);
  });

  readonly usedActivityIds = computed(() => {
    const ids = new Set<string>();
    this.days().forEach(day => day.activities.forEach(a => ids.add(a.id)));
    return ids;
  });

  readonly availableActivities = computed(() =>
    this.activityPool().filter(a => !this.usedActivityIds().has(a.id))
  );

  readonly actSearch = signal('');
  readonly filteredActivities = computed(() => {
    this.locale.currentLang();
    const q = this.actSearch().toLowerCase();
    const pool = this.availableActivities();
    return q
      ? pool.filter(a => this.locale.pick(a.title).toLowerCase().includes(q))
      : pool;
  });

  // ── Budget / warnings ────────────────────────────────────────────────────
  readonly totalBudgetMin = computed(() =>
    this.days().flatMap(d => d.activities).reduce((s, a) => s + a.estimatedCost.min, 0)
  );
  readonly totalBudgetMax = computed(() =>
    this.days().flatMap(d => d.activities).reduce((s, a) => s + a.estimatedCost.max, 0)
  );
  readonly planWarnings = computed(() =>
    this.days().flatMap((day, i) => this.buildWarnings(day, i))
  );

  ngOnInit(): void {
    const seed = this.route.snapshot.queryParamMap.get('seed');
    const days = Number(this.route.snapshot.queryParamMap.get('days') ?? 3);

    if (seed) {
      const dest = this.destSvc.getBySlug(seed);
      if (dest) {
        this.selectedDestination.set(dest);
        this.dayCount.set(Number.isFinite(days) && days > 0 ? days : 3);
        this.buildStarterItinerary(dest, this.dayCount());
        return;
      }
    }

    // Khôi phục phiên trước
    const savedDestId = localStorage.getItem(STORAGE_DEST_KEY);
    const savedDays = this.loadSavedDays();
    if (savedDestId && savedDays.length) {
      const dest = this.allDestinations().find(d => d.id === savedDestId);
      if (dest) {
        this.selectedDestination.set(dest);
        this.days.set(savedDays);
        this.sourceLabel.set({
          vi: `Đã khôi phục lịch trình cho ${this.locale.pick(dest.name)}.`,
          en: `Restored itinerary for ${this.locale.pick(dest.name)}.`,
        });
      }
    }
  }

  // ── Bước 1 actions ───────────────────────────────────────────────────────
  selectDestination(dest: Destination): void {
    this.selectedDestination.set(dest);
    this.buildStarterItinerary(dest, this.dayCount());
  }

  changeDestination(): void {
    this.selectedDestination.set(null);
    this.days.set([]);
    this.sourceLabel.set(null);
    this.actSearch.set('');
    localStorage.removeItem(STORAGE_DEST_KEY);
    localStorage.removeItem(STORAGE_KEY);
  }

  startPlanning(): void {
    const dest = this.selectedDestination();
    if (!dest) return;
    this.buildStarterItinerary(dest, this.dayCount());
  }

  // ── Bước 2 actions ───────────────────────────────────────────────────────
  addDay(): void {
    const current = this.days();
    const last = current[current.length - 1];
    const next = new Date(last?.date ?? new Date());
    next.setDate(next.getDate() + 1);
    this.setDays([...current, { date: next.toISOString().split('T')[0], activities: [] }]);
  }

  removeDay(idx: number): void {
    this.setDays(this.days().filter((_, i) => i !== idx));
  }

  addActivityToDay(dayIdx: number, activity: Activity): void {
    this.setDays(this.days().map((day, i) => {
      if (i !== dayIdx) return day;
      if (day.activities.some(a => a.id === activity.id)) return day;
      return { ...day, activities: [...day.activities, activity] };
    }));
  }

  removeActivityFromDay(dayIdx: number, activityId: string): void {
    this.setDays(this.days().map((day, i) => {
      if (i !== dayIdx) return day;
      return { ...day, activities: day.activities.filter(a => a.id !== activityId) };
    }));
  }

  onDragStart(activity: Activity): void {
    this.dragItem.set(activity);
  }

  onDrop(dayIdx: number): void {
    const item = this.dragItem();
    if (item) {
      this.addActivityToDay(dayIdx, item);
      this.dragItem.set(null);
    }
  }

  // ── Labels / helpers ─────────────────────────────────────────────────────
  categoryLabel(activity: Activity): LocalizedText {
    return this.actSvc.categoryLabel(activity.category);
  }

  timeLabel(time: TimeOfDay | undefined): LocalizedText {
    return this.actSvc.timeLabel(time);
  }

  dayBudget(day: ActivityDay): { min: number; max: number } {
    return day.activities.reduce(
      (sum, a) => ({ min: sum.min + a.estimatedCost.min, max: sum.max + a.estimatedCost.max }),
      { min: 0, max: 0 }
    );
  }

  servicesFor(activity: Activity): TravelService[] {
    if (!activity.serviceId) return [];
    return this.destSvc.getServicesForDestination(
      this.selectedDestination()?.id ?? ''
    ).filter(s => s.id === activity.serviceId);
  }

  trustScore(activity: Activity): number {
    return activity.confidence.score;
  }

  requestLead(service: TravelService): void {
    const dest = this.selectedDestination();
    const destName = dest ? this.locale.pick(dest.name) : '';
    const subject = encodeURIComponent(`Yêu cầu báo giá: ${this.locale.pick(service.title)}`);
    const body = encodeURIComponent([
      `Tôi quan tâm dịch vụ ${this.locale.pick(service.title)} tại ${destName}.`,
      'Vui lòng gửi thêm thông tin giá, lịch trống và điều kiện huỷ.',
      'Nguồn lead: planner',
    ].join('\n'));
    window.location.href = `mailto:travel-partner@example.com?subject=${subject}&body=${body}`;
  }

  // ── Export ───────────────────────────────────────────────────────────────
  exportText(): void {
    const dest = this.selectedDestination();
    const title = this.translate.instant('common.itineraryExportTitle');
    const lines: string[] = [
      `=== ${title} ===`,
      dest ? `Điểm đến: ${this.locale.pick(dest.name)} — ${dest.province}` : '',
      '',
    ];
    this.days().forEach((day, i) => {
      lines.push(`Ngày ${i + 1} — ${day.date}`);
      if (!day.activities.length) {
        lines.push(`  (${this.translate.instant('common.empty')})`);
      } else {
        day.activities.forEach(a => {
          lines.push(
            `  • [${this.locale.pick(this.actSvc.categoryLabel(a.category))}] ${this.locale.pick(a.title)}` +
            ` (${this.locale.pick(a.duration)}, ${a.estimatedCost.min > 0 ? (a.estimatedCost.min / 1000).toFixed(0) + 'k-' + (a.estimatedCost.max / 1000).toFixed(0) + 'k VNĐ' : 'miễn phí'})`
          );
        });
      }
      lines.push('');
    });
    const budget = this.totalBudgetMin();
    lines.push(`Tổng ước tính: ${(budget / 1000).toFixed(0)}k VNĐ trở lên`);
    const blob = new Blob([lines.join('\n')], { type: 'text/plain' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lich-trinh.txt';
    a.click();
  }

  exportJson(): void {
    const dest = this.selectedDestination();
    const payload = {
      createdAt: new Date().toISOString(),
      destination: dest ? { id: dest.id, slug: dest.slug, name: dest.name, province: dest.province } : null,
      totalBudget: { min: this.totalBudgetMin(), max: this.totalBudgetMax() },
      days: this.days().map((day, i) => ({
        day: i + 1,
        date: day.date,
        budget: this.dayBudget(day),
        activities: day.activities.map(a => ({
          id: a.id,
          title: a.title,
          category: a.category,
          duration: a.duration,
          estimatedCost: a.estimatedCost,
          bestTimeOfDay: a.bestTimeOfDay,
        })),
      })),
    };
    const blob = new Blob([JSON.stringify(payload, null, 2)], { type: 'application/json' });
    const a = document.createElement('a');
    a.href = URL.createObjectURL(blob);
    a.download = 'lich-trinh.json';
    a.click();
  }

  // ── Private helpers ───────────────────────────────────────────────────────
  private buildStarterItinerary(dest: Destination, dayCount: number): void {
    const pool = this.actSvc.getByDestination(dest.id);
    const starter = this.destSvc.createStarterItinerary(dest.id, dayCount, pool);
    const today = new Date();
    const days: ActivityDay[] = starter.map((activities, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() + index);
      return { date: date.toISOString().split('T')[0], activities };
    });
    this.setDays(days);
    this.sourceLabel.set({
      vi: `Lịch trình nháp cho ${this.locale.pick(dest.name)} — kéo thả để chỉnh sửa.`,
      en: `Draft itinerary for ${this.locale.pick(dest.name)} — drag to customise.`,
    });
  }

  private buildWarnings(day: ActivityDay, index: number): LocalizedText[] {
    const warnings: LocalizedText[] = [];
    if (day.activities.length > 4) {
      warnings.push({
        vi: `Ngày ${index + 1} có nhiều hoạt động, nên kiểm tra thời gian di chuyển.`,
        en: `Day ${index + 1} has many activities; check travel time between spots.`,
      });
    }
    const hasEvening = day.activities.some(a => a.bestTimeOfDay === 'evening');
    const mornAfterEvening = day.activities.findIndex(a => a.bestTimeOfDay === 'morning') >
      day.activities.findIndex(a => a.bestTimeOfDay === 'evening');
    if (hasEvening && mornAfterEvening) {
      warnings.push({
        vi: `Ngày ${index + 1}: hoạt động buổi sáng đang xếp sau buổi tối, nên sắp lại.`,
        en: `Day ${index + 1}: a morning activity is scheduled after an evening one — consider reordering.`,
      });
    }
    return warnings;
  }

  private setDays(days: ActivityDay[]): void {
    this.days.set(days);
    this.saveDays(days);
    const dest = this.selectedDestination();
    if (dest) localStorage.setItem(STORAGE_DEST_KEY, dest.id);
  }

  private saveDays(days: ActivityDay[]): void {
    const serializable = days.map(day => ({
      date: day.date,
      activityIds: day.activities.map(a => a.id),
    }));
    localStorage.setItem(STORAGE_KEY, JSON.stringify(serializable));
  }

  private loadSavedDays(): ActivityDay[] {
    try {
      const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]') as
        { date: string; activityIds: string[] }[];
      return raw.map(day => ({
        date: day.date,
        activities: day.activityIds
          .map(id => this.actSvc.getById(id))
          .filter((a): a is Activity => Boolean(a)),
      }));
    } catch {
      return [];
    }
  }
}
