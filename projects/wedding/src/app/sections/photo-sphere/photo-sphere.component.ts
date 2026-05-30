import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy,
  computed, signal, viewChild,
} from '@angular/core';

interface SpherePoint {
  /** 2-digit slot id, e.g. "01"…"20" — maps to assets/photos/s-NN.jpg */
  id: string;
  /** Yaw (Y rotation) in degrees */
  rotY: number;
  /** Pitch (X rotation) in degrees */
  rotX: number;
  /** Unit-sphere position (used to compute neighbour links — radius applied later) */
  ux: number;
  uy: number;
  uz: number;
}

interface SphereLink {
  /** Inline transform string positioning the 1px line from p1 → p2 */
  transform: string;
  /** Length in px (CSS width) — depends on current radius */
  length: number;
}

/**
 * 3D Photo Sphere — "ma trận ảnh hình cầu".
 *
 * 20 photo cards distributed on a sphere's surface using the Fibonacci-spiral
 * algorithm (each point gets the golden angle increment, giving the most
 * uniform packing). Pure CSS `transform-style: preserve-3d` does the lifting:
 * the outer `.sphere-stage` provides perspective, the `.sphere` rotates as a
 * single unit, and each `.photo-face` is translated to its (rotY, rotX) on the
 * sphere with `translateZ(R)`.
 *
 * Interactivity:
 *   • Auto-rotate yaw at ~9°/sec via requestAnimationFrame
 *   • Pointer down anywhere on the stage → drag yaw / pitch with cursor
 *   • Release → resumes auto-rotate from current angle
 *   • Hover pauses auto-rotate (drag still works)
 *   • prefers-reduced-motion → freezes the sphere
 *
 * Photos:
 *   • Files: assets/photos/s-01.jpg through s-20.jpg
 *   • Placeholder visible until real image loads (paper card + number)
 */
@Component({
  selector: 'app-photo-sphere',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sphere-section">
      <header class="sphere-head">
        <p class="eyebrow">Vũ trụ kỷ niệm</p>
        <h2 class="sphere-title script-display">Memory Sphere</h2>
        <p class="sphere-sub italic-display">
          — Mỗi bức ảnh là một vì sao trong vũ trụ của chúng tôi.
          Kéo để xoay · cuộn chuột để phóng to.
        </p>
      </header>

      <div
        #stage
        class="sphere-stage"
        [class.dragging]="dragging()"
        [class.hovered]="hovered()"
        (mouseenter)="hovered.set(true)"
        (mouseleave)="hovered.set(false)"
        (pointerdown)="onPointerDown($event)"
        (wheel)="onWheel($event)"
      >
        <div
          class="sphere"
          [style.transform]="sphereTransform()"
        >
          <!-- Hairline threads connecting nearest-neighbour photos. Drawn
               first so they sit BEHIND the photo cards in 3D draw order. -->
          @for (line of links(); track $index) {
            <div
              class="sphere-link"
              aria-hidden="true"
              [style.width.px]="line.length"
              [style.transform]="line.transform"
            ></div>
          }

          @for (p of points; track p.id) {
            <div
              class="photo-face"
              [style.transform]="faceTransform(p)"
            >
              <div class="photo-card">
                <div class="photo-placeholder" aria-hidden="true">
                  <span class="ph-num italic-display">{{ p.id }}</span>
                </div>
                <img
                  [src]="'assets/photos/s-' + p.id + '.jpg'"
                  [alt]="'Memory ' + p.id"
                  loading="lazy"
                  (load)="onLoad($event)"
                  (error)="onError($event)"
                />
              </div>
            </div>
          }
        </div>

        <!-- Drag-hint badge at bottom of stage (only when idle, not on touch) -->
        @if (!dragging() && !hasInteracted()) {
          <span class="drag-hint italic-display" aria-hidden="true">
            <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor"
                 stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round">
              <path d="M5 12h14"/><path d="m12 5-7 7 7 7"/><path d="m12 19 7-7-7-7"/>
            </svg>
            Kéo để xoay
          </span>
        }
      </div>

      <p class="sphere-hint italic-display">
        — Đặt ảnh vào <code>assets/photos/s-01.jpg → s-20.jpg</code> —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .sphere-section {
      padding: 96px 24px;
      background:
        radial-gradient(ellipse at 50% 30%, rgba(244, 201, 208, 0.32), transparent 55%),
        var(--cream-deep);
    }

    .sphere-head {
      text-align: center;
      max-width: 720px;
      margin: 0 auto 48px;
    }
    .sphere-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 14px 0 18px;
    }
    .sphere-sub {
      color: var(--ink-soft);
      font-size: 1rem;
      margin: 0;
    }

    /* Stage owns perspective. Sphere rotates inside it as a preserve-3d unit. */
    .sphere-stage {
      position: relative;
      width: 100%;
      max-width: 720px;
      height: 600px;
      margin: 0 auto;
      perspective: 1400px;
      perspective-origin: 50% 50%;
      cursor: grab;
      touch-action: none;            /* let pointermove drive rotation on touch */
      user-select: none;
      -webkit-user-select: none;
    }
    .sphere-stage.dragging { cursor: grabbing; }

    .sphere {
      position: absolute;
      inset: 0;
      transform-style: preserve-3d;
      will-change: transform;
    }

    /* Each photo gets its own face wrapper — translated onto the sphere by
       the inline transform set per-point. transform-style preserves 3D so
       the inner card stays oriented relative to the sphere, not the screen. */
    .photo-face {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 130px;
      height: 156px;
      margin-left: -65px;
      margin-top: -78px;
      transform-style: preserve-3d;
    }

    /* Hairline connecting two photos. Width is set per-line via inline style;
       transform-origin at left edge so rotateZ + rotateY pivot the line from
       its start anchor (sphere center + translate3d to P1) toward P2. */
    .sphere-link {
      position: absolute;
      top: 50%;
      left: 50%;
      height: 1px;
      transform-origin: 0 50% 0;
      background: linear-gradient(
        90deg,
        transparent 0%,
        rgba(216, 138, 152, 0.6) 18%,
        rgba(216, 138, 152, 0.65) 82%,
        transparent 100%
      );
      pointer-events: none;
      will-change: transform;
    }

    /* Polaroid frame — same family as Gallery / Constellation for consistency */
    .photo-card {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 8px 8px 16px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.2);
      box-shadow: 0 8px 22px rgba(107, 42, 59, 0.18);
      backface-visibility: visible;
      transition: transform 200ms var(--ease-out), box-shadow 200ms var(--ease-out);
    }
    .photo-card:hover {
      transform: scale(1.08);
      box-shadow: 0 12px 28px rgba(107, 42, 59, 0.28);
      z-index: 1;
    }

    .photo-placeholder {
      position: absolute;
      inset: 8px 8px 16px;
      display: flex;
      align-items: center;
      justify-content: center;
      background:
        radial-gradient(ellipse at 30% 25%, rgba(244, 201, 208, 0.65), transparent 60%),
        var(--cream-deep);
      color: var(--rose);
    }
    .ph-num {
      font-size: 1.4rem;
      letter-spacing: -0.02em;
      font-feature-settings: 'tnum' 1, 'lnum' 1;
      color: var(--rose-deep);
    }

    .photo-card img {
      position: absolute;
      inset: 8px 8px 16px;
      width: calc(100% - 16px);
      height: calc(100% - 24px);
      object-fit: cover;
      opacity: 0;
      transition: opacity 500ms;
    }
    .photo-card img[data-loaded="true"] { opacity: 1; }

    /* Drag-affordance pill, fades out after first interaction */
    .drag-hint {
      position: absolute;
      bottom: 18px;
      left: 50%;
      transform: translateX(-50%);
      display: inline-flex;
      align-items: center;
      gap: 6px;
      padding: 6px 14px;
      border: 1px solid var(--rose);
      border-radius: 999px;
      background: rgba(251, 246, 240, 0.86);
      backdrop-filter: blur(4px);
      color: var(--rose-deep);
      font-size: 0.82rem;
      letter-spacing: 0.04em;
      pointer-events: none;
      animation: drag-pulse 3s ease-in-out infinite;
    }
    @keyframes drag-pulse {
      0%, 100% { opacity: 0.85; transform: translate(-50%, 0); }
      50%      { opacity: 1;    transform: translate(-50%, -3px); }
    }

    .sphere-hint {
      text-align: center;
      margin: 32px 0 0;
      font-size: 0.84rem;
      color: var(--ink-faint);
    }
    .sphere-hint code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--cream);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--rose-deep);
      font-size: 0.9em;
    }

    @media (max-width: 720px) {
      .sphere-stage { height: 460px; }
      .photo-face {
        width: 92px; height: 110px;
        margin-left: -46px; margin-top: -55px;
      }
    }
    @media (max-width: 420px) {
      .sphere-stage { height: 380px; }
      .photo-face {
        width: 76px; height: 92px;
        margin-left: -38px; margin-top: -46px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .photo-card:hover { transform: none; }
    }
  `],
})
export class PhotoSphereComponent implements AfterViewInit, OnDestroy {
  /** 20 evenly-distributed sphere points via Fibonacci spiral. */
  readonly points: SpherePoint[] = this.buildSphere(20);

  /** Camera yaw — driven by auto-rotate + drag. */
  private readonly yaw = signal(0);
  /** Camera pitch — driven by drag only (auto-rotate keeps it at base 0). */
  private readonly pitch = signal(-10);

  /** Sphere radius (px) — wheel-zoomable on desktop. */
  private readonly radius = signal(240);

  readonly dragging = signal(false);
  readonly hovered = signal(false);
  readonly hasInteracted = signal(false);

  private readonly stageRef = viewChild.required<ElementRef<HTMLElement>>('stage');

  private rafId = 0;
  private dragStart = { x: 0, y: 0, yaw: 0, pitch: 0 };
  private prefersReducedMotion = false;
  private boundMove?: (e: PointerEvent) => void;
  private boundUp?: (e: PointerEvent) => void;

  /** Composed transform applied to the sphere container. */
  readonly sphereTransform = computed(
    () => `rotateX(${this.pitch()}deg) rotateY(${this.yaw()}deg)`
  );

  /** Index pairs forming the wireframe — each point joined to its K nearest
   *  neighbours on the unit sphere. Computed once from `points` (geometry is
   *  fixed; only the radius changes at runtime). */
  private readonly edges: ReadonlyArray<[number, number]> = this.buildEdges(this.points, 3);

  /** Per-edge transform + length, recomputed when the radius changes. */
  readonly links = computed<SphereLink[]>(() => {
    const R = this.radius();
    return this.edges.map(([i, j]) => {
      const a = this.points[i];
      const b = this.points[j];
      const ax = a.ux * R, ay = -a.uy * R, az = a.uz * R;
      const bx = b.ux * R, by = -b.uy * R, bz = b.uz * R;
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const length = Math.hypot(dx, dy, dz);
      const angleZ = Math.atan2(dy, dx);                                  // yaw in XY plane
      const angleY = -Math.atan2(dz, Math.hypot(dx, dy));                 // pitch out of XY
      return {
        length,
        transform:
          `translate3d(${ax}px, ${ay}px, ${az}px) ` +
          `rotateZ(${angleZ}rad) rotateY(${angleY}rad)`,
      };
    });
  });

  ngAfterViewInit(): void {
    this.prefersReducedMotion =
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (!this.prefersReducedMotion) {
      const tick = () => {
        if (!this.dragging() && !this.hovered()) {
          // 0.15° / frame ≈ 9°/s @ 60fps
          this.yaw.update(y => y + 0.15);
        }
        this.rafId = requestAnimationFrame(tick);
      };
      this.rafId = requestAnimationFrame(tick);
    }
  }

  ngOnDestroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.detachPointer();
  }

  /** Per-face transform: orient + offset to sphere surface. */
  faceTransform(p: SpherePoint): string {
    return `rotateY(${p.rotY}deg) rotateX(${p.rotX}deg) translateZ(${this.radius()}px)`;
  }

  onPointerDown(ev: PointerEvent): void {
    // Only primary button
    if (ev.button !== undefined && ev.button !== 0) return;
    this.hasInteracted.set(true);
    this.dragging.set(true);
    this.dragStart = {
      x: ev.clientX, y: ev.clientY,
      yaw: this.yaw(), pitch: this.pitch(),
    };
    this.stageRef().nativeElement.setPointerCapture?.(ev.pointerId);

    this.boundMove = (e) => this.onPointerMove(e);
    this.boundUp   = (e) => this.onPointerUp(e);
    window.addEventListener('pointermove', this.boundMove);
    window.addEventListener('pointerup',   this.boundUp);
    window.addEventListener('pointercancel', this.boundUp);
  }

  private onPointerMove(ev: PointerEvent): void {
    if (!this.dragging()) return;
    const dx = ev.clientX - this.dragStart.x;
    const dy = ev.clientY - this.dragStart.y;
    // 0.35°/px — feels natural for grab-and-drag
    this.yaw.set(this.dragStart.yaw + dx * 0.35);
    // Clamp pitch so the user never flips upside-down
    const nextPitch = this.dragStart.pitch - dy * 0.3;
    this.pitch.set(Math.max(-80, Math.min(80, nextPitch)));
  }

  private onPointerUp(_ev: PointerEvent): void {
    this.dragging.set(false);
    this.detachPointer();
  }

  private detachPointer(): void {
    if (this.boundMove) window.removeEventListener('pointermove', this.boundMove);
    if (this.boundUp) {
      window.removeEventListener('pointerup',     this.boundUp);
      window.removeEventListener('pointercancel', this.boundUp);
    }
    this.boundMove = undefined;
    this.boundUp = undefined;
  }

  /** Mouse-wheel zoom — clamps radius to a sensible range. */
  onWheel(ev: WheelEvent): void {
    ev.preventDefault();
    this.hasInteracted.set(true);
    const next = this.radius() - ev.deltaY * 0.4;
    this.radius.set(Math.max(140, Math.min(360, next)));
  }

  onLoad(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.dataset['loaded'] = 'true';
  }
  onError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.style.display = 'none';
  }

  /**
   * Fibonacci-spiral sphere — evenly distributes n points using the golden
   * angle. Returns each point as (rotY, rotX) so the CSS transform can be
   * `rotateY(rotY) rotateX(rotX) translateZ(R)` to put it on the surface.
   */
  private buildSphere(n: number): SpherePoint[] {
    const points: SpherePoint[] = [];
    const phi = Math.PI * (Math.sqrt(5) - 1); // golden angle ≈ 2.3999 rad
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / Math.max(n - 1, 1)) * 2;  // y in [1, -1]
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      // Map (x, y, z) on a unit sphere to (rotY, rotX) such that
      // rotateY(rotY) rotateX(rotX) translateZ(R) lands the card at (Rx, Ry, Rz).
      const rotY = (Math.atan2(x, z) * 180) / Math.PI;
      const rotX = -(Math.asin(y) * 180) / Math.PI;

      points.push({
        id: String(i + 1).padStart(2, '0'),
        rotY,
        rotX,
        ux: x, uy: y, uz: z,
      });
    }
    return points;
  }

  /**
   * Nearest-neighbour wireframe. For each point, finds its K closest peers on
   * the unit sphere and emits a unique (min, max) edge pair so we don't draw
   * the same line twice. K=3 produces ~30 lines for 20 points — a sparse,
   * elegant lattice rather than a dense web.
   */
  private buildEdges(points: SpherePoint[], k: number): Array<[number, number]> {
    const seen = new Set<string>();
    const edges: Array<[number, number]> = [];
    for (let i = 0; i < points.length; i++) {
      const a = points[i];
      const ranked = points
        .map((b, j) => {
          if (i === j) return { j, d: Infinity };
          const dx = b.ux - a.ux, dy = b.uy - a.uy, dz = b.uz - a.uz;
          return { j, d: dx * dx + dy * dy + dz * dz };  // squared dist (sufficient for sort)
        })
        .sort((p, q) => p.d - q.d);

      for (let n = 0; n < k && n < ranked.length; n++) {
        const j = ranked[n].j;
        if (j === i) continue;
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (seen.has(key)) continue;
        seen.add(key);
        edges.push(i < j ? [i, j] : [j, i]);
      }
    }
    return edges;
  }
}
