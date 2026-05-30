import { bootstrapApplication } from '@angular/platform-browser';
import { provideRouter, withViewTransitions } from '@angular/router';
import { provideAnimationsAsync } from '@angular/platform-browser/animations/async';
import { AppComponent } from './app/app.component';
import { APP_ROUTES } from './app/app.routes';
import { provideTourismI18n } from './app/i18n.providers';

bootstrapApplication(AppComponent, {
  providers: [
    ...provideTourismI18n(),
    provideRouter(
      APP_ROUTES,
      withViewTransitions({
        // Skip transition on first load (no jarring fade at SSR/initial render)
        skipInitialTransition: true,
      }),
    ),
    provideAnimationsAsync(),
  ],
}).catch(err => console.error(err));
