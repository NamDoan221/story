import {
  ChangeDetectionStrategy,
  ChangeDetectorRef,
  Component,
  Type,
  ViewChild,
  ViewContainerRef,
  inject,
  signal,
} from '@angular/core';
import { RouterLink } from '@angular/router';
import { FormsModule } from '@angular/forms';
import { FormField, form, required } from '@angular/forms/signals';
import { loadRemoteModule } from '@angular-architects/native-federation';
import {
  UiButtonComponent,
  UiInputComponent,
  UiSelectComponent,
  UiCheckboxComponent,
  UiDatepickerComponent,
  UiDataTableComponent,
  UiSearchFormComponent,
  UiConfirmModalService,
  UiTableColumn,
  UiSearchField,
  UiSelectOption,
  UiPageChangeEvent,
} from '@demo/ui';

@Component({
  standalone: true,
  selector: 'app-home',
  imports: [
    RouterLink,
    FormsModule,
    FormField,
    UiButtonComponent,
    UiInputComponent,
    UiSelectComponent,
    UiCheckboxComponent,
    UiDatepickerComponent,
    UiDataTableComponent,
    UiSearchFormComponent,
  ],
  templateUrl: './home.component.html',
  styleUrl: './home.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HomeComponent {
  private readonly cdr = inject(ChangeDetectorRef);
  private readonly confirmModal = inject(UiConfirmModalService);

  @ViewChild('microHost', { read: ViewContainerRef }) microHost?: ViewContainerRef;

  readonly tier = signal<'free' | 'trial' | 'pro' | 'enterprise'>('free');

  readonly highlights = signal([
    { id: 1, label: 'Zoneless mặc định — build không đưa zone.js vào bundle shell/mfe1' },
    { id: 2, label: 'Signal Forms (experimental) + directive `[formField]`' },
  ]);

  readonly moreHighlights = signal([
    { id: 3, label: '@switch multi-case & spread trong literal array/object (compiler 21.1+)' },
    { id: 4, label: 'Vitest là runner mặc định khi `ng new`; MCP server `ng mcp` trong eco-system v21' },
  ]);

  readonly demoModel = signal({ note: '', contact: '' });

  readonly demoForm = form(this.demoModel, (path) => {
    required(path.note, { message: 'Vui lòng nhập ghi chú' });
  });

  // --- UI Lib Demo ---

  readonly demoInputValue = signal('');
  readonly demoCheckbox = signal(false);
  readonly demoDate = signal<Date | null>(null);
  readonly demoSelect = signal<string | null>(null);

  readonly selectOptions = signal<UiSelectOption<string>[]>([
    { label: 'Angular', value: 'angular' },
    { label: 'React', value: 'react' },
    { label: 'Vue', value: 'vue' },
  ]);

  readonly tableColumns = signal<UiTableColumn<Record<string, unknown>>[]>([
    { key: 'id', title: 'ID', width: '80px', sortable: true, align: 'center' },
    { key: 'name', title: 'Tên', sortable: true },
    { key: 'framework', title: 'Framework' },
    { key: 'status', title: 'Trạng thái', align: 'center' },
  ]);

  readonly tableData = signal<Record<string, unknown>[]>([
    { id: 1, name: 'Shell App', framework: 'Angular', status: 'Active' },
    { id: 2, name: 'MFE1 Remote', framework: 'Angular', status: 'Active' },
    { id: 3, name: 'Auth Library', framework: 'Angular', status: 'Active' },
    { id: 4, name: 'UI Library', framework: 'Angular + ng-zorro', status: 'Active' },
  ]);

  readonly tableTotal = signal(4);
  readonly tablePageIndex = signal(1);
  readonly tableLoading = signal(false);

  readonly searchFields = signal<UiSearchField[]>([
    { key: 'name', label: 'Tên', type: 'text', placeholder: 'Tìm theo tên', span: 6 },
    {
      key: 'framework',
      label: 'Framework',
      type: 'select',
      options: [
        { label: 'Angular', value: 'angular' },
        { label: 'React', value: 'react' },
      ],
      span: 6,
    },
    { key: 'createdAt', label: 'Ngày tạo', type: 'date', span: 6 },
  ]);

  // -------------------

  rotateTier(): void {
    const order = ['free', 'trial', 'pro', 'enterprise'] as const;
    const idx = order.indexOf(this.tier());
    this.tier.set(order[(idx + 1) % order.length]);
  }

  onDemoSubmit(event: Event): void {
    event.preventDefault();
    console.log('Signal Forms · model:', this.demoModel());
  }

  async injectMicroBadge(): Promise<void> {
    const host = this.microHost;
    if (!host) {
      return;
    }

    const remote = await loadRemoteModule<{ MicroFlightsBadgeComponent: Type<unknown> }>(
      'mfe1',
      './MicroFlightsBadge',
    );

    host.clear();
    host.createComponent(remote.MicroFlightsBadgeComponent);
    this.cdr.markForCheck();
  }

  onTablePageChange(event: UiPageChangeEvent): void {
    this.tablePageIndex.set(event.pageIndex);
    console.log('Page changed:', event);
  }

  onSearch(values: Record<string, unknown>): void {
    console.log('Search values:', values);
  }

  openConfirm(): void {
    this.confirmModal.confirm({
      title: 'Xác nhận thao tác',
      content: 'Bạn có chắc muốn thực hiện thao tác này không?',
      onOk: () => console.log('Đã xác nhận!'),
    });
  }

  openDeleteConfirm(): void {
    this.confirmModal.delete({
      content: 'Bạn có chắc muốn xoá bản ghi này không?',
      onOk: () => console.log('Đã xoá!'),
    });
  }
}
