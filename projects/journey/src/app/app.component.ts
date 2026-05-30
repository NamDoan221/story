import {
  ChangeDetectionStrategy, Component, DestroyRef, effect, inject, signal,
} from '@angular/core';
import { WelcomeComponent } from './sections/welcome/welcome.component';
import { HeroComponent } from './sections/hero/hero.component';
import { NumbersComponent } from './sections/numbers/numbers.component';
import { ErasComponent } from './sections/eras/eras.component';
import { AlbumComponent } from './sections/album/album.component';
import { PlacesComponent } from './sections/places/places.component';
import { ReflectionsComponent } from './sections/reflections/reflections.component';
import { FooterColophonComponent } from './sections/footer-colophon/footer-colophon.component';
import { MusicToggleComponent } from './shared/music-toggle/music-toggle.component';
import { BookmarkRibbonComponent } from './shared/bookmark-ribbon/bookmark-ribbon.component';
import { JOURNEY } from './journey.config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    WelcomeComponent,
    HeroComponent,
    NumbersComponent,
    ErasComponent,
    AlbumComponent,
    PlacesComponent,
    ReflectionsComponent,
    FooterColophonComponent,
    MusicToggleComponent,
    BookmarkRibbonComponent,
  ],
  template: `
    @if (!opened()) {
      <app-welcome
        [name]="journey.name"
        [birthYear]="journey.birthYear"
        (opened)="opened.set(true)"
      />
    }

    <app-bookmark-ribbon />

    <main>
      <!-- Section IDs let the bookmark ribbon track current chapter via IntersectionObserver -->
      <app-hero            id="sec-hero"        [config]="journey" />
      <app-numbers         id="sec-numbers"     [stats]="journey.stats" />
      <app-eras            id="sec-eras"        [eras]="journey.eras" />
      <app-album           id="sec-album"       [photos]="journey.photos" />
      <app-places          id="sec-places"      [places]="journey.places" />
      <app-reflections     id="sec-reflections" [block]="journey.reflections" />
      <app-footer-colophon id="sec-colophon"    [name]="journey.name" [block]="journey.colophon" />
    </main>

    <app-journey-music-toggle />
  `,
  styles: [`
    main { display: block; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly journey = JOURNEY;
  readonly opened = signal(false);

  /**
   * Cinematic auto-scroll: once the atlas is opened, if the reader stays
   * idle for IDLE_MS, the page glides from current position to the bottom
   * over SCROLL_MS — like flipping pages of a book one is browsing at rest.
   *
   * Any wheel / touch / key / mouse interaction cancels it permanently —
   * the moment the reader engages, the atlas stops turning by itself.
   *
   * Tuned slower than wedding (90s vs 75s) because the atlas has more
   * reading content per page and a more contemplative pace suits it.
   */
  private static readonly IDLE_MS = 6_000;
  private static readonly SCROLL_MS = 90_000;
  private idleTimer?: ReturnType<typeof setTimeout>;
  private rafId?: number;
  private cancelled = false;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    // Respect the reader's preference — no auto-motion if they've asked for less.
    const reduced = typeof window !== 'undefined'
      && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    effect(() => {
      if (!this.opened()) return;
      this.armIdleTimer();
      this.attachCancelListeners();
    });

    this.destroyRef.onDestroy(() => this.teardown());
  }

  private armIdleTimer(): void {
    clearTimeout(this.idleTimer);
    if (this.cancelled) return;
    this.idleTimer = setTimeout(() => this.startAutoScroll(), AppComponent.IDLE_MS);
  }

  private startAutoScroll(): void {
    if (this.cancelled) return;
    const startY = window.scrollY;
    const maxY = Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    ) - window.innerHeight;
    if (maxY <= startY + 4) return;   // already at the bottom — nothing to do

    const distance = maxY - startY;
    const startTime = performance.now();

    const step = (now: number) => {
      if (this.cancelled) return;
      const t = Math.min(1, (now - startTime) / AppComponent.SCROLL_MS);
      // easeInOutSine — gentle ramp in / out so it never feels mechanical
      const eased = 0.5 - Math.cos(Math.PI * t) / 2;
      window.scrollTo(0, startY + distance * eased);
      if (t < 1) this.rafId = requestAnimationFrame(step);
    };
    this.rafId = requestAnimationFrame(step);
  }

  private attachCancelListeners(): void {
    const cancel = () => this.cancel();
    // `once: true` removes the listener after first fire — cancelling is
    // permanent for this session. We listen to 'wheel' (not 'scroll') so the
    // auto-scroll's own scrollTo doesn't trigger cancel.
    const opts: AddEventListenerOptions = { passive: true, once: true };
    window.addEventListener('wheel',      cancel, opts);
    window.addEventListener('touchstart', cancel, opts);
    window.addEventListener('keydown',    cancel, opts);
    window.addEventListener('mousedown',  cancel, opts);
  }

  private cancel(): void {
    this.cancelled = true;
    clearTimeout(this.idleTimer);
    if (this.rafId !== undefined) cancelAnimationFrame(this.rafId);
  }

  private teardown(): void {
    this.cancel();
  }
}
