import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzSizeLDSType } from 'ng-zorro-antd/core/types';

export type UiSelectMode = 'default' | 'multiple' | 'tags';
export type UiSelectSize = NzSizeLDSType;

export interface UiSelectOption<T = unknown> {
  label: string;
  value: T;
  disabled?: boolean;
}

@Component({
  selector: 'ui-select',
  standalone: true,
  imports: [NzSelectModule, FormsModule],
  template: `
    <nz-select
      [nzMode]="mode()"
      [nzSize]="size()"
      [nzPlaceHolder]="placeholder()"
      [nzAllowClear]="allowClear()"
      [nzShowSearch]="showSearch()"
      [nzDisabled]="disabled()"
      [nzLoading]="loading()"
      [(ngModel)]="value"
      (ngModelChange)="onValueChange($event)"
      (nzOpenChange)="openChange.emit($event)"
      style="width: 100%"
    >
      @for (opt of options(); track opt.value) {
        <nz-option
          [nzLabel]="opt.label"
          [nzValue]="opt.value"
          [nzDisabled]="opt.disabled ?? false"
        />
      }
    </nz-select>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiSelectComponent),
      multi: true,
    },
  ],
})
export class UiSelectComponent<T = unknown> implements ControlValueAccessor {
  readonly mode = input<UiSelectMode>('default');
  readonly size = input<UiSelectSize>('default');
  readonly placeholder = input<string>('Chọn...');
  readonly allowClear = input<boolean>(true);
  readonly showSearch = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly loading = input<boolean>(false);
  readonly options = input<UiSelectOption<T>[]>([]);

  readonly valueChange = output<T>();
  readonly openChange = output<boolean>();

  value: T | T[] | null = null;

  onChange: (v: T | T[] | null) => void = () => {};
  onTouched: () => void = () => {};

  onValueChange(val: T | T[] | null): void {
    this.value = val;
    this.onChange(val);
    this.valueChange.emit(val as T);
  }

  writeValue(val: T | T[] | null): void {
    this.value = val ?? null;
  }

  registerOnChange(fn: (v: T | T[] | null) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(): void {}
}
