import { Injectable, signal } from '@angular/core';
import { DESTINATIONS } from '../data/destinations.data';
import { TRAVEL_SERVICES } from '../data/travel-services.data';
import {
  Destination, Region, DestinationType, DestinationRecommendation, TripPreferences,
  TravelService, DataConfidence, TravelParty, TravelStyle, Activity,
} from '../models/destination.model';

export interface DestinationFilter {
  region?: Region;
  type?: DestinationType;
  search?: string;
}

@Injectable({ providedIn: 'root' })
export class DestinationService {
  private readonly all = signal<Destination[]>(DESTINATIONS);
  private readonly services = signal<TravelService[]>(TRAVEL_SERVICES);

  getAll(): Destination[] {
    return this.all();
  }

  getFeatured(count = 6): Destination[] {
    return this.all()
      .sort((a, b) => b.rating - a.rating)
      .slice(0, count);
  }

  getBySlug(slug: string): Destination | undefined {
    return this.all().find(d => d.slug === slug);
  }

  getByRegion(region: Region): Destination[] {
    return this.all().filter(d => d.region === region);
  }

  filter(f: DestinationFilter): Destination[] {
    return this.all().filter(d => {
      if (f.region && d.region !== f.region) return false;
      if (f.type && !d.type.includes(f.type)) return false;
      if (f.search) {
        const q = f.search.toLowerCase();
        return (
          d.name.vi.toLowerCase().includes(q) ||
          d.name.en.toLowerCase().includes(q) ||
          d.province.toLowerCase().includes(q) ||
          d.tags.some(t => t.toLowerCase().includes(q))
        );
      }
      return true;
    });
  }

  getSimilar(dest: Destination, count = 3): Destination[] {
    return this.all()
      .filter(d => d.id !== dest.id && (d.region === dest.region || d.type.some(t => dest.type.includes(t))))
      .sort((a, b) => b.rating - a.rating)
      .slice(0, count);
  }

  getServicesForDestination(destinationId: string): TravelService[] {
    return this.services().filter(s => s.destinationId === destinationId);
  }

  getTrust(dest: Destination): DataConfidence {
    return dest.confidence ?? {
      score: this.estimateConfidence(dest),
      lastUpdated: '2026-05-01',
      source: {
        type: 'manual',
        label: { vi: 'Dữ liệu biên tập nội bộ', en: 'Editorial seed data' },
      },
      note: {
        vi: 'Dữ liệu đang ở mức tham khảo, nên xác nhận lại giá và tình trạng trước khi đặt dịch vụ.',
        en: 'Reference data; confirm prices and availability before booking.',
      },
    };
  }

  recommend(preferences: TripPreferences, count = 5): DestinationRecommendation[] {
    return this.all()
      .map(destination => this.scoreDestination(destination, preferences))
      .sort((a, b) => b.score - a.score)
      .slice(0, count);
  }

  createStarterItinerary(destinationId: string, days = 3, activityPool: Activity[]): Activity[][] {
    const sorted = [...activityPool].sort((a, b) => {
      const order = ['morning', 'afternoon', 'evening', 'anytime'];
      return order.indexOf(a.bestTimeOfDay ?? 'anytime') - order.indexOf(b.bestTimeOfDay ?? 'anytime');
    });
    const used = new Set<string>();
    const timeSlots = ['morning', 'afternoon', 'evening'] as const;
    return Array.from({ length: days }, () => {
      const day: Activity[] = [];
      for (const slot of timeSlots) {
        const pick = sorted.find(a => !used.has(a.id) && (a.bestTimeOfDay === slot || a.bestTimeOfDay === 'anytime'));
        if (pick) { day.push(pick); used.add(pick.id); }
      }
      return day;
    });
  }

  private scoreDestination(destination: Destination, preferences: TripPreferences): DestinationRecommendation {
    let score = destination.rating;
    const reasons = [];
    const cautions = [];

    if (preferences.region && preferences.region !== 'any') {
      if (destination.region === preferences.region) {
        score += 4;
        reasons.push({ vi: 'Đúng vùng miền bạn muốn đi.', en: 'Matches your preferred region.' });
      } else {
        score -= 1.5;
      }
    }

    if (preferences.scenery && destination.type.includes(preferences.scenery)) {
      score += 4;
      reasons.push({ vi: 'Phong cảnh khớp với sở thích chính.', en: 'Scenery matches your main preference.' });
    }

    if (preferences.activity && this.matchesStyle(destination, preferences.activity)) {
      score += 2.5;
      reasons.push({ vi: 'Có trải nghiệm phù hợp với kiểu du lịch bạn chọn.', en: 'Has experiences aligned with your travel style.' });
    }

    if (preferences.priority && this.matchesStyle(destination, preferences.priority)) {
      score += 2;
      reasons.push({ vi: 'Ưu tiên quan trọng của bạn được đáp ứng tốt.', en: 'Your key priority is well covered.' });
    }

    if (preferences.party && this.matchesParty(destination, preferences.party)) {
      score += 1.5;
      reasons.push({ vi: 'Phù hợp với nhóm người đi cùng.', en: 'Works well for your travel party.' });
    }

    if (preferences.month) {
      if (destination.bestMonths.includes(preferences.month)) {
        score += 3;
        reasons.push({ vi: 'Thời điểm bạn chọn nằm trong mùa đẹp.', en: 'Your travel month falls in the best season.' });
      } else {
        score -= 1;
        cautions.push({ vi: 'Thời điểm này không phải mùa đẹp nhất, nên kiểm tra thời tiết trước khi đi.', en: 'This is not the best season; check weather before going.' });
      }
    }

    const days = preferences.days ?? 3;
    const tripCost = {
      min: destination.budget.min * days,
      max: destination.budget.max * Math.max(days - 1, 1),
    };
    if (preferences.budgetVnd) {
      if (tripCost.min <= preferences.budgetVnd) {
        score += 2;
        reasons.push({ vi: 'Ngân sách tối thiểu nằm trong mức bạn dự kiến.', en: 'Minimum budget fits your expected spend.' });
      } else {
        score -= 2;
        cautions.push({ vi: 'Ngân sách có thể hơi căng nếu muốn đi thoải mái.', en: 'Budget may be tight for a comfortable trip.' });
      }
    }

    score += this.getTrust(destination).score / 100;
    if (reasons.length === 0) {
      reasons.push({ vi: 'Điểm đến có đánh giá tốt và nhiều trải nghiệm nổi bật.', en: 'Strong rating with notable travel experiences.' });
    }

    return {
      destination,
      score: Math.round(score * 10) / 10,
      reasons: reasons.slice(0, 3),
      cautions: cautions.slice(0, 2),
      estimatedTripCost: tripCost,
    };
  }

  private matchesStyle(destination: Destination, style: TravelStyle | string): boolean {
    const byType: Record<string, DestinationType[]> = {
      budget: [],
      mid: [],
      comfort: [],
      luxury: ['island', 'beach'],
      adventure: ['mountain', 'nature'],
      relax: ['beach', 'island', 'nature'],
      explore: ['nature', 'mountain', 'cultural'],
      food: ['city', 'cultural'],
      culture: ['cultural', 'city'],
      nature: ['nature', 'mountain', 'island'],
      learn: ['cultural', 'city'],
      fun: ['city', 'beach'],
      photo: ['nature', 'island', 'cultural'],
    };
    if (destination.travelStyles?.includes(style as TravelStyle)) return true;
    if (style === 'budget') return destination.budget.min <= 800000;
    if (style === 'mid') return destination.budget.min <= 1500000 && destination.budget.max <= 5000000;
    if (style === 'comfort') return destination.budget.max <= 8000000;
    const mappedTypes = byType[style] ?? [];
    if (mappedTypes.length === 0) return false;
    return destination.type.some(type => mappedTypes.includes(type));
  }

  private matchesParty(destination: Destination, party: TravelParty): boolean {
    if (destination.suitableFor?.includes(party)) return true;
    if (party === 'family') return !destination.type.includes('mountain') || destination.region !== 'north';
    if (party === 'couple') return destination.type.some(t => ['beach', 'island', 'cultural', 'nature'].includes(t));
    if (party === 'solo') return destination.type.some(t => ['city', 'cultural', 'nature'].includes(t));
    return true;
  }

  private estimateConfidence(destination: Destination): number {
    const hasVendor = this.getServicesForDestination(destination.id).length > 0;
    const reviewSignal = Math.min(destination.reviewCount / 1000, 3);
    return Math.min(92, Math.round(68 + reviewSignal * 4 + (hasVendor ? 8 : 0)));
  }
}
