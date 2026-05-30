import { Injectable, signal } from '@angular/core';
import { ACTIVITIES } from '../data/activities.data';
import { Activity, ActivityCategory, TimeOfDay } from '../models/destination.model';

const TIME_ORDER: TimeOfDay[] = ['morning', 'afternoon', 'evening', 'anytime'];

@Injectable({ providedIn: 'root' })
export class ActivityService {
  private readonly all = signal<Activity[]>(ACTIVITIES);

  getByDestination(destinationId: string): Activity[] {
    return this.all().filter(a => a.destinationId === destinationId);
  }

  getById(activityId: string): Activity | undefined {
    return this.all().find(a => a.id === activityId);
  }

  getByCategory(destinationId: string, category: ActivityCategory): Activity[] {
    return this.getByDestination(destinationId).filter(a => a.category === category);
  }

  suggestForDay(destinationId: string, usedActivityIds: Set<string>): Activity[] {
    const pool = this.getByDestination(destinationId).filter(a => !usedActivityIds.has(a.id));
    return pool.sort(
      (a, b) =>
        TIME_ORDER.indexOf(a.bestTimeOfDay ?? 'anytime') -
        TIME_ORDER.indexOf(b.bestTimeOfDay ?? 'anytime'),
    );
  }

  buildStarterDays(destinationId: string, dayCount: number): Activity[][] {
    const all = this.getByDestination(destinationId);
    const sorted = [...all].sort(
      (a, b) =>
        TIME_ORDER.indexOf(a.bestTimeOfDay ?? 'anytime') -
        TIME_ORDER.indexOf(b.bestTimeOfDay ?? 'anytime'),
    );

    const used = new Set<string>();
    return Array.from({ length: dayCount }, () => {
      const daySlots: Activity[] = [];
      for (const time of TIME_ORDER) {
        const pick = sorted.find(
          a => !used.has(a.id) && (a.bestTimeOfDay === time || (time === 'anytime' && !daySlots.length)),
        );
        if (pick) {
          daySlots.push(pick);
          used.add(pick.id);
        }
      }
      return daySlots;
    });
  }

  categoryLabel(category: ActivityCategory): { vi: string; en: string } {
    const labels: Record<ActivityCategory, { vi: string; en: string }> = {
      sightseeing: { vi: 'Tham quan', en: 'Sightseeing' },
      food: { vi: 'Ẩm thực', en: 'Food' },
      adventure: { vi: 'Khám phá', en: 'Adventure' },
      relaxation: { vi: 'Thư giãn', en: 'Relaxation' },
      culture: { vi: 'Văn hóa', en: 'Culture' },
      shopping: { vi: 'Mua sắm', en: 'Shopping' },
      transport: { vi: 'Di chuyển', en: 'Transport' },
    };
    return labels[category];
  }

  timeLabel(time: TimeOfDay | undefined): { vi: string; en: string } {
    const labels: Record<TimeOfDay, { vi: string; en: string }> = {
      morning: { vi: 'Buổi sáng', en: 'Morning' },
      afternoon: { vi: 'Buổi chiều', en: 'Afternoon' },
      evening: { vi: 'Buổi tối', en: 'Evening' },
      anytime: { vi: 'Bất kỳ', en: 'Anytime' },
    };
    return time ? labels[time] : labels['anytime'];
  }
}
