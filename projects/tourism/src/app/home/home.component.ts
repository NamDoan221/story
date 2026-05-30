import {
  ChangeDetectionStrategy,
  Component,
  inject,
  signal,
  OnInit,
  OnDestroy,
  ElementRef,
  viewChildren,
  AfterViewInit,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { DestinationService } from '../core/services/destination.service';
import { ArticleService } from '../core/services/article.service';
import { SeoService } from '../core/services/seo.service';
import { Destination } from '../core/models/destination.model';
import { Article } from '../core/models/article.model';
import { AdBannerComponent } from '../shared/ad-banner/ad-banner.component';
import { NewsletterComponent } from '../shared/newsletter/newsletter.component';
import { LocalizePipe } from '../core/i18n/localize.pipe';
import { IconComponent } from '../shared/icon/icon.component';
import { ParallaxDirective } from '../shared/directives/parallax.directive';
import { TiltDirective } from '../shared/directives/tilt.directive';
import { CursorFollowDirective } from '../shared/directives/cursor-follow.directive';
import { BilingualHeadingComponent } from '../shared/bilingual-heading/bilingual-heading.component';
import { SectionOrnamentComponent } from '../shared/section-ornament/section-ornament.component';
import { StampSealComponent } from '../shared/stamp-seal/stamp-seal.component';

@Component({
  selector: 'app-home',
  standalone: true,
  imports: [RouterLink, FormsModule, TranslatePipe, LocalizePipe, AdBannerComponent, NewsletterComponent, IconComponent, ParallaxDirective, TiltDirective, CursorFollowDirective, BilingualHeadingComponent, SectionOrnamentComponent, StampSealComponent],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent implements OnInit, AfterViewInit, OnDestroy {
  private readonly translate = inject(TranslateService);
  private readonly destSvc = inject(DestinationService);
  private readonly articleSvc = inject(ArticleService);
  private readonly seo = inject(SeoService);

  readonly featured = signal<Destination[]>([]);
  readonly articles = signal<Article[]>([]);
  readonly searchQuery = signal('');

  /** Magazine issue masthead — derived from current date. Romanizes the month
   *  number so the homepage feels like a numbered periodical issue. */
  readonly issue = (() => {
    const now = new Date();
    const year = now.getFullYear();
    const monthIdx = now.getMonth(); // 0-based
    const roman = ['I','II','III','IV','V','VI','VII','VIII','IX','X','XI','XII'];
    const seasonsVi = ['Đông','Đông','Xuân','Xuân','Xuân','Hạ','Hạ','Hạ','Thu','Thu','Thu','Đông'];
    const seasonsEn = ['Winter','Winter','Spring','Spring','Spring','Summer','Summer','Summer','Autumn','Autumn','Autumn','Winter'];
    return {
      volume: year - 2025,                 // 2026 → Vol. 01
      number: monthIdx + 1,                // 1..12
      roman: roman[monthIdx],
      seasonVi: seasonsVi[monthIdx],
      seasonEn: seasonsEn[monthIdx],
      year,
    };
  })();

  readonly heroImages = [
    'https://images.unsplash.com/photo-1528127269322-539801943592?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1583417319070-4a69db38a482?auto=format&fit=crop&w=1920&q=80',
    'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?auto=format&fit=crop&w=1920&q=80',
  ];
  readonly heroIdx = signal(0);

  private readonly statEls = viewChildren<ElementRef<HTMLElement>>('statValue');
  private statIo?: IntersectionObserver;
  private heroTimer?: ReturnType<typeof setInterval>;

  ngOnInit(): void {
    this.featured.set(this.destSvc.getFeatured(6));
    this.articles.set(this.articleSvc.getFeatured(3));
    this.applyHomeSeo();
    this.translate.onLangChange.subscribe(() => this.applyHomeSeo());
    this.heroTimer = setInterval(() => this.heroIdx.update(i => (i + 1) % this.heroImages.length), 6000);
  }

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    this.statIo = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting && entry.target instanceof HTMLElement) {
          this.animateCount(entry.target, reduced);
          this.statIo?.unobserve(entry.target);
        }
      });
    }, { threshold: 0.5 });
    this.statEls().forEach(ref => this.statIo!.observe(ref.nativeElement));
  }

  ngOnDestroy(): void {
    if (this.heroTimer) clearInterval(this.heroTimer);
    this.statIo?.disconnect();
  }

  private animateCount(el: HTMLElement, reduced: boolean): void {
    const target = Number(el.dataset['target'] ?? '0');
    const suffix = el.dataset['suffix'] ?? '';
    if (!Number.isFinite(target)) return;
    if (reduced) {
      el.textContent = target.toLocaleString('vi-VN') + suffix;
      return;
    }
    const duration = 1400;
    const start = performance.now();
    const step = (now: number) => {
      const p = Math.min((now - start) / duration, 1);
      const eased = 1 - Math.pow(1 - p, 3);
      const value = Math.round(target * eased);
      el.textContent = value.toLocaleString('vi-VN') + suffix;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }

  private applyHomeSeo(): void {
    this.translate.get(['seo.homeTitle', 'seo.homeDesc']).subscribe(t => {
      this.seo.update({
        title: t['seo.homeTitle'],
        description: t['seo.homeDesc'],
        image: this.heroImages[0],
        type: 'website',
      });
    });
  }

  onSearch(): void {
    if (this.searchQuery().trim()) {
      window.location.href = `/destinations?search=${encodeURIComponent(this.searchQuery())}`;
    }
  }

  regionIkey(region: string): string {
    const m: Record<string, string> = {
      north: 'destinations.regionNorth',
      central: 'destinations.regionCentral',
      south: 'destinations.regionSouth',
    };
    return m[region] ?? region;
  }

  categoryKey(cat: string): string {
    return `category.${cat}`;
  }

  /** Region code chip for the compact stamp on dest cards. */
  regionCode(region: string): string {
    const m: Record<string, string> = { north: 'VN-NOR', central: 'VN-CEN', south: 'VN-SOU' };
    return m[region] ?? 'VN';
  }
}
