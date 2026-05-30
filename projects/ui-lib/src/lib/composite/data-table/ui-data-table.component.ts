import {
  ChangeDetectionStrategy,
  Component,
  input,
  output,
  computed,
} from '@angular/core';
import { NzTableModule, NzTableSortOrder, NzTableFilterList } from 'ng-zorro-antd/table';
import { NzPaginationModule } from 'ng-zorro-antd/pagination';
import { NzEmptyModule } from 'ng-zorro-antd/empty';
import { NzSpinModule } from 'ng-zorro-antd/spin';

export interface UiTableColumn<T = Record<string, unknown>> {
  key: string;
  title: string;
  width?: string;
  sortable?: boolean;
  sortOrder?: NzTableSortOrder;
  filters?: NzTableFilterList;
  filterMultiple?: boolean;
  align?: 'left' | 'center' | 'right';
  cellRender?: (row: T) => string;
}

export interface UiPageChangeEvent {
  pageIndex: number;
  pageSize: number;
}

export interface UiSortChangeEvent {
  key: string;
  value: NzTableSortOrder;
}

@Component({
  selector: 'ui-data-table',
  standalone: true,
  imports: [NzTableModule, NzPaginationModule, NzEmptyModule, NzSpinModule],
  template: `
    <nz-spin [nzSpinning]="loading()">
      <nz-table
        [nzData]="data()"
        [nzTotal]="total()"
        [nzPageIndex]="pageIndex()"
        [nzPageSize]="pageSize()"
        [nzFrontPagination]="false"
        [nzShowPagination]="showPagination()"
        [nzBordered]="bordered()"
        [nzScroll]="scroll()"
        [nzShowSizeChanger]="showSizeChanger()"
        [nzPageSizeOptions]="pageSizeOptions()"
        (nzPageIndexChange)="onPageIndexChange($event)"
        (nzPageSizeChange)="onPageSizeChange($event)"
      >
        <thead>
          <tr>
            @for (col of columns(); track col.key) {
              <th
                [nzWidth]="col.width ?? null"
                [nzAlign]="col.align ?? 'left'"
                [nzSortOrder]="col.sortable ? (col.sortOrder ?? null) : null"
                [nzSortFn]="col.sortable ? true : false"
                [nzFilters]="col.filters ?? []"
                [nzFilterMultiple]="col.filterMultiple ?? false"
                (nzSortOrderChange)="onSortChange(col.key, $event)"
              >
                {{ col.title }}
              </th>
            }
          </tr>
        </thead>
        <tbody>
          @for (row of data(); track trackBy()(row)) {
            <tr>
              @for (col of columns(); track col.key) {
                <td [nzAlign]="col.align ?? 'left'">
                  {{ col.cellRender ? col.cellRender(row) : getCellValue(row, col.key) }}
                </td>
              }
            </tr>
          }
          @if (data().length === 0 && !loading()) {
            <tr>
              <td [attr.colspan]="columns().length">
                <nz-empty [nzNotFoundContent]="emptyText()" />
              </td>
            </tr>
          }
        </tbody>
      </nz-table>
    </nz-spin>
  `,
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class UiDataTableComponent<T extends Record<string, unknown> = Record<string, unknown>> {
  readonly columns = input<UiTableColumn<T>[]>([]);
  readonly data = input<T[]>([]);
  readonly total = input<number>(0);
  readonly pageIndex = input<number>(1);
  readonly pageSize = input<number>(10);
  readonly loading = input<boolean>(false);
  readonly bordered = input<boolean>(false);
  readonly showPagination = input<boolean>(true);
  readonly showSizeChanger = input<boolean>(true);
  readonly pageSizeOptions = input<number[]>([10, 20, 50, 100]);
  readonly emptyText = input<string>('Không có dữ liệu');
  readonly scroll = input<{ x?: string; y?: string } | null>(null);
  readonly rowKey = input<string>('id');

  readonly pageChange = output<UiPageChangeEvent>();
  readonly sortChange = output<UiSortChangeEvent>();

  readonly trackBy = computed(() => {
    const key = this.rowKey();
    return (row: T): unknown => row[key];
  });

  getCellValue(row: T, key: string): unknown {
    return row[key];
  }

  onPageIndexChange(index: number): void {
    this.pageChange.emit({ pageIndex: index, pageSize: this.pageSize() });
  }

  onPageSizeChange(size: number): void {
    this.pageChange.emit({ pageIndex: 1, pageSize: size });
  }

  onSortChange(key: string, value: NzTableSortOrder): void {
    this.sortChange.emit({ key, value });
  }
}
