import { Pipe, PipeTransform, inject } from '@angular/core';
import { LocaleService } from '../services/locale.service';

/** Chọn chuỗi từ `{ vi, en }` theo ngôn ngữ hiện tại. */
@Pipe({
  name: 'localize',
  standalone: true,
  pure: false,
})
export class LocalizePipe implements PipeTransform {
  private readonly locale = inject(LocaleService);

  transform(value: { vi: string; en: string } | null | undefined): string {
    return this.locale.pick(value);
  }
}
