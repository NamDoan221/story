import {
  AfterViewInit,
  DestroyRef,
  Directive,
  ElementRef,
  inject,
  input,
} from '@angular/core';

/**
 * Custom decorative cursor — a small ring/mark follows the mouse while it's
 * hovering the host element. Native cursor hidden inside the host area.
 *
 * Disabled on touch devices and when `prefers-reduced-motion` is on.
 *
 * Usage:
 *   <section class="hero" appCursorFollow>...</section>
 */
@Directive({
  selector: '[appCursorFollow]',
  standalone: true,
  host: {
    '[class.has-cursor-follow]': 'enabled',
  },
})
export class CursorFollowDirective implements AfterViewInit {
  /** Pixel size of the follower mark. */
  readonly size = input<number>(40);
  /** Visual variant. */
  readonly variant = input<'ring' | 'lotus' | 'stamp'>('ring');
  /** Label text rendered inside the cursor (e.g. "EXPLORE"). */
  readonly label = input<string>('');

  enabled = false;
  private readonly host = inject(ElementRef<HTMLElement>);
  private readonly destroyRef = inject(DestroyRef);

  ngAfterViewInit(): void {
    if (typeof window === 'undefined') return;
    if (window.matchMedia('(pointer: coarse)').matches) return;       // touch
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    const host = this.host.nativeElement;
    const follower = document.createElement('div');
    follower.className = `cursor-follower cursor-follower-${this.variant()}`;
    follower.style.cssText = `
      position: absolute;
      top: 0;
      left: 0;
      width: ${this.size()}px;
      height: ${this.size()}px;
      pointer-events: none;
      z-index: 100;
      transform: translate(-50%, -50%) scale(0);
      transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1), opacity 200ms ease-out;
      opacity: 0;
      will-change: transform;
      display: flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
    `;

    follower.innerHTML = this.markup(this.variant(), this.size(), this.label());

    if (getComputedStyle(host).position === 'static') host.style.position = 'relative';
    host.appendChild(follower);

    let raf = 0;
    let nextX = 0, nextY = 0;
    let baseScale = 1;

    const onMove = (e: MouseEvent) => {
      const rect = host.getBoundingClientRect();
      nextX = e.clientX - rect.left;
      nextY = e.clientY - rect.top;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          follower.style.transform = `translate(${nextX}px, ${nextY}px) translate(-50%, -50%) scale(${baseScale})`;
        });
      }
    };

    const onEnter = () => {
      baseScale = 1;
      follower.style.opacity = '1';
      follower.style.transform = follower.style.transform.replace(/scale\([^)]+\)/, 'scale(1)') ||
        `translate(${nextX}px, ${nextY}px) translate(-50%, -50%) scale(1)`;
      host.style.cursor = 'none';
    };

    const onLeave = () => {
      follower.style.opacity = '0';
      follower.style.transform = follower.style.transform.replace(/scale\([^)]+\)/, 'scale(0.6)');
      host.style.cursor = '';
    };

    // Inflate near interactive elements (anchors, buttons) inside host
    const onOver = (e: MouseEvent) => {
      const t = e.target as Element | null;
      const onLink = !!t?.closest('a, button, [role="button"]');
      baseScale = onLink ? 1.5 : 1;
      follower.classList.toggle('cursor-follower--link', onLink);
    };

    host.addEventListener('mousemove', onMove);
    host.addEventListener('mouseenter', onEnter);
    host.addEventListener('mouseleave', onLeave);
    host.addEventListener('mouseover', onOver);

    this.enabled = true;

    this.destroyRef.onDestroy(() => {
      host.removeEventListener('mousemove', onMove);
      host.removeEventListener('mouseenter', onEnter);
      host.removeEventListener('mouseleave', onLeave);
      host.removeEventListener('mouseover', onOver);
      if (raf) cancelAnimationFrame(raf);
      follower.remove();
      host.style.cursor = '';
    });
  }

  /** Inline SVG markup for each variant. Uses `currentColor` so theme controls hue. */
  private markup(v: 'ring' | 'lotus' | 'stamp', size: number, label: string): string {
    switch (v) {
      case 'lotus':
        return `
          <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"
               stroke="currentColor" stroke-width="1.2" stroke-linecap="round" stroke-linejoin="round">
            <circle cx="12" cy="12" r="11" stroke-dasharray="2 3" opacity="0.5"/>
            <path d="M12 18c0-3 1.5-5 3.5-6.5-2-0.7-3.5-2-3.5-4 0 2-1.5 3.3-3.5 4 2 1.5 3.5 3.5 3.5 6.5z"/>
            <path d="M12 18c-2.5-2-5-3-7-3 1 1.5 3.5 3 7 3z"/>
            <path d="M12 18c2.5-2 5-3 7-3-1 1.5-3.5 3-7 3z"/>
          </svg>`;
      case 'stamp':
        return `
          <div style="
            width: 100%; height: 100%;
            border: 1.5px solid currentColor;
            border-radius: 50%;
            display: flex; align-items: center; justify-content: center;
            font: 500 0.62rem/1 var(--font-mono, monospace);
            letter-spacing: 0.18em; text-transform: uppercase;
            color: currentColor;
          ">${label || 'Khám phá'}</div>`;
      default:
        return `
          <svg viewBox="0 0 24 24" width="${size}" height="${size}" fill="none"
               stroke="currentColor" stroke-width="1" stroke-linecap="round">
            <circle cx="12" cy="12" r="11" stroke-dasharray="1 3" opacity="0.55"/>
            <circle cx="12" cy="12" r="2" fill="currentColor"/>
          </svg>`;
    }
  }
}
