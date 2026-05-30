export type ArticleCategory = 'food' | 'culture' | 'tips' | 'itinerary' | 'news';

export interface Article {
  id: string;
  slug: string;
  title: { vi: string; en: string };
  excerpt: { vi: string; en: string };
  content: { vi: string; en: string };
  category: ArticleCategory;
  author: string;
  publishedAt: string;
  coverImage: string;
  readTime: number;
  tags: string[];
  relatedDestinations: string[];
  featured: boolean;
}

export const CATEGORY_LABELS: Record<ArticleCategory, { vi: string; en: string }> = {
  food: { vi: 'Ẩm thực', en: 'Food & Drink' },
  culture: { vi: 'Văn hóa', en: 'Culture' },
  tips: { vi: 'Mẹo du lịch', en: 'Travel Tips' },
  itinerary: { vi: 'Lịch trình', en: 'Itinerary' },
  news: { vi: 'Tin tức', en: 'News' },
};
