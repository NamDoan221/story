import {
  ChangeDetectionStrategy, Component, inject, signal, OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { DestinationService } from '../../core/services/destination.service';
import { UserReportService } from '../../core/services/user-report.service';
import { SeoService } from '../../core/services/seo.service';
import { LocaleService } from '../../core/services/locale.service';
import {
  Destination, DestinationType, DataConfidence, TravelService, UserReport,
} from '../../core/models/destination.model';
import { AdBannerComponent } from '../../shared/ad-banner/ad-banner.component';
import { NewsletterComponent } from '../../shared/newsletter/newsletter.component';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent } from '../../shared/icon/icon.component';
import { BilingualHeadingComponent } from '../../shared/bilingual-heading/bilingual-heading.component';
import { StampSealComponent } from '../../shared/stamp-seal/stamp-seal.component';

@Component({
  selector: 'app-destination-detail',
  standalone: true,
  imports: [FormsModule, RouterLink, AdBannerComponent, NewsletterComponent, TranslatePipe, LocalizePipe, IconComponent, BilingualHeadingComponent, StampSealComponent],
  templateUrl: './destination-detail.component.html',
  styleUrl: './destination-detail.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class DestinationDetailComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly locale = inject(LocaleService);
  private readonly svc = inject(DestinationService);
  private readonly reports = inject(UserReportService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);

  readonly dest = signal<Destination | null>(null);
  readonly similar = signal<Destination[]>([]);
  readonly activeImg = signal(0);
  readonly reportField = signal<UserReport['field']>('price');
  readonly reportMessage = signal('');
  readonly reportContact = signal('');
  readonly reportSaved = signal(false);

  private readonly typeKeys: Record<DestinationType, string> = {
    beach: 'destinations.typeBeach',
    mountain: 'destinations.typeMountain',
    city: 'destinations.typeCity',
    cultural: 'destinations.typeCulture',
    nature: 'destinations.typeNature',
    island: 'destinations.typeIsland',
  };

  ngOnInit(): void {
    this.route.paramMap.subscribe(p => {
      const slug = p.get('slug') ?? '';
      const d = this.svc.getBySlug(slug);
      this.dest.set(d ?? null);
      if (d) {
        this.similar.set(this.svc.getSimilar(d));
        this.applyDestinationSeo(d);
      }
    });
    this.translate.onLangChange.subscribe(() => {
      const d = this.dest();
      if (d) this.applyDestinationSeo(d);
    });
  }

  private applyDestinationSeo(d: Destination): void {
    this.seo.updateDestination({
      name: this.locale.pick(d.name),
      description: this.locale.pick(d.excerpt),
      image: d.coverImage,
      url: `https://khampha-vietnam.vn/destinations/${d.slug}`,
      rating: d.rating,
      reviewCount: d.reviewCount,
    });
  }

  typeLabelKey(t: DestinationType): string {
    return this.typeKeys[t] ?? t;
  }

  regionLabelKey(region: string): string {
    const m: Record<string, string> = {
      north: 'mapRegion.north',
      central: 'mapRegion.central',
      south: 'mapRegion.south',
    };
    return m[region] ?? region;
  }

  isBestMonth(idx: number, dest: Destination): boolean {
    return dest.bestMonths.includes(idx + 1);
  }

  monthKey(i: number): string {
    return `months.m${i + 1}`;
  }

  localizedHtml(html: { vi: string; en: string }): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.locale.pick(html));
  }

  trust(d: Destination): DataConfidence {
    return this.svc.getTrust(d);
  }

  services(d: Destination): TravelService[] {
    return this.svc.getServicesForDestination(d.id);
  }

  reportCount(d: Destination): number {
    return this.reports.getByDestination(d.id).length;
  }

  submitReport(d: Destination): void {
    const message = this.reportMessage().trim();
    if (!message) return;
    this.reports.submit({
      destinationId: d.id,
      field: this.reportField(),
      message,
      contact: this.reportContact().trim() || undefined,
    });
    this.reportMessage.set('');
    this.reportContact.set('');
    this.reportSaved.set(true);
  }

  requestLead(service: TravelService, d: Destination): void {
    const subject = encodeURIComponent(`Yêu cầu báo giá: ${this.locale.pick(service.title)}`);
    const body = encodeURIComponent([
      `Tôi quan tâm ${this.locale.pick(service.title)} tại ${this.locale.pick(d.name)}.`,
      `Nhà cung cấp: ${service.provider}`,
      '',
      'Vui lòng gửi thêm thông tin giá, lịch trống và điều kiện huỷ.',
      'Nguồn lead: destination-detail',
    ].join('\n'));
    window.location.href = `mailto:travel-partner@example.com?subject=${subject}&body=${body}`;
  }
}
