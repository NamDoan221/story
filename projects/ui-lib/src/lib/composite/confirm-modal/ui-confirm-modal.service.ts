import { Injectable, inject } from '@angular/core';
import { NzModalService, ModalOptions } from 'ng-zorro-antd/modal';

export interface UiConfirmOptions {
  title?: string;
  content?: string;
  okText?: string;
  cancelText?: string;
  okDanger?: boolean;
  onOk?: () => void | Promise<void>;
  onCancel?: () => void;
}

@Injectable({ providedIn: 'root' })
export class UiConfirmModalService {
  private readonly modal = inject(NzModalService);

  confirm(options: UiConfirmOptions): void {
    const config: ModalOptions = {
      nzTitle: options.title ?? 'Xác nhận',
      nzContent: options.content ?? 'Bạn có chắc muốn thực hiện thao tác này?',
      nzOkText: options.okText ?? 'Xác nhận',
      nzCancelText: options.cancelText ?? 'Huỷ',
      nzOkDanger: options.okDanger ?? false,
      nzOnOk: options.onOk,
      nzOnCancel: options.onCancel,
    };
    this.modal.confirm(config);
  }

  delete(options: Omit<UiConfirmOptions, 'okDanger'>): void {
    this.confirm({
      title: options.title ?? 'Xác nhận xoá',
      content: options.content ?? 'Dữ liệu sau khi xoá sẽ không thể khôi phục. Bạn có chắc không?',
      okText: options.okText ?? 'Xoá',
      cancelText: options.cancelText ?? 'Huỷ',
      okDanger: true,
      onOk: options.onOk,
      onCancel: options.onCancel,
    });
  }

  info(options: Pick<UiConfirmOptions, 'title' | 'content'>): void {
    this.modal.info({
      nzTitle: options.title ?? 'Thông tin',
      nzContent: options.content ?? '',
    });
  }

  success(options: Pick<UiConfirmOptions, 'title' | 'content'>): void {
    this.modal.success({
      nzTitle: options.title ?? 'Thành công',
      nzContent: options.content ?? '',
    });
  }

  error(options: Pick<UiConfirmOptions, 'title' | 'content'>): void {
    this.modal.error({
      nzTitle: options.title ?? 'Lỗi',
      nzContent: options.content ?? '',
    });
  }
}
