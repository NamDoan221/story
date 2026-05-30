import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
} from '@angular/core';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzSizeLDSType } from 'ng-zorro-antd/core/types';

export type UiButtonType = 'primary' | 'default' | 'dashed' | 'link' | 'text';
export type UiButtonSize = NzSizeLDSType;
export type UiButtonShape = 'circle' | 'round' | undefined;
export type UiButtonHtmlType = 'button' | 'submit' | 'reset';

@Component({
  selector: 'ui-button',
  standalone: true,
  imports: [NzButtonModule],
  template: `
    <button
      nz-button
      [nzType]="type()"
      [nzSize]="size()"
      [nzShape]="shape()"
      [nzLoading]="loading()"
      [disabled]="disabled()"
      [attr.type]="htmlType()"
      (click)="clicked.emit($event)"
    >
      <ng-content />
    </button>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiButtonComponent {
  readonly type = input<UiButtonType>('primary');
  readonly size = input<UiButtonSize>('default');
  readonly shape = input<UiButtonShape>(undefined);
  readonly loading = input<boolean>(false);
  readonly disabled = input<boolean>(false);
  readonly htmlType = input<UiButtonHtmlType>('button');

  readonly clicked = output<MouseEvent>();
}
