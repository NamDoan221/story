import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  signal,
  OnInit,
} from '@angular/core';
import { FormsModule } from '@angular/forms';
import { NzFormModule } from 'ng-zorro-antd/form';
import { NzGridModule } from 'ng-zorro-antd/grid';
import { NzButtonModule } from 'ng-zorro-antd/button';
import { NzInputModule } from 'ng-zorro-antd/input';
import { NzSelectModule } from 'ng-zorro-antd/select';
import { NzDatePickerModule } from 'ng-zorro-antd/date-picker';
import { NzIconModule } from 'ng-zorro-antd/icon';

export type UiSearchFieldType = 'text' | 'select' | 'date' | 'daterange';

export interface UiSearchFieldOption {
  label: string;
  value: unknown;
}

export interface UiSearchField {
  key: string;
  label: string;
  type: UiSearchFieldType;
  placeholder?: string;
  options?: UiSearchFieldOption[];
  span?: number;
}

@Component({
  selector: 'ui-search-form',
  standalone: true,
  imports: [
    FormsModule,
    NzFormModule,
    NzGridModule,
    NzButtonModule,
    NzInputModule,
    NzSelectModule,
    NzDatePickerModule,
    NzIconModule,
  ],
  template: `
    <form nz-form [nzLayout]="'inline'">
      <div nz-row [nzGutter]="[16, 8]" style="width:100%">
        @for (field of fields(); track field.key) {
          <div nz-col [nzSpan]="field.span ?? 6">
            <nz-form-item>
              <nz-form-label>{{ field.label }}</nz-form-label>
              <nz-form-control>
                @switch (field.type) {
                  @case ('text') {
                    <input
                      nz-input
                      [placeholder]="field.placeholder ?? ''"
                      [(ngModel)]="values()[field.key]"
                      (ngModelChange)="onFieldChange(field.key, $event)"
                    />
                  }
                  @case ('select') {
                    <nz-select
                      [nzPlaceHolder]="field.placeholder ?? 'Chọn...'"
                      [nzAllowClear]="true"
                      [(ngModel)]="values()[field.key]"
                      (ngModelChange)="onFieldChange(field.key, $event)"
                      style="width: 100%"
                    >
                      @for (opt of field.options ?? []; track opt.value) {
                        <nz-option [nzLabel]="opt.label" [nzValue]="opt.value" />
                      }
                    </nz-select>
                  }
                  @case ('date') {
                    <nz-date-picker
                      [nzPlaceHolder]="field.placeholder ?? 'Chọn ngày'"
                      [nzAllowClear]="true"
                      [(ngModel)]="values()[field.key]"
                      (ngModelChange)="onFieldChange(field.key, $event)"
                      style="width: 100%"
                    />
                  }
                  @case ('daterange') {
                    <nz-range-picker
                      [(ngModel)]="values()[field.key]"
                      (ngModelChange)="onFieldChange(field.key, $event)"
                      style="width: 100%"
                    />
                  }
                }
              </nz-form-control>
            </nz-form-item>
          </div>
        }
        <div nz-col [nzSpan]="actionSpan()">
          <nz-form-item>
            <nz-form-control>
              <button nz-button nzType="primary" (click)="onSearch()" style="margin-right: 8px">
                <span nz-icon nzType="search"></span>
                {{ searchText() }}
              </button>
              <button nz-button (click)="onReset()">
                <span nz-icon nzType="redo"></span>
                {{ resetText() }}
              </button>
            </nz-form-control>
          </nz-form-item>
        </div>
      </div>
    </form>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiSearchFormComponent implements OnInit {
  readonly fields = input<UiSearchField[]>([]);
  readonly searchText = input<string>('Tìm kiếm');
  readonly resetText = input<string>('Đặt lại');
  readonly actionSpan = input<number>(6);

  readonly search = output<Record<string, unknown>>();
  readonly reset = output<void>();

  readonly values = signal<Record<string, unknown>>({});

  ngOnInit(): void {
    this.initValues();
  }

  private initValues(): void {
    const initial: Record<string, unknown> = {};
    for (const f of this.fields()) {
      initial[f.key] = null;
    }
    this.values.set(initial);
  }

  onFieldChange(key: string, value: unknown): void {
    this.values.update((prev) => ({ ...prev, [key]: value }));
  }

  onSearch(): void {
    this.search.emit({ ...this.values() });
  }

  onReset(): void {
    this.initValues();
    this.reset.emit();
    this.search.emit({ ...this.values() });
  }
}
