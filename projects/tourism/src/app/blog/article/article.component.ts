import {
  ChangeDetectionStrategy, Component, inject, signal, OnInit, OnDestroy, HostListener,
  AfterViewChecked, ElementRef, viewChild,
} from '@angular/core';
import { RouterLink, ActivatedRoute } from '@angular/router';
import { DomSanitizer, SafeHtml } from '@angular/platform-browser';
import { TranslateService, TranslatePipe } from '@ngx-translate/core';
import { ArticleService } from '../../core/services/article.service';
import { SeoService } from '../../core/services/seo.service';
import { LocaleService } from '../../core/services/locale.service';
import { Article, ArticleCategory } from '../../core/models/article.model';
import { AdBannerComponent } from '../../shared/ad-banner/ad-banner.component';
import { NewsletterComponent } from '../../shared/newsletter/newsletter.component';
import { TitlecasePipe } from '../../shared/titlecase.pipe';
import { LocalizePipe } from '../../core/i18n/localize.pipe';
import { IconComponent } from '../../shared/icon/icon.component';
import { BilingualHeadingComponent } from '../../shared/bilingual-heading/bilingual-heading.component';
import { StampSealComponent } from '../../shared/stamp-seal/stamp-seal.component';
import { SectionOrnamentComponent } from '../../shared/section-ornament/section-ornament.component';

interface TocItem {
  id: string;
  text: string;
  level: 2 | 3;
}

@Component({
  selector: 'app-article',
  standalone: true,
  imports: [RouterLink, AdBannerComponent, NewsletterComponent, TitlecasePipe, TranslatePipe, LocalizePipe, IconComponent, BilingualHeadingComponent, StampSealComponent, SectionOrnamentComponent],
  templateUrl: './article.component.html',
  styleUrl: './article.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class ArticleComponent implements OnInit, OnDestroy, AfterViewChecked {
  private readonly translate = inject(TranslateService);
  private readonly locale = inject(LocaleService);
  private readonly svc = inject(ArticleService);
  private readonly seo = inject(SeoService);
  private readonly route = inject(ActivatedRoute);
  private readonly sanitizer = inject(DomSanitizer);

  readonly article = signal<Article | null>(null);
  readonly related = signal<Article[]>([]);
  readonly readProgress = signal(0);
  readonly copyState = signal<'idle' | 'copied'>('idle');
  readonly toc = signal<TocItem[]>([]);
  readonly activeToc = signal<string>('');
  private copyTimer?: ReturnType<typeof setTimeout>;
  private readonly proseRef = viewChild<ElementRef<HTMLElement>>('prose');
  private tocBuilt = false;
  private lastArticleId = '';

  /** Stable "Article No. XX" — derive from numeric id when present, else hash slug. */
  articleNo(a: Article): string {
    const n = Number(a.id);
    const raw = Number.isFinite(n) ? n : this.hashSlug(a.slug);
    return String(raw).padStart(3, '0');
  }

  private hashSlug(slug: string): number {
    let h = 0;
    for (let i = 0; i < slug.length; i++) h = (h * 31 + slug.charCodeAt(i)) | 0;
    return Math.abs(h) % 1000;
  }

  ngOnInit(): void {
    this.route.paramMap.subscribe(p => {
      const slug = p.get('slug') ?? '';
      const a = this.svc.getBySlug(slug);
      this.article.set(a ?? null);
      if (a) {
        this.related.set(this.svc.getRelated(a));
        this.applyArticleSeo(a);
      }
    });
    this.translate.onLangChange.subscribe(() => {
      const a = this.article();
      if (a) this.applyArticleSeo(a);
    });
  }

  private applyArticleSeo(a: Article): void {
    this.seo.updateArticle({
      title: this.locale.pick(a.title),
      description: this.locale.pick(a.excerpt),
      image: a.coverImage,
      url: `https://khampha-vietnam.vn/blog/${a.slug}`,
      author: a.author,
      date: a.publishedAt,
    });
  }

  ngOnDestroy(): void {
    if (this.copyTimer) clearTimeout(this.copyTimer);
  }

  /** After `[innerHTML]` renders the article body, scan headings → TOC. */
  ngAfterViewChecked(): void {
    const a = this.article();
    if (!a) return;
    if (a.id !== this.lastArticleId) {
      this.tocBuilt = false;
      this.lastArticleId = a.id;
    }
    if (this.tocBuilt) return;

    const proseEl = this.proseRef()?.nativeElement;
    if (!proseEl) return;
    const headings = proseEl.querySelectorAll<HTMLElement>('h2, h3');
    if (!headings.length) { this.tocBuilt = true; return; }

    const items: TocItem[] = [];
    headings.forEach((h, idx) => {
      const slug = this.slugify(h.textContent ?? `section-${idx}`);
      const id = `s-${idx}-${slug}`;
      h.id = id;
      h.classList.add('toc-anchor');
      items.push({ id, text: h.textContent?.trim() ?? '', level: h.tagName === 'H2' ? 2 : 3 });
    });
    this.toc.set(items);
    this.tocBuilt = true;
  }

  @HostListener('window:scroll')
  onScroll(): void {
    const article = document.querySelector('.article-body') as HTMLElement | null;
    if (!article) { this.readProgress.set(0); return; }
    const rect = article.getBoundingClientRect();
    const vh = window.innerHeight;
    const total = rect.height - vh;
    const passed = -rect.top;
    const ratio = total > 0 ? passed / total : 0;
    this.readProgress.set(Math.min(Math.max(ratio, 0), 1));

    // Update active TOC entry — first heading whose top is above the 30% line
    const headings = this.toc();
    if (!headings.length) return;
    const threshold = vh * 0.3;
    let active = headings[0].id;
    for (const item of headings) {
      const el = document.getElementById(item.id);
      if (!el) continue;
      if (el.getBoundingClientRect().top <= threshold) active = item.id;
    }
    if (active !== this.activeToc()) this.activeToc.set(active);
  }

  scrollToHeading(id: string, ev: Event): void {
    ev.preventDefault();
    const el = document.getElementById(id);
    if (!el) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const top = el.getBoundingClientRect().top + window.scrollY - 90; // offset for fixed header
    window.scrollTo({ top, behavior: reduced ? 'auto' : 'smooth' });
  }

  private slugify(s: string): string {
    return s.toLowerCase()
      .normalize('NFD').replace(/[̀-ͯ]/g, '')
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 40);
  }

  categoryKey(cat: ArticleCategory): string {
    return `category.${cat}`;
  }

  safeHtml(html: { vi: string; en: string }): SafeHtml {
    return this.sanitizer.bypassSecurityTrustHtml(this.locale.pick(html));
  }

  share(platform: 'facebook' | 'twitter'): void {
    const url = encodeURIComponent(window.location.href);
    const text = encodeURIComponent(this.locale.pick(this.article()?.title ?? { vi: '', en: '' }));
    const targets: Record<string, string> = {
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${url}`,
      twitter:  `https://twitter.com/intent/tweet?url=${url}&text=${text}`,
    };
    window.open(targets[platform], '_blank', 'noopener,noreferrer,width=600,height=480');
  }

  copyLink(): void {
    if (!navigator.clipboard) return;
    navigator.clipboard.writeText(window.location.href).then(() => {
      this.copyState.set('copied');
      if (this.copyTimer) clearTimeout(this.copyTimer);
      this.copyTimer = setTimeout(() => this.copyState.set('idle'), 2000);
    });
  }
}
