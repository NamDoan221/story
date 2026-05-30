import {
  ChangeDetectionStrategy,
  Component,
  input,
} from '@angular/core';
import { AbstractControl } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';

export type UiFormFieldLayout = 'horizontal' | 'vertical' | 'inline';

@Component({
  selector: 'ui-form-field',
  standalone: true,
  imports: [NzFormModule, NzGridModule],
  template: `
    <nz-form-item>
      @if (label()) {
        <nz-form-label
          [nzRequired]="required()"
          [nzSpan]="labelSpan()"
        >
          {{ label() }}
        </nz-form-label>
      }
      <nz-form-control
        [nzSpan]="controlSpan()"
        [nzValidateStatus]="validationStatus()"
        [nzErrorTip]="errorTip()"
        [nzExtra]="hint()"
      >
        <ng-content />
      </nz-form-control>
    </nz-form-item>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiFormFieldComponent {
  readonly label = input<string>('');
  readonly required = input<boolean>(false);
  readonly labelSpan = input<number>(6);
  readonly controlSpan = input<number>(18);
  readonly hint = input<string>('');

  readonly control = input<AbstractControl | null>(null);

  get validationStatus(): () => AbstractControl | null | string {
    return () => {
      const ctrl = this.control();
      if (!ctrl) return '';
      return ctrl;
    };
  }

  get errorTip(): () => string {
    return () => {
      const ctrl = this.control();
      if (!ctrl || !ctrl.errors) return '';
      const errors = ctrl.errors;
      if (errors['required']) return 'Trường này là bắt buộc';
      if (errors['minlength']) return `Tối thiểu ${errors['minlength'].requiredLength} ký tự`;
      if (errors['maxlength']) return `Tối đa ${errors['maxlength'].requiredLength} ký tự`;
      if (errors['email']) return 'Email không hợp lệ';
      if (errors['pattern']) return 'Giá trị không đúng định dạng';
      if (errors['min']) return `Giá trị tối thiểu là ${errors['min'].min}`;
      if (errors['max']) return `Giá trị tối đa là ${errors['max'].max}`;
      return 'Giá trị không hợp lệ';
    };
  }
}
