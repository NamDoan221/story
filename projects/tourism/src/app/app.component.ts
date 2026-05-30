import {
  ChangeDetectionStrategy,
  Component,
  HostListener,
  signal,
} from '@angular/core';
import { RouterOutlet } from '@angular/router';
import { HeaderComponent } from './layout/header/header.component';
import { FooterComponent } from './layout/footer/footer.component';
import { IconComponent } from './shared/icon/icon.component';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [RouterOutlet, HeaderComponent, FooterComponent, IconComponent],
  template: `
    <div
      class="scroll-progress"
      [style.transform]="'scaleX(' + scrollProgress() + ')'"
      aria-hidden="true"
    ></div>

    <app-header />
    <main>
      <router-outlet />
    </main>
    <app-footer />

    <button
      type="button"
      class="back-to-top"
      [class.visible]="showBackToTop()"
      (click)="scrollToTop()"
      aria-label="Lên đầu trang"
    >
      <app-icon name="arrow-up" size="20" />
    </button>
  `,
  styles: [`
    main { min-height: 100vh; }

    .scroll-progress {
      position: fixed;
      top: 0;
      left: 0;
      right: 0;
      height: 3px;
      background: linear-gradient(90deg, var(--color-accent), #e9b93a);
      transform-origin: 0 50%;
      transform: scaleX(0);
      z-index: var(--z-toast);
      pointer-events: none;
      transition: transform 80ms linear;
      will-change: transform;
    }

    .back-to-top {
      position: fixed;
      right: 24px;
      bottom: 24px;
      width: 44px;
      height: 44px;
      border-radius: 50%;
      background: var(--color-accent);
      color: var(--color-ink);
      border: none;
      cursor: pointer;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 8px 24px rgba(13, 43, 26, 0.25);
      opacity: 0;
      pointer-events: none;
      transform: translateY(12px) scale(0.92);
      transition: opacity var(--duration) var(--ease-out),
                  transform var(--duration) var(--ease-out),
                  background var(--duration);
      z-index: var(--z-fixed);
    }

    .back-to-top.visible {
      opacity: 1;
      pointer-events: auto;
      transform: translateY(0) scale(1);
    }

    .back-to-top:hover {
      background: var(--color-accent-600);
      transform: translateY(-2px) scale(1.04);
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly scrollProgress = signal(0);
  readonly showBackToTop = signal(false);

  @HostListener('window:scroll')
  onScroll(): void {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    const ratio = max > 0 ? window.scrollY / max : 0;
    this.scrollProgress.set(Math.min(Math.max(ratio, 0), 1));
    this.showBackToTop.set(window.scrollY > 600);
  }

  scrollToTop(): void {
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({ top: 0, behavior: reduced ? 'auto' : 'smooth' });
  }
}
