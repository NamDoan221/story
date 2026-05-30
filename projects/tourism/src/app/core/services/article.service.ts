import { Injectable, signal } from '@angular/core';
import { ARTICLES } from '../data/articles.data';
import { Article, ArticleCategory } from '../models/article.model';

@Injectable({ providedIn: 'root' })
export class ArticleService {
  private readonly all = signal<Article[]>(ARTICLES);

  getAll(): Article[] {
    return this.all();
  }

  getFeatured(count = 3): Article[] {
    return this.all().filter(a => a.featured).slice(0, count);
  }

  getBySlug(slug: string): Article | undefined {
    return this.all().find(a => a.slug === slug);
  }

  getByCategory(cat: ArticleCategory): Article[] {
    return this.all().filter(a => a.category === cat);
  }

  getRelated(article: Article, count = 3): Article[] {
    return this.all()
      .filter(a => a.id !== article.id && a.category === article.category)
      .slice(0, count);
  }

  search(query: string): Article[] {
    const q = query.toLowerCase();
    return this.all().filter(a =>
      a.title.vi.toLowerCase().includes(q) ||
      a.title.en.toLowerCase().includes(q) ||
      a.tags.some(t => t.toLowerCase().includes(q))
    );
  }
}
