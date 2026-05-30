import {
  ChangeDetectionStrategy, Component, inject, signal, OnInit, computed,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { ArticleService } from '../core/services/article.service';
import { SeoService } from '../core/services/seo.service';
import { Article, ArticleCategory } from '../core/models/article.model';
import { AdBannerComponent } from '../shared/ad-banner/ad-banner.component';
import { LocaleService } from '../core/services/locale.service';
import { LocalizePipe } from '../core/i18n/localize.pipe';
import { IconComponent } from '../shared/icon/icon.component';
import { PageHeaderComponent, BreadcrumbItem } from '../shared/page-header/page-header.component';

@Component({
  selector: 'app-blog',
  standalone: true,
  imports: [RouterLink, FormsModule, AdBannerComponent, TranslatePipe, LocalizePipe, IconComponent, PageHeaderComponent],
  templateUrl: './blog.component.html',
  styleUrl: './blog.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class BlogComponent implements OnInit {
  private readonly translate = inject(TranslateService);
  private readonly locale = inject(LocaleService);
  private readonly svc = inject(ArticleService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);

  readonly catFilter = signal<ArticleCategory | ''>('');
  readonly search = signal('');

  readonly breadcrumb: BreadcrumbItem[] = [
    { label: 'common.home', keyed: true, link: '/' },
    { label: 'nav.blog', keyed: true },
  ];

  readonly categories: { value: ArticleCategory | ''; labelKey: string }[] = [
    { value: '', labelKey: 'blog.allCategories' },
    { value: 'food', labelKey: 'category.food' },
    { value: 'culture', labelKey: 'category.culture' },
    { value: 'tips', labelKey: 'category.tips' },
    { value: 'itinerary', labelKey: 'category.itinerary' },
    { value: 'news', labelKey: 'category.news' },
  ];

  readonly filtered = computed(() => {
    this.locale.currentLang();
    let list = this.catFilter()
      ? this.svc.getByCategory(this.catFilter() as ArticleCategory)
      : this.svc.getAll();
    if (this.search()) {
      const q = this.search().toLowerCase();
      list = list.filter(a => this.locale.pick(a.title).toLowerCase().includes(q));
    }
    return list;
  });

  ngOnInit(): void {
    this.applyBlogSeo();
    this.translate.onLangChange.subscribe(() => this.applyBlogSeo());
    this.route.queryParams.subscribe(p => {
      if (p['category']) this.catFilter.set(p['category']);
    });
  }

  private applyBlogSeo(): void {
    this.translate.get(['seo.blogTitle', 'seo.blogDesc']).subscribe(t => {
      this.seo.update({
        title: t['seo.blogTitle'],
        description: t['seo.blogDesc'],
      });
    });
  }

  categoryKey(cat: ArticleCategory): string {
    return `category.${cat}`;
  }
}
