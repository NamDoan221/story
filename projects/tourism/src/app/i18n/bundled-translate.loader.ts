import { Injectable } from '@angular/core';
import { TranslateLoader } from '@ngx-translate/core';
import { Observable, of } from 'rxjs';
import type { TranslationObject } from '@ngx-translate/core';

import vi from '../../assets/i18n/vi.json';
import en from '../../assets/i18n/en.json';

const BUNDLED: Record<string, TranslationObject> = {
  vi: vi as TranslationObject,
  en: en as TranslationObject,
};

/**
 * Đọc bản dịch từ bundle (esbuild import JSON) thay vì /assets/... qua HTTP,
 * tránh 404 khi dev server / host MFE không expose đúng thư mục assets.
 */
@Injectable({ providedIn: 'root' })
export class BundledTranslateLoader extends TranslateLoader {
  override getTranslation(lang: string): Observable<TranslationObject> {
    const raw = BUNDLED[lang] ?? BUNDLED['vi'];
    return of(raw);
  }
}
