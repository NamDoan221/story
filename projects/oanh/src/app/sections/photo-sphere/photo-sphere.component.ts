import {
  AfterViewInit, ChangeDetectionStrategy, Component, ElementRef, OnDestroy,
  computed, input, signal, viewChild,
} from '@angular/core';

interface SpherePoint {
  /** 2-digit numeric label shown on the placeholder when image fails. */
  label: string;
  /** Full path: `assets/photos/<filename>.jpg` */
  src: string;
  rotY: number;   // yaw degrees
  rotX: number;   // pitch degrees
  /** Unit-sphere position (used for neighbour-link math; radius applied later) */
  ux: number;
  uy: number;
  uz: number;
}

interface SphereLink {
  /** Inline transform string positioning the 1px line from p1 → p2 */
  transform: string;
  length: number;
}

/**
 * 3D Photo Sphere — N polaroid cards distributed on a sphere's surface via
 * Fibonacci spiral (golden-angle increments give the most uniform packing).
 * Accepts a list of photo filenames; one card per filename.
 *
 * Pure CSS `transform-style: preserve-3d` does the lifting:
 *   • Stage provides perspective
 *   • Sphere rotates as a single unit
 *   • Each photo face is translated to (rotY, rotX) on the sphere via
 *     `rotateY(rotY) rotateX(rotX) translateZ(R)`
 *   • Hairline rose threads connect each point to its 3 nearest neighbours
 *
 * Interactions:
 *   • Auto-rotate yaw at ~9°/sec via requestAnimationFrame
 *   • Drag anywhere on the stage to manually rotate (yaw + pitch)
 *   • Wheel to zoom the sphere radius
 *   • Hover any face to pause auto-rotate + scale up
 */
@Component({
  selector: 'app-photo-sphere',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="sphere-section">
      <header class="sphere-head">
        <span class="head-folio">VI</span>
        <h2 class="sphere-title">
          Vũ trụ <em>kỷ niệm</em>
        </h2>
        <p class="sphere-sub italic-display">
          — Mỗi bức ảnh là một vì sao. Kéo để xoay · cuộn chuột để phóng to.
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
          <!-- Hairline threads between nearest-neighbour photos. Drawn before
               the photo cards so they sit BEHIND in 3D draw order. -->
          @for (line of links(); track $index) {
            <div
              class="sphere-link"
              aria-hidden="true"
              [style.width.px]="line.length"
              [style.transform]="line.transform"
            ></div>
          }

          @for (p of points(); track p.src) {
            <div
              class="photo-face"
              [style.transform]="faceTransform(p)"
            >
              <div class="photo-card">
                <div class="photo-placeholder" aria-hidden="true">
                  <span class="ph-num italic-display">{{ p.label }}</span>
                </div>
                <img
                  [src]="'assets/photos/' + p.src"
                  [alt]="'Memory ' + p.label"
                  loading="lazy"
                  (load)="onLoad($event)"
                  (error)="onError($event)"
                />
              </div>
            </div>
          }
        </div>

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
        — {{ photos().length }} ảnh trong vũ trụ kỷ niệm —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .sphere-section {
      padding: 100px 24px;
      background:
        radial-gradient(ellipse at 50% 30%, rgba(244, 201, 208, 0.32), transparent 55%),
        var(--cream-deep);
    }

    .sphere-head {
      text-align: center;
      max-width: 760px;
      margin: 0 auto 48px;
    }
    .head-folio {
      display: inline-block;
      font-family: var(--font-display);
      font-style: italic;
      font-size: 1.4rem;
      color: var(--rose-deep);
      letter-spacing: 0.18em;
      margin-bottom: 8px;
      padding: 2px 14px;
      border: 1px solid var(--rose);
      border-radius: 2px;
    }
    .sphere-title {
      margin: 14px 0 18px;
      font-size: clamp(2.4rem, 5vw, 3.6rem);
      line-height: 1.1;
      color: var(--burgundy);
    }
    .sphere-title em { font-style: italic; color: var(--rose-deep); }
    .sphere-sub { color: var(--ink-faint); margin: 0; font-size: 1rem; }

    /* Stage owns perspective. Sphere rotates inside as a preserve-3d unit. */
    .sphere-stage {
      position: relative;
      width: 100%;
      max-width: 720px;
      height: 600px;
      margin: 0 auto;
      perspective: 1400px;
      perspective-origin: 50% 50%;
      cursor: grab;
      touch-action: none;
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

    /* High-quality raster at 160×192. The photo-card inside is transform:scale(0.5)
       by default → visually 80×96 (dense packing). On hover scale(1) → 160×192
       at native pixel density → SHARP. Without this trick, the browser would
       raster at 80×96 then pixel-double on hover scale → blurry. */
    .photo-face {
      position: absolute;
      top: 50%;
      left: 50%;
      width: 160px;
      height: 192px;
      margin-left: -80px;
      margin-top: -96px;
      transform-style: preserve-3d;
    }

    /* Hairline thread between two photos — width set inline per-line,
       transform-origin at left edge so rotation pivots from start anchor. */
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

    /* Polaroid frame — sized at 100% of the 160×192 face, but transform:scale(0.5)
       compresses to visual 80×96 by default. Hover removes the scale for native-
       resolution rendering at full 160×192 = no upscale blur. */
    .photo-card {
      position: relative;
      width: 100%;
      height: 100%;
      padding: 8px 8px 18px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.2);
      box-shadow: 0 4px 14px rgba(107, 42, 59, 0.18);
      backface-visibility: visible;
      transform: scale(0.5);
      transform-origin: center center;
      transition: transform 260ms var(--ease-out), box-shadow 260ms var(--ease-out);
    }
    /* Hover: full native size (scale 1.5 = effectively 3× of default visible
       80×96 → 240×288 visible). Sharp because the layer was rasterized at
       160×192 to begin with. */
    .photo-card:hover {
      transform: scale(1.5);
      box-shadow: 0 22px 44px rgba(107, 42, 59, 0.5);
      z-index: 10;
      border-color: rgba(184, 95, 119, 0.5);
    }

    .photo-placeholder {
      position: absolute;
      inset: 8px 8px 18px;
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
      color: var(--rose-deep);
      font-variant-numeric: tabular-nums;
    }

    .photo-card img {
      position: absolute;
      inset: 8px 8px 18px;
      width: calc(100% - 16px);
      height: calc(100% - 26px);
      object-fit: cover;
      opacity: 0;
      transition: opacity 500ms;
    }
    .photo-card img[data-loaded="true"] { opacity: 1; }

    /* Drag-affordance pill, fades after first interaction */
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
      background: rgba(251, 246, 240, 0.9);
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

    /* Mobile: keep 2× native raster trick — face boxes scaled proportionally
       so default scale(0.5) visible matches the previous mobile sizes. */
    @media (max-width: 720px) {
      .sphere-stage { height: 460px; }
      .photo-face {
        width: 120px; height: 144px;
        margin-left: -60px; margin-top: -72px;
      }
    }
    @media (max-width: 420px) {
      .sphere-stage { height: 380px; }
      .photo-face {
        width: 96px; height: 116px;
        margin-left: -48px; margin-top: -58px;
      }
    }

    @media (prefers-reduced-motion: reduce) {
      .photo-card:hover { transform: none; }
    }
  `],
})
export class PhotoSphereComponent implements AfterViewInit, OnDestroy {
  /** Caller-provided list of filenames, e.g. ['p-01.jpg', 'c-12.jpg', ...].
   *  One Fibonacci-distributed card is produced per filename. */
  readonly photos = input.required<string[]>();

  /** Fibonacci-distributed points, regenerated when the photo list changes. */
  readonly points = computed<SpherePoint[]>(() => this.buildSphere(this.photos()));

  private readonly yaw = signal(0);
  private readonly pitch = signal(-10);
  private readonly radius = signal(240);

  readonly dragging = signal(false);
  readonly hovered = signal(false);
  readonly hasInteracted = signal(false);

  private readonly stageRef = viewChild.required<ElementRef<HTMLElement>>('stage');

  /**
   * Auto-rotation alternates between two phases, each a continuous 360° spin
   * at the same angular speed:
   *   • 'yaw'   — spin around the Y axis (left↔right)
   *   • 'pitch' — spin around the X axis (top↔bottom, full somersault)
   * Both phases increment by STEP_PER_FRAME until they have traveled 360°
   * from their start angle, then hand off to the other. User drag/wheel
   * temporarily pauses the auto loop but keeps phase state.
   */
  private rafId = 0;
  private autoMode: 'yaw' | 'pitch' = 'yaw';
  /** Yaw value when current yaw phase began — detect "full spin completed"
   *  without modulo (which never converges with float drift). */
  private yawPhaseStart = 0;
  /** Pitch value when current pitch phase began — same role for X-axis spin. */
  private pitchPhaseStart = 0;
  private dragStart = { x: 0, y: 0, yaw: 0, pitch: 0 };
  private prefersReducedMotion = false;
  private boundMove?: (e: PointerEvent) => void;
  private boundUp?: (e: PointerEvent) => void;

  private static readonly STEP_PER_FRAME = 0.15;   // ≈ 9°/sec @ 60fps

  readonly sphereTransform = computed(
    () => `rotateX(${this.pitch()}deg) rotateY(${this.yaw()}deg)`
  );

  /** Nearest-neighbour wireframe (K=2 per point keeps the lattice sparse even
   *  with 80+ photos — K=3 would produce visual noise at that density). */
  private readonly edges = computed<ReadonlyArray<[number, number]>>(
    () => this.buildEdges(this.points(), 2),
  );

  /** Per-edge transform + length, recomputed when radius or photo list changes. */
  readonly links = computed<SphereLink[]>(() => {
    const R = this.radius();
    const pts = this.points();
    return this.edges().map(([i, j]) => {
      const a = pts[i];
      const b = pts[j];
      const ax = a.ux * R, ay = -a.uy * R, az = a.uz * R;
      const bx = b.ux * R, by = -b.uy * R, bz = b.uz * R;
      const dx = bx - ax, dy = by - ay, dz = bz - az;
      const length = Math.hypot(dx, dy, dz);
      const angleZ = Math.atan2(dy, dx);
      const angleY = -Math.atan2(dz, Math.hypot(dx, dy));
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
    if (this.prefersReducedMotion) return;

    // Seed phase state from current yaw/pitch so re-entries pick up cleanly.
    this.yawPhaseStart = this.yaw();
    this.pitchPhaseStart = this.pitch();

    const tick = () => {
      if (!this.dragging() && !this.hovered()) {
        this.advanceAutoRotation();
      }
      this.rafId = requestAnimationFrame(tick);
    };
    this.rafId = requestAnimationFrame(tick);
  }

  /**
   * Single rAF tick. In yaw mode, step yaw by STEP_PER_FRAME until it has
   * traveled a full 360° from phase start, then capture current pitch and
   * switch to pitch mode. Pitch mode behaves identically but rotates around
   * the X axis (the sphere flips top→bottom). Both phases are continuous
   * 360° spins — symmetric and predictable.
   */
  private advanceAutoRotation(): void {
    if (this.autoMode === 'yaw') {
      const next = this.yaw() + PhotoSphereComponent.STEP_PER_FRAME;
      this.yaw.set(next);
      if (next - this.yawPhaseStart >= 360) {
        this.autoMode = 'pitch';
        this.pitchPhaseStart = this.pitch();
      }
      return;
    }
    // pitch mode — same speed, around the X axis
    const next = this.pitch() + PhotoSphereComponent.STEP_PER_FRAME;
    this.pitch.set(next);
    if (next - this.pitchPhaseStart >= 360) {
      this.autoMode = 'yaw';
      this.yawPhaseStart = this.yaw();
    }
  }

  ngOnDestroy(): void {
    if (this.rafId) cancelAnimationFrame(this.rafId);
    this.detachPointer();
  }

  faceTransform(p: SpherePoint): string {
    return `rotateY(${p.rotY}deg) rotateX(${p.rotX}deg) translateZ(${this.radius()}px)`;
  }

  onPointerDown(ev: PointerEvent): void {
    if (ev.button !== undefined && ev.button !== 0) return;
    this.hasInteracted.set(true);
    this.dragging.set(true);
    // Normalize accumulated pitch into [-180, 180] before capturing. Auto-
    // rotation may have driven it well past that range — without this, the
    // drag would either snap to the old ±80 clamp or feel like it lags
    // behind a huge accumulated value.
    const normPitch = ((this.pitch() % 360) + 540) % 360 - 180;
    this.pitch.set(normPitch);
    this.dragStart = {
      x: ev.clientX, y: ev.clientY,
      yaw: this.yaw(), pitch: normPitch,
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
    this.yaw.set(this.dragStart.yaw + dx * 0.35);
    // No clamp — auto-rotation freely spins around X axis, drag matches.
    this.pitch.set(this.dragStart.pitch - dy * 0.3);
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
   * Fibonacci-spiral sphere — evenly distributes one point per photo using
   * the golden angle. Stores both (rotY, rotX) CSS transform values AND the
   * unit (x,y,z) position needed later for the hairline link math.
   */
  private buildSphere(photos: string[]): SpherePoint[] {
    const n = photos.length;
    const points: SpherePoint[] = [];
    const phi = Math.PI * (Math.sqrt(5) - 1);
    for (let i = 0; i < n; i++) {
      const y = 1 - (i / Math.max(n - 1, 1)) * 2;
      const r = Math.sqrt(1 - y * y);
      const theta = phi * i;
      const x = Math.cos(theta) * r;
      const z = Math.sin(theta) * r;

      const rotY = (Math.atan2(x, z) * 180) / Math.PI;
      const rotX = -(Math.asin(y) * 180) / Math.PI;

      points.push({
        label: String(i + 1).padStart(2, '0'),
        src: photos[i],
        rotY,
        rotX,
        ux: x, uy: y, uz: z,
      });
    }
    return points;
  }

  /**
   * Nearest-neighbour wireframe. For each point find its K closest peers,
   * emit unique (min, max) edge pairs. K=3 with 20 points → ~30 lines —
   * a sparse elegant lattice, not a dense web.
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
          return { j, d: dx * dx + dy * dy + dz * dz };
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
