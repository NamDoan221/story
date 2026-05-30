import { Injectable, inject, signal } from '@angular/core';
import { TranslateService } from '@ngx-translate/core';

export type AppLang = 'vi' | 'en';

/**
 * Đồng bộ ngôn ngữ UI với TranslateService + signal để computed/pipe bắt được đổi ngôn ngữ.
 */
@Injectable({ providedIn: 'root' })
export class LocaleService {
  private readonly translate = inject(TranslateService);

  /** Luôn khớp TranslateService.getCurrentLang() sau khi translations load */
  readonly currentLang = signal<AppLang>(this.initialLang());

  constructor() {
    this.translate.onLangChange.subscribe(e => this.currentLang.set(e.lang as AppLang));
  }

  private initialLang(): AppLang {
    const l = this.translate.getCurrentLang() ?? this.translate.getFallbackLang() ?? 'vi';
    return (l === 'en' ? 'en' : 'vi') as AppLang;
  }

  use(lang: AppLang): void {
    this.translate.use(lang);
  }

  toggle(): void {
    this.use(this.currentLang() === 'vi' ? 'en' : 'vi');
  }

  /** Nội dung song ngữ trong data — trong template có thể dùng `| localize` hoặc `pick()` trong TS. */
  pick<T extends { vi: string; en: string }>(obj: T | null | undefined): string {
    if (!obj) return '';
    return this.currentLang() === 'en' ? obj.en : obj.vi;
  }
}
