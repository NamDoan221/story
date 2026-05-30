import {
  ChangeDetectionStrategy, Component, DestroyRef, effect, inject, signal,
} from '@angular/core';
import { WelcomeComponent } from './sections/welcome/welcome.component';
import { HeroComponent } from './sections/hero/hero.component';
import { CountdownComponent } from './sections/countdown/countdown.component';
import { StoryComponent } from './sections/story/story.component';
import { TheDayComponent } from './sections/the-day/the-day.component';
import { GalleryComponent } from './sections/gallery/gallery.component';
import { ConstellationComponent } from './sections/constellation/constellation.component';
import { PhotoSphereComponent } from './sections/photo-sphere/photo-sphere.component';
import { RsvpComponent } from './sections/rsvp/rsvp.component';
import { GiftComponent } from './sections/gift/gift.component';
import { FooterSignatureComponent } from './sections/footer-signature/footer-signature.component';
import { MusicToggleComponent } from './shared/music-toggle/music-toggle.component';
import { PetalFallComponent } from './shared/petal-fall/petal-fall.component';
import { WEDDING } from './wedding.config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    WelcomeComponent,
    HeroComponent,
    CountdownComponent,
    StoryComponent,
    TheDayComponent,
    GalleryComponent,
    ConstellationComponent,
    PhotoSphereComponent,
    RsvpComponent,
    GiftComponent,
    FooterSignatureComponent,
    MusicToggleComponent,
    PetalFallComponent,
  ],
  template: `
    @if (!opened()) {
      <app-welcome
        [bride]="wedding.bride.name"
        [groom]="wedding.groom.name"
        (opened)="opened.set(true)"
      />
    }

    <app-petal-fall />
    <main>
      <app-hero [config]="wedding" />
      <app-countdown [date]="wedding.date" />
      <app-story [steps]="wedding.story" />
      <app-the-day [events]="wedding.events" />
      <app-constellation />
      <app-photo-sphere />
      <app-gallery />
      <app-rsvp />
      <app-gift [accounts]="wedding.gift" />
      <app-footer-signature [bride]="wedding.bride" [groom]="wedding.groom" />
    </main>
    <app-music-toggle />
  `,
  styles: [`
    main { display: block; }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly wedding = WEDDING;
  readonly opened = signal(false);

  /** Cinematic auto-scroll: after welcome closes, if the user stays idle for
   *  IDLE_MS the page slowly drifts toward the bottom. Each user interaction
   *  cancels the current drift and restarts the idle countdown — so the
   *  effect repeatedly re-engages whenever the user pauses. */
  private static readonly IDLE_MS = 5_000;
  /** Full-page traversal duration; actual run scales to remaining distance. */
  private static readonly SCROLL_MS = 75_000;
  /** Tolerance in px between expected and actual scrollY before we treat the
   *  divergence as user-initiated and cancel. */
  private static readonly DRIFT_TOLERANCE_PX = 12;

  private idleTimer?: ReturnType<typeof setTimeout>;
  private rafId?: number;
  private destroyed = false;
  private expectedY = 0;
  private readonly destroyRef = inject(DestroyRef);

  constructor() {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    effect(() => {
      if (!this.opened()) return;
      this.attachListeners();
      this.armIdleTimer();
    });

    this.destroyRef.onDestroy(() => {
      this.destroyed = true;
      this.stopScroll();
      clearTimeout(this.idleTimer);
    });
  }

  private attachListeners(): void {
    const onInteract = () => this.onUserInteraction();
    const opts: AddEventListenerOptions = { passive: true };
    // wheel/touch/key/mouse are real user signals — programmatic scrollTo
    // does NOT fire them, so they're safe to use as the cancel trigger.
    window.addEventListener('wheel', onInteract, opts);
    window.addEventListener('touchstart', onInteract, opts);
    window.addEventListener('keydown', onInteract, opts);
    window.addEventListener('mousedown', onInteract, opts);
  }

  private onUserInteraction(): void {
    if (this.destroyed) return;
    this.stopScroll();
    this.armIdleTimer();
  }

  private armIdleTimer(): void {
    if (this.destroyed) return;
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.startAutoScroll(), AppComponent.IDLE_MS);
  }

  private startAutoScroll(): void {
    if (this.destroyed) return;
    const startY = window.scrollY;
    const maxY = this.getMaxScroll();
    const distance = maxY - startY;
    if (distance <= 4) return;                    // already at bottom

    // Scale duration to remaining distance so re-engages from mid-page don't
    // suddenly accelerate.
    const duration = AppComponent.SCROLL_MS * (distance / Math.max(maxY, 1));
    const startTime = performance.now();
    this.expectedY = startY;

    const step = (now: number) => {
      if (this.destroyed) return;
      // Detect user scroll: actual position diverged from where we left it.
      if (Math.abs(window.scrollY - this.expectedY) > AppComponent.DRIFT_TOLERANCE_PX) {
        this.onUserInteraction();
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      // easeInOutSine — gentle ramp in / out so it doesn't feel mechanical
      const eased = 0.5 - Math.cos(Math.PI * t) / 2;
      const targetY = startY + distance * eased;
      // behavior:'instant' bypasses the global `scroll-behavior: smooth` —
      // without this, every rAF call kicks off a new browser smooth-scroll and
      // the animations fight each other (visible jitter, early stalls).
      window.scrollTo({ top: targetY, left: 0, behavior: 'instant' as ScrollBehavior });
      this.expectedY = targetY;
      if (t < 1) this.rafId = requestAnimationFrame(step);
      else      this.rafId = undefined;
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopScroll(): void {
    if (this.rafId !== undefined) {
      cancelAnimationFrame(this.rafId);
      this.rafId = undefined;
    }
  }

  private getMaxScroll(): number {
    return Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    ) - window.innerHeight;
  }
}
