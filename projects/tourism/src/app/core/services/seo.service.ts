import { Injectable, inject } from '@angular/core';
import { Meta, Title } from '@angular/platform-browser';
import { DOCUMENT } from '@angular/common';
import { TranslateService } from '@ngx-translate/core';

export interface SeoMeta {
  title: string;
  description: string;
  image?: string;
  url?: string;
  type?: 'website' | 'article';
  jsonLd?: object;
}

@Injectable({ providedIn: 'root' })
export class SeoService {
  private readonly title = inject(Title);
  private readonly meta = inject(Meta);
  private readonly doc = inject(DOCUMENT);
  private readonly translate = inject(TranslateService);

  private siteName(): string {
    return this.translate.instant('brand.full');
  }

  update(config: SeoMeta): void {
    const fullTitle = `${config.title} | ${this.siteName()}`;
    this.title.setTitle(fullTitle);

    this.meta.updateTag({ name: 'description', content: config.description });

    // Open Graph
    this.meta.updateTag({ property: 'og:title', content: fullTitle });
    this.meta.updateTag({ property: 'og:description', content: config.description });
    this.meta.updateTag({ property: 'og:type', content: config.type ?? 'website' });
    if (config.image) {
      this.meta.updateTag({ property: 'og:image', content: config.image });
    }
    if (config.url) {
      this.meta.updateTag({ property: 'og:url', content: config.url });
    }
    this.meta.updateTag({ property: 'og:site_name', content: this.siteName() });

    // Twitter Card
    this.meta.updateTag({ name: 'twitter:card', content: 'summary_large_image' });
    this.meta.updateTag({ name: 'twitter:title', content: fullTitle });
    this.meta.updateTag({ name: 'twitter:description', content: config.description });
    if (config.image) {
      this.meta.updateTag({ name: 'twitter:image', content: config.image });
    }

    // JSON-LD Schema
    if (config.jsonLd) {
      this.updateJsonLd(config.jsonLd);
    }
  }

  updateDestination(params: { name: string; description: string; image: string; url: string; rating: number; reviewCount: number }): void {
    this.update({
      title: `${params.name}${this.translate.instant('seo.destinationSuffix')}`,
      description: params.description,
      image: params.image,
      url: params.url,
      type: 'website',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'TouristAttraction',
        'name': params.name,
        'description': params.description,
        'image': params.image,
        'url': params.url,
        'aggregateRating': {
          '@type': 'AggregateRating',
          'ratingValue': params.rating,
          'reviewCount': params.reviewCount,
          'bestRating': 5,
          'worstRating': 1,
        },
      },
    });
  }

  updateArticle(params: { title: string; description: string; image: string; url: string; author: string; date: string }): void {
    this.update({
      title: params.title,
      description: params.description,
      image: params.image,
      url: params.url,
      type: 'article',
      jsonLd: {
        '@context': 'https://schema.org',
        '@type': 'Article',
        'headline': params.title,
        'description': params.description,
        'image': params.image,
        'url': params.url,
        'author': { '@type': 'Person', 'name': params.author },
        'datePublished': params.date,
        'publisher': {
          '@type': 'Organization',
          'name': this.siteName(),
        },
      },
    });
  }

  private updateJsonLd(data: object): void {
    const existing = this.doc.getElementById('json-ld-schema');
    if (existing) {
      existing.textContent = JSON.stringify(data);
    } else {
      const script = this.doc.createElement('script');
      script.id = 'json-ld-schema';
      script.type = 'application/ld+json';
      script.textContent = JSON.stringify(data);
      this.doc.head.appendChild(script);
    }
  }
}
