import {
  ChangeDetectionStrategy, Component, computed, signal,
} from '@angular/core';

interface ConstNode {
  id: string;
  x: number;            // percent of container width
  y: number;            // percent of container height
  rotate: number;       // degrees, small tilt
  size: 'sm' | 'md' | 'lg';
  caption: { vi: string; en: string };
  year: string;
}

interface ConstLink {
  from: string;
  to: string;
  /** Curve sign: + bends one way, − the other. Vary to avoid crossings. */
  curve?: number;
}

/**
 * Photo Constellation — "ma trận cầu liên kết ảnh".
 *
 * 9 photo nodes scattered across a 16:9 canvas, joined by hand-drawn SVG
 * bezier curves that suggest a memory thread. Hover any node:
 *   • It scales up + brightens
 *   • Its connected neighbours stay full opacity
 *   • Other nodes dim to 35%
 *   • Connection lines to/from active node thicken + brighten; others dim
 *
 * Coordinates are percentages of an internal 100×100 viewBox so the SVG
 * link layer and the absolute-positioned photo divs align at any size.
 *
 * Replace placeholder gradients with real photos at
 *   `assets/photos/c-01.jpg` → `c-09.jpg`
 */
@Component({
  selector: 'app-constellation',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="const-section">
      <header class="const-head">
        <p class="eyebrow">Ma trận kỷ niệm</p>
        <h2 class="const-title script-display">Constellation</h2>
        <p class="const-sub italic-display">
          — Những khoảnh khắc liên kết thành câu chuyện của chúng tôi.
          Di chuột vào một bức ảnh để thấy mạch nối.
        </p>
      </header>

      <div class="const-canvas" (mouseleave)="active.set(null)">
        <!-- Hand-drawn paper background with subtle dotted grid -->
        <div class="const-paper" aria-hidden="true"></div>

        <!-- SVG link layer — drawn behind photo nodes -->
        <svg class="const-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="ink-blur"><feGaussianBlur stdDeviation="0.15"/></filter>
            <marker id="dot-end" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4">
              <circle cx="2" cy="2" r="1.4" fill="var(--rose)"/>
            </marker>
          </defs>

          @for (l of paths(); track l.key) {
            <path
              [attr.d]="l.d"
              class="link"
              [class.link-active]="isLinkActive(l.from, l.to)"
              [class.link-dim]="active() && !isLinkActive(l.from, l.to)"
              marker-start="url(#dot-end)"
              marker-end="url(#dot-end)"
            />
          }
        </svg>

        <!-- Photo nodes — absolute positioned at percent coords -->
        @for (n of nodes; track n.id) {
          <button
            type="button"
            class="const-node"
            [class]="'node-' + n.size"
            [class.node-active]="active() === n.id"
            [class.node-neighbour]="isNeighbour(n.id)"
            [class.node-dim]="active() && active() !== n.id && !isNeighbour(n.id)"
            [style.left.%]="n.x"
            [style.top.%]="n.y"
            [style.--rot]="n.rotate + 'deg'"
            (mouseenter)="active.set(n.id)"
            (focus)="active.set(n.id)"
            (blur)="active.set(null)"
            [attr.aria-label]="n.caption.vi + ' — ' + n.year"
          >
            <div class="node-frame">
              <div class="node-placeholder" aria-hidden="true">
                <span class="np-year">{{ n.year }}</span>
                <span class="np-num italic-display">{{ n.id }}</span>
              </div>
              <img
                [src]="'assets/photos/c-' + n.id + '.jpg'"
                [alt]="n.caption.vi"
                loading="lazy"
                (load)="onLoad($event)"
                (error)="onError($event)"
              />
            </div>
            <span class="node-pin" aria-hidden="true">●</span>
            <span class="node-caption">
              <span class="nc-vi">{{ n.caption.vi }}</span>
              <span class="nc-en italic-display">{{ n.caption.en }}</span>
            </span>
          </button>
        }
      </div>

      <p class="const-hint italic-display">
        — Đặt ảnh vào <code>assets/photos/c-01.jpg → c-09.jpg</code> —
      </p>
    </section>
  `,
  styles: [`
    :host { display: block; }

    .const-section {
      padding: 96px 24px;
      background: var(--cream);
    }

    .const-head {
      text-align: center;
      max-width: 760px;
      margin: 0 auto 56px;
    }
    .const-title {
      font-size: clamp(3rem, 7vw, 5rem);
      margin: 14px 0 18px;
    }
    .const-sub {
      color: var(--ink-soft);
      margin: 0;
      font-size: 1rem;
    }

    /* Canvas — 16:9 aspect-ratio scene, nodes positioned by percent */
    .const-canvas {
      position: relative;
      width: 100%;
      max-width: 1080px;
      margin: 0 auto;
      aspect-ratio: 16 / 9;
      background: var(--cream-soft);
      border: 1px solid rgba(184, 95, 119, 0.18);
      border-radius: var(--radius-lg);
      box-shadow: var(--shadow-sm);
      overflow: visible;
    }

    /* Soft dotted paper background */
    .const-paper {
      position: absolute;
      inset: 0;
      pointer-events: none;
      border-radius: inherit;
      background-image:
        radial-gradient(circle at 50% 50%, rgba(184, 95, 119, 0.18) 1px, transparent 1px);
      background-size: 24px 24px;
      opacity: 0.35;
    }

    /* SVG link layer fills the canvas. Lines drawn in viewBox coords. */
    .const-links {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      pointer-events: none;
      overflow: visible;
    }
    .link {
      fill: none;
      stroke: var(--rose);
      stroke-width: 0.25;
      stroke-linecap: round;
      stroke-dasharray: 0.6 1.2;
      opacity: 0.55;
      transition: opacity var(--duration), stroke-width var(--duration), stroke var(--duration);
      filter: url(#ink-blur);
    }
    .link-active {
      stroke: var(--rose-deep);
      stroke-width: 0.55;
      opacity: 1;
      stroke-dasharray: none;
    }
    .link-dim { opacity: 0.15; }

    /* Photo node — absolutely positioned, centered on (x, y) percent */
    .const-node {
      position: absolute;
      transform: translate(-50%, -50%) rotate(var(--rot, 0deg));
      transform-origin: center;
      padding: 0;
      background: transparent;
      border: none;
      cursor: pointer;
      display: flex;
      flex-direction: column;
      align-items: center;
      gap: 6px;
      transition: transform var(--duration) var(--ease-out), filter var(--duration), opacity var(--duration);
      z-index: 2;
    }
    .const-node:hover,
    .const-node:focus-visible {
      transform: translate(-50%, -50%) rotate(0deg) scale(1.1);
      z-index: 4;
      outline: none;
    }

    .node-frame {
      position: relative;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.2);
      padding: 6px 6px 4px;
      box-shadow: var(--shadow-sm);
      border-radius: 2px;
      overflow: hidden;
    }
    .node-sm .node-frame { width: 92px; height: 110px; }
    .node-md .node-frame { width: 108px; height: 128px; }
    .node-lg .node-frame { width: 130px; height: 156px; }

    .node-frame img {
      position: absolute;
      inset: 6px 6px 18px;
      width: calc(100% - 12px);
      height: calc(100% - 24px);
      object-fit: cover;
      opacity: 0;
      transition: opacity 500ms;
    }
    .node-frame img[data-loaded="true"] { opacity: 1; }

    .node-placeholder {
      position: absolute;
      inset: 6px 6px 18px;
      display: flex;
      flex-direction: column;
      align-items: center;
      justify-content: center;
      gap: 4px;
      background:
        radial-gradient(ellipse at 30% 20%, rgba(244, 201, 208, 0.55), transparent 60%),
        var(--cream-deep);
      color: var(--rose-deep);
    }
    .np-year {
      font-family: var(--font-display);
      font-style: italic;
      font-size: 0.78rem;
      letter-spacing: 0.12em;
      color: var(--rose-deep);
    }
    .np-num {
      font-size: 1.4rem;
      color: var(--rose);
      font-feature-settings: 'tnum' 1, 'lnum' 1;
    }

    /* Tiny pin "tack" at the top of the polaroid */
    .node-pin {
      position: absolute;
      top: -4px;
      left: 50%;
      transform: translateX(-50%);
      color: var(--gold);
      font-size: 0.65rem;
      text-shadow: 0 1px 2px rgba(107, 42, 59, 0.3);
    }

    .node-caption {
      display: none;
      flex-direction: column;
      align-items: center;
      text-align: center;
      padding: 4px 8px;
      background: var(--cream);
      border: 1px solid rgba(184, 95, 119, 0.15);
      border-radius: var(--radius-sm);
      box-shadow: var(--shadow-sm);
      white-space: nowrap;
    }
    .nc-vi {
      font-family: var(--font-display);
      font-size: 0.86rem;
      color: var(--burgundy);
      font-weight: 500;
    }
    .nc-en {
      font-size: 0.7rem;
      color: var(--ink-faint);
    }
    .const-node:hover .node-caption,
    .const-node:focus-visible .node-caption,
    .const-node.node-active .node-caption {
      display: flex;
    }

    /* Dimming behavior */
    .const-node.node-dim {
      opacity: 0.32;
      filter: grayscale(0.5);
    }
    .const-node.node-neighbour {
      transform: translate(-50%, -50%) rotate(0deg) scale(1.04);
      z-index: 3;
    }
    .const-node.node-neighbour .node-frame {
      box-shadow: 0 6px 16px rgba(184, 95, 119, 0.2);
    }

    .const-hint {
      text-align: center;
      margin: 36px 0 0;
      font-size: 0.86rem;
      color: var(--ink-faint);
    }
    .const-hint code {
      font-family: ui-monospace, SFMono-Regular, monospace;
      background: var(--cream-soft);
      padding: 2px 8px;
      border-radius: 4px;
      color: var(--rose-deep);
      font-size: 0.9em;
    }

    @media (max-width: 820px) {
      .const-canvas { aspect-ratio: 4 / 5; }
      .node-sm .node-frame { width: 64px; height: 76px; }
      .node-md .node-frame { width: 78px; height: 92px; }
      .node-lg .node-frame { width: 88px; height: 104px; }
      .nc-en { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .const-node, .link { transition: none; }
    }
  `],
})
export class ConstellationComponent {
  /** Currently hovered/focused node id, or null. */
  readonly active = signal<string | null>(null);

  /** The constellation — coords are percent of the canvas viewbox. */
  readonly nodes: ConstNode[] = [
    { id: '01', x: 12, y: 26, rotate: -4, size: 'sm',
      caption: { vi: 'Lần đầu gặp',     en: 'First met' },        year: '2019' },
    { id: '02', x: 28, y: 64, rotate: 3,  size: 'md',
      caption: { vi: 'Đôi cánh đầu tiên', en: 'First flight' },   year: '2019' },
    { id: '03', x: 42, y: 24, rotate: -2, size: 'lg',
      caption: { vi: 'Tuyên Quang',     en: 'Tea hills' },        year: '2020' },
    { id: '04', x: 55, y: 70, rotate: 4,  size: 'sm',
      caption: { vi: 'Mùa lúa Phú Thọ', en: 'Golden rice' },      year: '2021' },
    { id: '05', x: 70, y: 30, rotate: -3, size: 'md',
      caption: { vi: 'Hội An đèn lồng', en: 'Hoi An lanterns' },  year: '2022' },
    { id: '06', x: 84, y: 68, rotate: 2,  size: 'sm',
      caption: { vi: 'Ngày cầu hôn',    en: 'The proposal' },     year: '2024' },
    { id: '07', x: 32, y: 88, rotate: -2, size: 'sm',
      caption: { vi: 'Pre-wedding',     en: 'Pre-wedding' },      year: '2025' },
    { id: '08', x: 60, y: 12, rotate: 3,  size: 'sm',
      caption: { vi: 'Cùng gia đình',   en: 'With family' },      year: '2025' },
    { id: '09', x: 90, y: 14, rotate: -3, size: 'sm',
      caption: { vi: 'Hôm nay',         en: 'Today' },            year: '2026' },
  ];

  /** Curated story-edges. Each link bends a little for visual variety. */
  private readonly links: ConstLink[] = [
    // Timeline backbone
    { from: '01', to: '02', curve: -1 },
    { from: '02', to: '03', curve:  1 },
    { from: '03', to: '04', curve: -1 },
    { from: '04', to: '05', curve:  1 },
    { from: '05', to: '06', curve: -1 },
    { from: '06', to: '09', curve:  1 },
    // Cross-links (memories that echo each other)
    { from: '01', to: '08' },
    { from: '03', to: '05' },
    { from: '04', to: '07' },
    { from: '07', to: '09', curve: -1.5 },
    { from: '05', to: '08' },
  ];

  /** Precompute SVG paths + neighbour map. */
  readonly paths = computed(() => this.links.map(l => {
    const a = this.nodes.find(n => n.id === l.from)!;
    const b = this.nodes.find(n => n.id === l.to)!;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    // Perpendicular offset for the control point
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    const nx = -dy / len;
    const ny = dx / len;
    const off = (l.curve ?? 1) * 8;
    const cx = mx + nx * off;
    const cy = my + ny * off;
    const d = `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
    return { key: `${l.from}-${l.to}`, from: l.from, to: l.to, d };
  }));

  /** Neighbours of the active node (any node connected by a link). */
  private readonly neighbourMap = computed(() => {
    const id = this.active();
    if (!id) return new Set<string>();
    const set = new Set<string>();
    for (const l of this.links) {
      if (l.from === id) set.add(l.to);
      else if (l.to === id) set.add(l.from);
    }
    return set;
  });

  isNeighbour(id: string): boolean {
    return this.neighbourMap().has(id);
  }

  isLinkActive(from: string, to: string): boolean {
    const id = this.active();
    return !!id && (from === id || to === id);
  }

  onLoad(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.dataset['loaded'] = 'true';
  }

  onError(ev: Event): void {
    const img = ev.target as HTMLImageElement;
    img.style.display = 'none';
  }
}
