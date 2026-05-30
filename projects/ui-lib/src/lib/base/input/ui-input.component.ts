import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  model,
  output,
  viewChild,
  ElementRef,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSizeLDSType } from 'ng-zorro-antd/core/types';

export type UiInputSize = NzSizeLDSType;

@Component({
  selector: 'ui-input',
  standalone: true,
  imports: [NzInputModule, FormsModule],
  template: `
    <input
      #inputEl
      nz-input
      [nzSize]="size()"
      [placeholder]="placeholder()"
      [maxlength]="maxlength()"
      [disabled]="disabled()"
      [readOnly]="readonly()"
      [(ngModel)]="value"
      (blur)="onTouched()"
      (ngModelChange)="onValueChange($event)"
    />
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiInputComponent),
      multi: true,
    },
  ],
})
export class UiInputComponent implements ControlValueAccessor {
  readonly size = input<UiInputSize>('default');
  readonly placeholder = input<string>('');
  readonly maxlength = input<number | string>('');
  readonly disabled = input<boolean>(false);
  readonly readonly = input<boolean>(false);

  readonly valueChange = output<string>();

  readonly inputEl = viewChild<ElementRef<HTMLInputElement>>('inputEl');

  value = '';

  onChange: (v: string) => void = () => {};
  onTouched: () => void = () => {};

  onValueChange(val: string): void {
    this.value = val;
    this.onChange(val);
    this.valueChange.emit(val);
  }

  writeValue(val: string): void {
    this.value = val ?? '';
  }

  registerOnChange(fn: (v: string) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(): void {}

  focus(): void {
    this.inputEl()?.nativeElement.focus();
  }
}
