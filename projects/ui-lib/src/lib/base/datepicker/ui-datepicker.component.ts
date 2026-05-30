import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzSizeLDSType } from 'ng-zorro-antd/core/types';

export type UiDatepickerSize = NzSizeLDSType;
export type UiDatepickerMode = 'date' | 'week' | 'month' | 'quarter' | 'year';

@Component({
  selector: 'ui-datepicker',
  standalone: true,
  imports: [NzDatePickerModule, FormsModule],
  template: `
    <nz-date-picker
      [nzMode]="mode()"
      [nzSize]="size()"
      [nzFormat]="format()"
      [nzPlaceHolder]="placeholder()"
      [nzDisabled]="disabled()"
      [nzAllowClear]="allowClear()"
      [(ngModel)]="value"
      (ngModelChange)="onValueChange($event)"
      style="width: 100%"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiDatepickerComponent),
      multi: true,
    },
  ],
})
export class UiDatepickerComponent implements ControlValueAccessor {
  readonly mode = input<UiDatepickerMode>('date');
  readonly size = input<UiDatepickerSize>('default');
  readonly format = input<string>('dd/MM/yyyy');
  readonly placeholder = input<string>('Chọn ngày');
  readonly disabled = input<boolean>(false);
  readonly allowClear = input<boolean>(true);

  readonly dateChange = output<Date | null>();

  value: Date | null = null;

  onChange: (v: Date | null) => void = () => {};
  onTouched: () => void = () => {};

  onValueChange(val: Date | null): void {
    this.value = val;
    this.onChange(val);
    this.dateChange.emit(val);
  }

  writeValue(val: Date | null): void {
    this.value = val ?? null;
  }

  registerOnChange(fn: (v: Date | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(): void {}
}
