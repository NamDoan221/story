import {
  ChangeDetectionStrategy, Component, OnDestroy, OnInit, computed, signal,
} from '@angular/core';

interface ConstNode {
  id: string;
  x: number;          // percent of canvas width
  y: number;          // percent of canvas height
  rotate: number;     // tilt degrees
  size: 'sm' | 'md' | 'lg';
  caption: { vi: string; en: string };
  year: string;
}

interface ConstLink {
  from: string;
  to: string;
  /** Curve bend sign — + or − changes which side of the chord the arc bows */
  curve?: number;
}

/**
 * Constellation — 9 scattered photo cards on a 16:9 paper canvas, joined by
 * hand-drawn-feel SVG bezier curves like a memory thread. Hover a card:
 *   • That card scales + brightens
 *   • Its connected neighbours stay full opacity
 *   • Other cards dim to 35%
 *   • Links to / from the active card thicken; others dim
 *
 * Coords are percentages of an internal 100×100 viewBox so the SVG link
 * layer and the absolutely-positioned photo divs align at any container size.
 *
 * Photo path: assets/photos/c-01.jpg → c-09.jpg
 */
@Component({
  selector: 'app-constellation',
  standalone: true,
  changeDetection: ChangeDetectionStrategy.OnPush,
  template: `
    <section class="const-section">
      <header class="const-head">
        <span class="head-folio">V</span>
        <h2 class="const-title">
          Mạch <em>kỷ niệm</em>
        </h2>
        <p class="const-sub italic-display">
          — Mỗi khoảnh khắc là một vì sao, mỗi vì sao có sợi dây liên kết.
          Di chuột vào một bức ảnh để xem mạch nối.
        </p>
      </header>

      <div
        class="const-canvas"
        (mouseenter)="onCanvasEnter()"
        (mouseleave)="onCanvasLeave()"
      >
        <div class="const-paper" aria-hidden="true"></div>

        <svg class="const-links" viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">
          <defs>
            <filter id="oanh-ink-blur"><feGaussianBlur stdDeviation="0.15"/></filter>
            <marker id="oanh-dot-end" viewBox="0 0 4 4" refX="2" refY="2" markerWidth="4" markerHeight="4">
              <circle cx="2" cy="2" r="1.4" fill="var(--rose)"/>
            </marker>
          </defs>

          @for (l of paths(); track l.key) {
            <path
              [attr.d]="l.d"
              class="link"
              [class.link-active]="isLinkActive(l.from, l.to)"
              [class.link-dim]="active() && !isLinkActive(l.from, l.to)"
              marker-start="url(#oanh-dot-end)"
              marker-end="url(#oanh-dot-end)"
            />
          }
        </svg>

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
            (mouseenter)="onNodeEnter(n.id)"
            (focus)="onNodeEnter(n.id)"
            (blur)="onNodeBlur()"
            [attr.aria-label]="n.caption.vi + ' — ' + n.year"
          >
            <div class="node-frame">
              <div class="node-placeholder" aria-hidden="true">
                <span class="np-year handwritten">{{ n.year }}</span>
                <span class="np-num">№ {{ n.id }}</span>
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
      padding: 100px 24px;
      background: linear-gradient(180deg, var(--cream) 0%, var(--cream-deep) 100%);
    }

    .const-head {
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
    .const-title {
      margin: 14px 0 18px;
      font-size: clamp(2.4rem, 5vw, 3.6rem);
      line-height: 1.1;
      color: var(--burgundy);
    }
    .const-title em { font-style: italic; color: var(--rose-deep); }
    .const-sub { color: var(--ink-faint); margin: 0; font-size: 1rem; }

    /* Canvas — 16:9, nodes positioned by percent, links drawn in viewBox 100×100 */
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
      filter: url(#oanh-ink-blur);
    }
    .link-active {
      stroke: var(--rose-deep);
      stroke-width: 0.55;
      opacity: 1;
      stroke-dasharray: none;
    }
    .link-dim { opacity: 0.15; }

    /* Pre-scale trick for sharp hover: node rendered at 2× native size, then
       scale(0.5) compresses to default visible size. Hover scale(1.4) shows
       it at 70% of native render → still sharp, ~2.8× of default visible. */
    .const-node {
      position: absolute;
      transform: translate(-50%, -50%) rotate(var(--rot, 0deg)) scale(0.5);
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
      /* 1.4 × native render size (which is 2× of default visible) → 2.8× of
         default visible = clearly bigger, and stays under native res so sharp. */
      transform: translate(-50%, -50%) rotate(0deg) scale(1.4);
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
    /* Frame sizes are NATIVE raster sizes — 2× of the visible default after
       the .const-node scale(0.5) is applied. Larger raster = sharper hover. */
    .node-sm .node-frame { width: 184px; height: 220px; }
    .node-md .node-frame { width: 216px; height: 256px; }
    .node-lg .node-frame { width: 260px; height: 312px; }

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
      font-size: 1.4rem;
      color: var(--rose-deep);
      line-height: 1;
    }
    .np-num {
      font-family: ui-monospace, SFMono-Regular, monospace;
      font-size: 0.6rem;
      letter-spacing: 0.12em;
      color: var(--ink-faint);
    }

    /* Tack pin top of polaroid */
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

    .const-node.node-dim {
      opacity: 0.32;
      filter: grayscale(0.5);
    }
    .const-node.node-neighbour {
      /* Neighbours scale 0.6 (vs default 0.5) → slight pop, stays sharp. */
      transform: translate(-50%, -50%) rotate(0deg) scale(0.6);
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
      /* Mobile: keep 2× native raster trick proportionally smaller. */
      .node-sm .node-frame { width: 128px; height: 152px; }
      .node-md .node-frame { width: 156px; height: 184px; }
      .node-lg .node-frame { width: 176px; height: 208px; }
      .nc-en { display: none; }
    }
    @media (prefers-reduced-motion: reduce) {
      .const-node, .link { transition: none; }
    }
  `],
})
export class ConstellationComponent implements OnInit, OnDestroy {
  readonly active = signal<string | null>(null);

  /**
   * Auto-tour: every CYCLE_MS the active node advances to the next id so the
   * link wireframe constantly reveals different paths. Paused while the user's
   * pointer is inside the canvas (so manual hovering takes precedence), and
   * disabled entirely under `prefers-reduced-motion`.
   */
  private static readonly CYCLE_MS = 2_000;
  private cycleTimer?: ReturnType<typeof setInterval>;
  private userPresent = false;

  /**
   * 30 captioned moments spanning 2005-2026. Order matches photo file order
   * (c-01.jpg … c-30.jpg). Scatter coords + rotation + size are computed
   * deterministically from the index below — no need to hand-tune 30 entries.
   */
  private readonly seeds: ReadonlyArray<{ vi: string; en: string; year: string; size?: 'sm' | 'md' | 'lg' }> = [
    { vi: 'Trung Sơn',                 en: 'Trung Sơn',           year: '2005', size: 'md' },
    { vi: 'Tuổi nôi',                en: 'Cradle days',       year: '2006' },
    { vi: 'Tập đi sân nhà',          en: 'First steps',       year: '2007' },
    { vi: 'Mẫu giáo làng',           en: 'Kindergarten',      year: '2009' },
    { vi: 'Lớp 1 · sân trường',      en: 'Grade 1',           year: '2011' },
    { vi: 'Mùa hè quê',              en: 'Summer at home',    year: '2012' },
    { vi: 'Đồi chè',                 en: 'Tea hills',         year: '2013', size: 'md' },
    { vi: 'Cấp 2 trong làng',        en: 'Middle school',     year: '2014' },
    { vi: 'Thi học sinh giỏi',       en: 'First competition', year: '2015' },
    { vi: 'Lớp 8 · bạn thân',        en: 'Grade 8 friends',   year: '2016' },
    { vi: 'Tốt nghiệp cấp 2',        en: 'Middle grad',       year: '2017' },
    { vi: 'Cấp 3 · ngày đầu',        en: 'High school day 1', year: '2017' },
    { vi: 'Lớp chọn',                en: 'Top class',         year: '2018', size: 'md' },
    { vi: 'Đêm ôn bài',              en: 'Study nights',      year: '2018' },
    { vi: 'Phú Thọ · đất Tổ',        en: 'Phú Thọ',           year: '2019' },
    { vi: 'Đền Hùng',                en: 'Hùng Temple',       year: '2019' },
    { vi: 'Lần đầu Hà Nội',          en: 'First Hà Nội',      year: '2019' },
    { vi: 'Hồ Tây',                  en: 'West Lake',         year: '2019' },
    { vi: 'Sinh nhật 15',            en: '15th birthday',     year: '2020', size: 'md' },
    { vi: 'Mùa COVID học online',    en: 'COVID online',      year: '2020' },
    { vi: 'Tốt nghiệp THPT',         en: 'High grad',         year: '2023' },
    { vi: 'Nhập học đại học',        en: 'Uni intake',        year: '2023' },
    { vi: 'Cô Tô · lần đầu ra đảo',  en: 'Cô Tô',             year: '2023', size: 'md' },
    { vi: 'Đêm sao Cô Tô',           en: 'Cô Tô stars',       year: '2023' },
    { vi: 'Hà Giang · Mã Pí Lèng',   en: 'Mã Pí Lèng',        year: '2024' },
    { vi: 'Hoa tam giác mạch',       en: 'Buckwheat bloom',   year: '2024' },
    { vi: 'Quan Lạn · bãi vắng',     en: 'Quan Lạn beach',    year: '2024' },
    { vi: 'Quan Lạn · chèo SUP',     en: 'Paddleboard',       year: '2024' },
    { vi: 'Cà phê sáng Hà Nội',      en: 'Hà Nội mornings',   year: '2025' },
    { vi: 'Hà Nội hôm nay',          en: 'Hà Nội today',      year: '2026', size: 'md' },
  ];

  /** 30 photo nodes — positions computed from a 6×5 grid + deterministic jitter
   *  so adjacent indices don't snap to a visible grid line. */
  readonly nodes: ConstNode[] = this.seeds.map((seed, i) => {
    const col = i % 6;
    const row = Math.floor(i / 6);
    // 6 columns spanning x ∈ [8, 92], 5 rows spanning y ∈ [12, 88]
    const baseX = 8 + col * 16.8;
    const baseY = 12 + row * 19;
    // Deterministic jitter via prime-modulo — looks scattered, repeats stably
    const jitterX = ((i * 7) % 9) - 4;
    const jitterY = ((i * 11) % 7) - 3;
    return {
      id: String(i + 1).padStart(2, '0'),
      x: Math.max(6, Math.min(94, baseX + jitterX)),
      y: Math.max(8, Math.min(92, baseY + jitterY)),
      rotate: ((i * 13) % 11) - 5,
      size: seed.size ?? 'sm',
      caption: { vi: seed.vi, en: seed.en },
      year: seed.year,
    };
  });

  /**
   * Curated edges. The timeline backbone (consecutive pairs) is generated
   * automatically with alternating curve direction so it flows like a ribbon.
   * Cross-links connect thematic clusters (place, mood, era).
   */
  private readonly links: ConstLink[] = [
    // Timeline backbone — every consecutive pair, alternating curve
    ...Array.from({ length: 29 }, (_, i): ConstLink => ({
      from: String(i + 1).padStart(2, '0'),
      to:   String(i + 2).padStart(2, '0'),
      curve: i % 2 === 0 ? -1 : 1,
    })),
    // Cross-links: connect anchor moments across eras
    { from: '01', to: '07', curve:  1.6 },  // Trung Sơn → Đồi chè
    { from: '05', to: '13', curve: -1.2 },  // Lớp 1 → Lớp chọn
    { from: '15', to: '17', curve:  1.2 },  // Phú Thọ → Hà Nội
    { from: '19', to: '23', curve: -1.5 },  // SN15 → Cô Tô
    { from: '23', to: '27', curve:  1.0 },  // Cô Tô → Quan Lạn
    { from: '25', to: '30', curve: -1.4 },  // Mã Pí Lèng → Hà Nội today
    { from: '01', to: '30', curve:  2.0 },  // Quê → hôm nay (full arc)
  ];

  readonly paths = computed(() => this.links.map(l => {
    const a = this.nodes.find(n => n.id === l.from)!;
    const b = this.nodes.find(n => n.id === l.to)!;
    const mx = (a.x + b.x) / 2;
    const my = (a.y + b.y) / 2;
    const dx = b.x - a.x;
    const dy = b.y - a.y;
    const len = Math.hypot(dx, dy) || 1;
    // Perpendicular offset for the bezier control point
    const nx = -dy / len;
    const ny = dx / len;
    const off = (l.curve ?? 1) * 8;
    const cx = mx + nx * off;
    const cy = my + ny * off;
    const d = `M ${a.x} ${a.y} Q ${cx} ${cy} ${b.x} ${b.y}`;
    return { key: `${l.from}-${l.to}`, from: l.from, to: l.to, d };
  }));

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

  isNeighbour(id: string): boolean { return this.neighbourMap().has(id); }

  isLinkActive(from: string, to: string): boolean {
    const id = this.active();
    return !!id && (from === id || to === id);
  }

  ngOnInit(): void {
    if (typeof window === 'undefined') return;
    const reduced = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;
    // Seed first node immediately so the SVG links light up on mount,
    // then tick to the next every CYCLE_MS while user is absent.
    this.active.set(this.nodes[0].id);
    this.cycleTimer = setInterval(
      () => this.advanceCycle(),
      ConstellationComponent.CYCLE_MS,
    );
  }

  ngOnDestroy(): void {
    if (this.cycleTimer) clearInterval(this.cycleTimer);
  }

  /** Advance auto-tour to next node — skipped while user pointer is inside. */
  private advanceCycle(): void {
    if (this.userPresent) return;
    const cur = this.active();
    const idx = cur ? this.nodes.findIndex(n => n.id === cur) : -1;
    const next = this.nodes[(idx + 1) % this.nodes.length];
    this.active.set(next.id);
  }

  onCanvasEnter(): void {
    this.userPresent = true;
  }
  onCanvasLeave(): void {
    this.userPresent = false;
    this.active.set(null);
  }
  onNodeEnter(id: string): void {
    this.userPresent = true;
    this.active.set(id);
  }
  onNodeBlur(): void {
    // Only clear on keyboard blur if pointer isn't holding the canvas open.
    if (!this.userPresent) this.active.set(null);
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
