import { environment } from './environments/environment';
import { enableProdMode, provideBrowserGlobalErrorListeners } from '@angular/core';
import { bootstrapApplication } from '@angular/platform-browser';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { AppComponent } from './app/app.component';
import { provideRouter } from '@angular/router';
import { APP_ROUTES } from './app/app.routes';
import { vi_VN, provideNzI18n } from 'ng-zorro-antd/i18n';
import { provideNzIcons } from 'ng-zorro-antd/icon';
import {
  SearchOutline,
  RedoOutline,
  PlusOutline,
  EditOutline,
  DeleteOutline,
  CheckOutline,
  CloseOutline,
  InfoCircleOutline,
  WarningOutline,
} from '@ant-design/icons-angular/icons';

if (environment.production) {
  enableProdMode();
}

bootstrapApplication(AppComponent, {
  providers: [
    provideRouter(APP_ROUTES),
    provideBrowserGlobalErrorListeners(),
    provideAnimationsAsync(),
    provideNzI18n(vi_VN),
    provideNzIcons([
      SearchOutline,
      RedoOutline,
      PlusOutline,
      EditOutline,
      DeleteOutline,
      CheckOutline,
      CloseOutline,
      InfoCircleOutline,
      WarningOutline,
    ]),
  ],
});
  