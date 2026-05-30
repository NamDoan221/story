import {
  AfterViewInit,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

/**
 * Subtle 3D mouse tilt — for hover-rich cards. Skips on touch + reduced-motion.
 *
 * Usage: <a class="dest-card" appTilt [tiltMax]="6">…</a>
 */
@Directive({
  selector: '[appTilt]',
  standalone: true,
})
export class TiltDirective implements AfterViewInit {
  /** Max rotation in degrees (each axis). */
  readonly tiltMax = input<number>(6);

  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    // Skip on touch-primary devices
    if (window.matchMedia('(pointer: coarse)').matches) return;

    const el = this.host.nativeElement;
    el.style.transformStyle = 'preserve-3d';
    el.style.transition = 'transform 200ms cubic-bezier(0.16, 1, 0.3, 1)';
    el.style.willChange = 'transform';

    let rafId = 0;
    let pendingX = 0;
    let pendingY = 0;

    const onMove = (e: MouseEvent) => {
      const rect = el.getBoundingClientRect();
      const x = (e.clientX - rect.left) / rect.width;  // 0..1
      const y = (e.clientY - rect.top) / rect.height;  // 0..1
      pendingY = (x - 0.5) * this.tiltMax() * 2;       // rotateY: positive when mouse right
      pendingX = (0.5 - y) * this.tiltMax() * 2;       // rotateX: positive when mouse top
      if (!rafId) {
        rafId = requestAnimationFrame(() => {
          rafId = 0;
          el.style.transform = `perspective(900px) rotateX(${pendingX}deg) rotateY(${pendingY}deg) translateY(-4px)`;
        });
      }
    };

    const onLeave = () => {
      if (rafId) cancelAnimationFrame(rafId);
      rafId = 0;
      el.style.transform = '';
    };

    el.addEventListener('mousemove', onMove);
    el.addEventListener('mouseleave', onLeave);

    this.destroyRef.onDestroy(() => {
      el.removeEventListener('mousemove', onMove);
      el.removeEventListener('mouseleave', onLeave);
      if (rafId) cancelAnimationFrame(rafId);
      el.style.willChange = '';
    });
  }
}
