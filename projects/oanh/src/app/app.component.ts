import {
  ChangeDetectionStrategy, Component, DestroyRef, computed, effect, inject, signal,
} from '@angular/core';
import { WelcomeComponent } from './sections/welcome/welcome.component';
import { HeroComponent } from './sections/hero/hero.component';
import { NumbersComponent } from './sections/numbers/numbers.component';
import { ErasComponent } from './sections/eras/eras.component';
import { AlbumComponent } from './sections/album/album.component';
import { ConstellationComponent } from './sections/constellation/constellation.component';
import { PhotoSphereComponent } from './sections/photo-sphere/photo-sphere.component';
import { PlacesComponent } from './sections/places/places.component';
import { ReflectionsComponent } from './sections/reflections/reflections.component';
import { FooterSignatureComponent } from './sections/footer-signature/footer-signature.component';
import { MusicToggleComponent } from './shared/music-toggle/music-toggle.component';
import { BookmarkRibbonComponent } from './shared/bookmark-ribbon/bookmark-ribbon.component';
import { PetalFallComponent } from './shared/petal-fall/petal-fall.component';
import { OANH } from './oanh.config';

@Component({
  selector: 'app-root',
  standalone: true,
  imports: [
    WelcomeComponent,
    HeroComponent,
    NumbersComponent,
    ErasComponent,
    AlbumComponent,
    ConstellationComponent,
    PhotoSphereComponent,
    PlacesComponent,
    ReflectionsComponent,
    FooterSignatureComponent,
    MusicToggleComponent,
    BookmarkRibbonComponent,
    PetalFallComponent,
  ],
  template: `
    @if (!opened()) {
      <app-welcome
        [name]="oanh.name"
        [birthYear]="oanh.birthYear"
        [hometown]="hometownLabel()"
        (opened)="opened.set(true)"
      />
    }

    <app-petal-fall />
    <app-bookmark-ribbon />

    @if (autoScrolling()) {
      <button
        type="button"
        class="autoscroll-toast"
        (click)="stopForThisCycle()"
        aria-label="Dừng tự đọc"
      >
        <span class="toast-dot" aria-hidden="true"></span>
        <span class="toast-text">
          <span class="toast-title italic-display">Đang tự đọc</span>
          <span class="toast-hint">bấm để dừng</span>
        </span>
      </button>
    }

    <main>
      <app-hero              id="sec-hero"          [config]="oanh" />
      <app-numbers           id="sec-numbers"       [stats]="oanh.stats" />
      <app-eras              id="sec-eras"          [eras]="oanh.eras" />
      <app-album             id="sec-album"         [photos]="oanh.photos" />
      <app-constellation     id="sec-constellation" />
      <app-photo-sphere      id="sec-sphere"        [photos]="oanh.allPhotos" />
      <app-places            id="sec-places"        [places]="oanh.places" />
      <app-reflections       id="sec-reflections"   [block]="oanh.reflections" />
      <app-footer-signature  id="sec-signature"     [name]="oanh.name" [block]="oanh.signature" />
    </main>

    <app-oanh-music-toggle />
  `,
  styles: [`
    main { display: block; }

    /* Auto-scroll status pill, top-center, only visible while scroll is active */
    .autoscroll-toast {
      position: fixed;
      top: 18px;
      left: 50%;
      transform: translateX(-50%);
      z-index: var(--z-fixed);
      display: inline-flex;
      align-items: center;
      gap: 10px;
      padding: 8px 16px 8px 12px;
      background: linear-gradient(180deg, var(--burgundy) 0%, #4a1d28 100%);
      color: var(--cream);
      border: 1px solid rgba(217, 168, 76, 0.4);
      border-radius: 999px;
      box-shadow: 0 8px 24px rgba(74, 29, 40, 0.32);
      cursor: pointer;
      font-family: inherit;
      animation: toast-in 380ms var(--ease-out) both;
    }
    @keyframes toast-in {
      from { opacity: 0; transform: translate(-50%, -8px); }
      to   { opacity: 1; transform: translate(-50%, 0); }
    }
    .autoscroll-toast:hover { background: linear-gradient(180deg, #4a1d28 0%, #2e1218 100%); }
    .toast-dot {
      width: 8px;
      height: 8px;
      border-radius: 50%;
      background: var(--gold);
      box-shadow: 0 0 8px rgba(217, 168, 76, 0.85);
      animation: toast-pulse 1.4s ease-in-out infinite;
    }
    @keyframes toast-pulse {
      0%, 100% { opacity: 1;    transform: scale(1); }
      50%      { opacity: 0.55; transform: scale(0.78); }
    }
    .toast-text {
      display: flex;
      flex-direction: column;
      align-items: flex-start;
      gap: 1px;
      line-height: 1.1;
    }
    .toast-title {
      font-size: 0.92rem;
      color: var(--gold);
      letter-spacing: 0.02em;
    }
    .toast-hint {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.58rem;
      letter-spacing: 0.18em;
      text-transform: uppercase;
      color: rgba(251, 246, 240, 0.7);
    }

    @media (max-width: 560px) {
      .autoscroll-toast { padding: 6px 12px 6px 10px; }
      .toast-title { font-size: 0.82rem; }
    }
    @media (prefers-reduced-motion: reduce) {
      .autoscroll-toast { animation: none; }
      .toast-dot { animation: none; }
    }
  `],
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AppComponent {
  readonly oanh = OANH;
  readonly opened = signal(false);

  /** "Trung Sơn, Tuyên Quang" — used by welcome overlay's place line. */
  readonly hometownLabel = computed(
    () => `${this.oanh.hometown.commune}, ${this.oanh.hometown.province}`
  );

  /**
   * Cinematic auto-scroll: after the welcome closes, if the reader stays
   * idle for IDLE_MS the page glides slowly toward the bottom. Each real
   * user interaction cancels the current drift and **re-arms** the idle
   * timer — so the effect re-engages every time the user pauses.
   *
   * Critical anti-jitter rules (learned from wedding implementation):
   *   1. Listeners attach WITHOUT `{ once: true }` — a single spurious wheel
   *      event (often emitted by `scrollTo` interacting with the global
   *      `scroll-behavior: smooth`) would otherwise auto-remove the listener
   *      and break the system forever.
   *   2. `scrollTo(..., behavior: 'instant')` bypasses the global smooth
   *      scroll. Without this, every rAF call starts a new browser smooth-
   *      scroll animation that fights ours — visible jitter + early stalls.
   *   3. Drift detection (expected vs actual Y) catches user-initiated scrolls
   *      that bypass the event listeners (e.g. scrollbar drag).
   */
  private static readonly IDLE_MS = 6_000;
  /** Full-page traversal duration; actual run scales to remaining distance. */
  private static readonly SCROLL_MS = 90_000;
  /** Tolerance in px between expected and actual scrollY before treating the
   *  divergence as a real user-initiated scroll. */
  private static readonly DRIFT_TOLERANCE_PX = 16;

  private idleTimer?: ReturnType<typeof setTimeout>;
  private rafId?: number;
  private destroyed = false;
  private expectedY = 0;
  /** When true, click on the pill stopped this cycle — won't re-engage until
   *  the user actually scrolls/interacts (so the pill click feels final). */
  private suspended = false;
  readonly autoScrolling = signal(false);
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
    // does NOT fire these. NO `{ once: true }` — see class doc rule #1.
    window.addEventListener('wheel',      onInteract, opts);
    window.addEventListener('touchstart', onInteract, opts);
    window.addEventListener('touchmove',  onInteract, opts);
    window.addEventListener('keydown',    onInteract, opts);
    window.addEventListener('mousedown',  onInteract, opts);
    // mousemove + pointermove: stop the moment the user moves the cursor
    // (e.g. hovering a photo) — without this, the page kept scrolling while
    // they were trying to explore the constellation / sphere.
    window.addEventListener('mousemove',   onInteract, opts);
    window.addEventListener('pointermove', onInteract, opts);
  }

  private onUserInteraction(): void {
    if (this.destroyed) return;
    this.stopScroll();
    // Real interaction lifts the suspension imposed by the toast click.
    this.suspended = false;
    this.armIdleTimer();
  }

  private armIdleTimer(): void {
    if (this.destroyed || this.suspended) return;
    clearTimeout(this.idleTimer);
    this.idleTimer = setTimeout(() => this.startAutoScroll(), AppComponent.IDLE_MS);
  }

  private startAutoScroll(): void {
    if (this.destroyed || this.suspended) return;
    const startY = window.scrollY;
    const maxY = this.getMaxScroll();
    const distance = maxY - startY;
    if (distance <= 4) return;                    // already at bottom

    // Scale duration to remaining distance so re-engages from mid-page don't
    // suddenly accelerate.
    const duration = AppComponent.SCROLL_MS * (distance / Math.max(maxY, 1));
    const startTime = performance.now();
    this.expectedY = startY;
    this.autoScrolling.set(true);

    const step = (now: number) => {
      if (this.destroyed) return;
      // Drift detection — actual position diverged from where we left it →
      // user must have scrolled manually (e.g. scrollbar drag).
      if (Math.abs(window.scrollY - this.expectedY) > AppComponent.DRIFT_TOLERANCE_PX) {
        this.onUserInteraction();
        return;
      }
      const t = Math.min(1, (now - startTime) / duration);
      // easeInOutSine — gentle ramp in / out so it doesn't feel mechanical
      const eased = 0.5 - Math.cos(Math.PI * t) / 2;
      const targetY = startY + distance * eased;
      // behavior:'instant' bypasses the global `scroll-behavior: smooth` —
      // see class doc rule #2.
      window.scrollTo({ top: targetY, left: 0, behavior: 'instant' as ScrollBehavior });
      this.expectedY = targetY;
      if (t < 1) {
        this.rafId = requestAnimationFrame(step);
      } else {
        this.rafId = undefined;
        this.autoScrolling.set(false);
      }
    };
    this.rafId = requestAnimationFrame(step);
  }

  private stopScroll(): void {
    if (this.rafId !== undefined) {
      cancelAnimationFrame(this.rafId);
      this.rafId = undefined;
    }
    this.autoScrolling.set(false);
  }

  /** Called when the user clicks the "Đang tự đọc" pill. Stops the current
   *  drift AND suspends auto-engage until the user next interacts — so the
   *  pill click feels like a deliberate "off" rather than a brief pause. */
  stopForThisCycle(): void {
    this.suspended = true;
    clearTimeout(this.idleTimer);
    this.stopScroll();
  }

  private getMaxScroll(): number {
    return Math.max(
      document.documentElement.scrollHeight,
      document.body.scrollHeight,
    ) - window.innerHeight;
  }
}
