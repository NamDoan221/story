import {
  ChangeDetectionStrategy,
  Component,
  forwardRef,
  input,
  output,
} from '@angular/core';
import { ControlValueAccessor, NG_VALUE_ACCESSOR, FormsModule } from '@angular/forms';
import { NzCheckboxModule } from 'ng-zorro-antd/checkbox';

@Component({
  selector: 'ui-checkbox',
  standalone: true,
  imports: [NzCheckboxModule, FormsModule],
  template: `
    <label
      nz-checkbox
      [(ngModel)]="checked"
      [nzDisabled]="disabled()"
      (ngModelChange)="onValueChange($event)"
    >
      {{ label() }}
      <ng-content />
    </label>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
  providers: [
    {
      provide: NG_VALUE_ACCESSOR,
      useExisting: forwardRef(() => UiCheckboxComponent),
      multi: true,
    },
  ],
})
export class UiCheckboxComponent implements ControlValueAccessor {
  readonly label = input<string>('');
  readonly disabled = input<boolean>(false);

  readonly checkedChange = output<boolean>();

  checked = false;

  onChange: (v: boolean) => void = () => {};
  onTouched: () => void = () => {};

  onValueChange(val: boolean): void {
    this.checked = val;
    this.onChange(val);
    this.checkedChange.emit(val);
  }

  writeValue(val: boolean): void {
    this.checked = !!val;
  }

  registerOnChange(fn: (v: boolean) => void): void {
    this.onChange = fn;
  }

  registerOnTouched(fn: () => void): void {
    this.onTouched = fn;
  }

  setDisabledState(): void {}
}
