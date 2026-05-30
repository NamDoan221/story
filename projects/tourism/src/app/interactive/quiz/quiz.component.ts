import {
  ChangeDetectionStrategy, Component, inject, signal, computed,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { TranslatePipe } from '@ngx-translate/core';
import { DestinationService } from '../../core/services/destination.service';
import {
  DestinationRecommendation, DestinationType, Region, TravelParty, TravelStyle, TripPreferences,
} from '../../core/models/destination.model';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent } from '../../shared/icon/icon.component';

interface QuizQuestion {
  id: number;
  question: { vi: string; en: string };
  options: { label: { vi: string; en: string }; value: string }[];
}

@Component({
  selector: 'app-quiz',
  standalone: true,
  imports: [RouterLink, TranslatePipe, LocalizePipe, IconComponent],
  templateUrl: './quiz.component.html',
  styleUrl: './quiz.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class QuizComponent {
  private readonly destSvc = inject(DestinationService);

  readonly step = signal(0);
  readonly answers = signal<string[]>([]);
  readonly results = signal<DestinationRecommendation[]>([]);
  readonly preferences = signal<TripPreferences | null>(null);

  readonly questions: QuizQuestion[] = [
    {
      id: 1,
      question: { vi: 'Bạn thích loại phong cảnh nào?', en: 'What type of scenery do you prefer?' },
      options: [
        { label: { vi: 'Biển và đảo', en: 'Sea and islands' }, value: 'beach' },
        { label: { vi: 'Núi và rừng', en: 'Mountains and forests' }, value: 'mountain' },
        { label: { vi: 'Thành phố sôi động', en: 'Vibrant cities' }, value: 'city' },
        { label: { vi: 'Di tích lịch sử', en: 'Historical sites' }, value: 'cultural' },
      ],
    },
    {
      id: 2,
      question: { vi: 'Bạn muốn đi du lịch ở vùng nào?', en: 'Which region interests you?' },
      options: [
        { label: { vi: 'Miền Bắc', en: 'North Vietnam' }, value: 'north' },
        { label: { vi: 'Miền Trung', en: 'Central Vietnam' }, value: 'central' },
        { label: { vi: 'Miền Nam', en: 'South Vietnam' }, value: 'south' },
        { label: { vi: 'Không quan trọng', en: 'No preference' }, value: 'any' },
      ],
    },
    {
      id: 3,
      question: { vi: 'Hoạt động yêu thích của bạn là gì?', en: 'What activity do you enjoy most?' },
      options: [
        { label: { vi: 'Thể thao mạo hiểm', en: 'Adventure sports' }, value: 'adventure' },
        { label: { vi: 'Chụp ảnh & khám phá', en: 'Photography & exploring' }, value: 'explore' },
        { label: { vi: 'Ẩm thực & văn hóa', en: 'Food & culture' }, value: 'food' },
        { label: { vi: 'Thư giãn & nghỉ dưỡng', en: 'Relaxation & wellness' }, value: 'relax' },
      ],
    },
    {
      id: 4,
      question: { vi: 'Ngân sách cho chuyến đi?', en: 'What is your travel budget?' },
      options: [
        { label: { vi: 'Tiết kiệm (< 2 triệu)', en: 'Budget (< 2M VND)' }, value: 'budget' },
        { label: { vi: 'Vừa phải (2-5 triệu)', en: 'Mid-range (2-5M VND)' }, value: 'mid' },
        { label: { vi: 'Thoải mái (5-10 triệu)', en: 'Comfortable (5-10M VND)' }, value: 'comfort' },
        { label: { vi: 'Cao cấp (> 10 triệu)', en: 'Luxury (> 10M VND)' }, value: 'luxury' },
      ],
    },
    {
      id: 5,
      question: { vi: 'Thời điểm bạn muốn đi?', en: 'When do you plan to travel?' },
      options: [
        { label: { vi: 'Tháng 1-3', en: 'January–March' }, value: '2' },
        { label: { vi: 'Tháng 4-6', en: 'April–June' }, value: '5' },
        { label: { vi: 'Tháng 7-9', en: 'July–September' }, value: '8' },
        { label: { vi: 'Tháng 10-12', en: 'October–December' }, value: '11' },
      ],
    },
    {
      id: 6,
      question: { vi: 'Bạn dự kiến đi mấy ngày?', en: 'How many days will you travel?' },
      options: [
        { label: { vi: 'Cuối tuần 2 ngày', en: 'Weekend, 2 days' }, value: '2' },
        { label: { vi: '3 ngày 2 đêm', en: '3 days, 2 nights' }, value: '3' },
        { label: { vi: '4-5 ngày', en: '4-5 days' }, value: '5' },
        { label: { vi: 'Trên 1 tuần', en: 'More than a week' }, value: '7' },
      ],
    },
    {
      id: 7,
      question: { vi: 'Bạn đi cùng ai?', en: 'Who are you travelling with?' },
      options: [
        { label: { vi: 'Một mình', en: 'Solo' }, value: 'solo' },
        { label: { vi: 'Đôi lứa', en: 'Couple' }, value: 'couple' },
        { label: { vi: 'Gia đình', en: 'Family' }, value: 'family' },
        { label: { vi: 'Nhóm bạn', en: 'Group of friends' }, value: 'group' },
      ],
    },
    {
      id: 8,
      question: { vi: 'Điều gì quan trọng nhất với bạn?', en: 'What matters most to you?' },
      options: [
        { label: { vi: 'Thiên nhiên nguyên sơ', en: 'Pristine nature' }, value: 'nature' },
        { label: { vi: 'Học hỏi văn hóa', en: 'Learning culture' }, value: 'culture' },
        { label: { vi: 'Giải trí & mua sắm', en: 'Entertainment & shopping' }, value: 'comfort' },
        { label: { vi: 'Check-in điểm đẹp', en: 'Instagram-worthy spots' }, value: 'relax' },
      ],
    },
  ];

  answer(value: string): void {
    const newAnswers = [...this.answers(), value];
    this.answers.set(newAnswers);

    if (this.step() < this.questions.length - 1) {
      this.step.update(s => s + 1);
    } else {
      this.calculateResult(newAnswers);
    }
  }

  private calculateResult(answers: string[]): void {
    const budgetMap = {
      budget: 2000000,
      mid: 5000000,
      comfort: 10000000,
      luxury: 20000000,
    };
    const preference: TripPreferences = {
      scenery: answers[0] as DestinationType,
      region: answers[1] as Region | 'any',
      activity: answers[2] as TravelStyle,
      budgetTier: answers[3] as TripPreferences['budgetTier'],
      budgetVnd: budgetMap[answers[3] as keyof typeof budgetMap],
      month: Number(answers[4]),
      days: Number(answers[5]),
      party: answers[6] as TravelParty,
      priority: answers[7] as TravelStyle,
    };

    this.preferences.set(preference);
    this.results.set(this.destSvc.recommend(preference, 5));
  }

  restart(): void {
    this.step.set(0);
    this.answers.set([]);
    this.results.set([]);
    this.preferences.set(null);
  }

  goBack(): void {
    if (this.step() === 0) return;
    this.answers.update(a => a.slice(0, -1));
    this.step.update(s => s - 1);
  }

  readonly progress = computed(() =>
    Math.round(((this.step() + (this.results().length ? 1 : 0)) / this.questions.length) * 100)
  );

  trustScore(rec: DestinationRecommendation): number {
    return this.destSvc.getTrust(rec.destination).score;
  }

  plannerParams(rec: DestinationRecommendation): Record<string, string | number> {
    const prefs = this.preferences();
    return {
      seed: rec.destination.slug,
      days: prefs?.days ?? 3,
      month: prefs?.month ?? '',
      budget: prefs?.budgetVnd ?? '',
    };
  }
}
