import { provideTranslateLoader, provideTranslateService } from '@ngx-translate/core';
import { BundledTranslateLoader } from './i18n/bundled-translate.loader';

/** ngx-translate: bản dịch bundle sẵn (không gọi /assets/i18n/*.json). */
export function provideTourismI18n() {
  return [
    ...provideTranslateService({
      loader: provideTranslateLoader(BundledTranslateLoader),
      fallbackLang: 'vi',
      lang: 'vi',
    }),
  ];
}
