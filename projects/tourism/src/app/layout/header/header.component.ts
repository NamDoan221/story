import {
  ChangeDetectionStrategy,
  Component,
  computed,
  inject,
  signal,
  HostListener,
  OnInit,
} from '@angular/core';
import { Router, NavigationEnd, RouterLink, RouterLinkActive } from '@angular/router';
import { filter } from 'rxjs/operators';
import { TranslatePipe } from '@ngx-translate/core';
import { LocaleService } from '../../core/services/locale.service';
import { IconComponent } from '../../shared/icon/icon.component';

/**
 * Routes that DON'T have a dark hero image / dark page-header above the fold.
 * On these routes the transparent white-text header is invisible at scrollY=0,
 * so we force the solid "scrolled" appearance from page load.
 */
const LIGHT_BG_ROUTES = [
  /^\/interactive\/planner/,
  /^\/interactive\/widgets/,
];

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [RouterLink, RouterLinkActive, TranslatePipe, IconComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class HeaderComponent implements OnInit {
  readonly locale = inject(LocaleService);
  private readonly router = inject(Router);

  private readonly scrolledByPosition = signal(false);
  private readonly forceScrolledByRoute = signal(false);
  readonly scrolled = computed(() => this.scrolledByPosition() || this.forceScrolledByRoute());
  readonly menuOpen = signal(false);

  ngOnInit(): void {
    // Sync route → light-bg detection
    this.updateForRoute(this.router.url);
    this.router.events
      .pipe(filter((e): e is NavigationEnd => e instanceof NavigationEnd))
      .subscribe(e => this.updateForRoute(e.urlAfterRedirects || e.url));
  }

  private updateForRoute(url: string): void {
    const lightBg = LIGHT_BG_ROUTES.some(rx => rx.test(url));
    this.forceScrolledByRoute.set(lightBg);
  }

  @HostListener('window:scroll')
  onScroll(): void {
    this.scrolledByPosition.set(window.scrollY > 60);
  }

  toggleMenu(): void {
    this.menuOpen.update(v => !v);
  }

  closeMenu(): void {
    this.menuOpen.set(false);
  }
}
