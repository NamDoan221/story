import {
  AfterViewInit,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

/**
 * Lightweight scroll parallax — translates element's `background-position-y`
 * proportionally to its viewport progress.
 *
 * Skips when `prefers-reduced-motion` is on. Uses one shared scroll listener
 * via IntersectionObserver to avoid global rAF storms.
 *
 * Usage: <div appParallax [parallaxSpeed]="0.3"></div>
 */
@Directive({
  selector: '[appParallax]',
  standalone: true,
})
export class ParallaxDirective implements AfterViewInit {
  /** 0 = no movement, 1 = moves with viewport. Recommended 0.15–0.45. */
  readonly parallaxSpeed = input<number>(0.3);

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  private inView = false;
  private rafId = 0;

  ngAfterViewInit(): void {
    if (typeof IntersectionObserver === 'undefined') return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const el = this.host.nativeElement;
    el.style.backgroundSize = 'cover';
    el.style.backgroundPosition = 'center';
    el.style.willChange = 'background-position';

    const io = new IntersectionObserver((entries) => {
      this.inView = entries[0]?.isIntersecting ?? false;
      if (this.inView) this.schedule();
    }, { threshold: [0, 0.25, 0.5, 0.75, 1] });
    io.observe(el);

    const onScroll = () => this.schedule();
    window.addEventListener('scroll', onScroll, { passive: true });

    this.destroyRef.onDestroy(() => {
      io.disconnect();
      window.removeEventListener('scroll', onScroll);
      if (this.rafId) cancelAnimationFrame(this.rafId);
      el.style.willChange = '';
    });

    this.schedule();
  }

  private schedule(): void {
    if (this.rafId) return;
    this.rafId = requestAnimationFrame(() => {
      this.rafId = 0;
      if (!this.inView) return;
      this.applyOffset();
    });
  }

  private applyOffset(): void {
    const el = this.host.nativeElement;
    const rect = el.getBoundingClientRect();
    const vh = window.innerHeight || document.documentElement.clientHeight;
    // Progress: -1 (just below viewport) → 0 (center) → 1 (just above viewport)
    const center = rect.top + rect.height / 2;
    const progress = (center - vh / 2) / (vh / 2 + rect.height / 2);
    const offsetPercent = 50 + progress * this.parallaxSpeed() * 100;
    el.style.backgroundPosition = `center ${offsetPercent}%`;
  }
}
