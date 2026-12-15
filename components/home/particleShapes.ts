/**
 * particleShapes — shared engine primitives for the homepage particle
 * morphs (intro A + per-section glyphs). Pure math + logo sampling,
 * no React. All shape points are normalised interleaved [x, y, ...]
 * in a 0..1 square (the logo A keeps its aspect, centred vertically).
 */

export type ParticleShapeName =
  | 'a'
  | 'ring'
  | 'bolt'
  | 'bars'
  | 'path'
  | 'ring-check'
  | 'page-lines';

export const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
export const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
export const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
/** progress of p through the [a, b] window, eased */
export const segment = (p: number, a: number, b: number) =>
  easeInOut(clamp01((p - a) / (b - a)));

/** Deterministic RNG so QA screenshots are repeatable run to run. */
export function mulberry32(seed: number) {
  let a = seed >>> 0;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/**
 * Drawing batches particles into 8 alpha buckets (one path + fill per
 * bucket per frame). Bucket 0 is exactly the scatter alpha ceiling
 * (0.04 — the opening screen reads empty) and bucket 7 is full 1.0
 * (the settled A is never a watermark).
 */
export const ALPHA_BUCKETS = [0.04, 0.18, 0.32, 0.46, 0.6, 0.74, 0.88, 1];
export function alphaBucket(alpha: number): number {
  let best = 0;
  let bestDist = Infinity;
  for (let i = 0; i < ALPHA_BUCKETS.length; i++) {
    const d = Math.abs(ALPHA_BUCKETS[i] - alpha);
    if (d < bestDist) {
      bestDist = d;
      best = i;
    }
  }
  return best;
}

/** Particle colours: logo cyan on black/dark, deep teal on light
 *  ground (raw logo cyan is unreadable on white). */
export const CYAN: [number, number, number] = [4, 254, 247];
export const TEAL_DARK: [number, number, number] = [8, 145, 178];

export function isDarkTheme(): boolean {
  return document.documentElement.classList.contains('dark');
}

/**
 * Explicit opt-in: ?particle=1 forces the intro, section morphs and
 * stacking even under prefers-reduced-motion or with a URL hash, so
 * the experience can be verified on any machine. Without it, reduced
 * motion and anchor jumps still get the plain hero immediately.
 */
export function forceParticleIntro(): boolean {
  return new URLSearchParams(window.location.search).get('particle') === '1';
}

/**
 * Data-saver / 2G never disables the intro: Chrome's effectiveType is
 * an RTT estimate and can read "2g" on an ordinary slow link, which
 * silently removed the whole opening for real visitors (16 Dec 2026
 * live report). A slow connection only shrinks the particle budget.
 */
export function connectionIsSlow(): boolean {
  const conn = (
    navigator as Navigator & {
      connection?: { saveData?: boolean; effectiveType?: string };
    }
  ).connection;
  if (!conn) return false;
  return Boolean(
    conn.saveData || /(^|-)2g$/.test(conn.effectiveType ?? ''),
  );
}

export function reducedMotion(): boolean {
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

/**
 * Particle budget: 60% on low-core devices (architecture §6.1),
 * halved again on data-saver / 2G connections. The intro always
 * runs; only its density adapts.
 */
export function particleBudget(base: number): number {
  let budget = base;
  if ((navigator.hardwareConcurrency || 8) <= 4) budget *= 0.6;
  if (connectionIsSlow()) budget *= 0.5;
  return Math.round(budget);
}

/* ------------------------------------------------------------------ */
/* Parametric shapes                                                   */
/* ------------------------------------------------------------------ */

type Seg = [number, number, number, number, number?]; // x1 y1 x2 y2 weight?

function sampleSegments(
  segs: Seg[],
  count: number,
  rng: () => number,
  out: Float32Array,
  offset: number,
): void {
  const weights = segs.map(
    ([x1, y1, x2, y2, w]) => Math.hypot(x2 - x1, y2 - y1) * (w ?? 1),
  );
  const total = weights.reduce((s, w) => s + w, 0) || 1;
  let written = 0;
  segs.forEach(([x1, y1, x2, y2], si) => {
    const n =
      si === segs.length - 1
        ? count - written
        : Math.round((weights[si] / total) * count);
    for (let i = 0; i < n && written < count; i++, written++) {
      const t = (i + 0.5) / Math.max(1, n);
      out[(offset + written) * 2] =
        lerp(x1, x2, t) + (rng() - 0.5) * 0.008;
      out[(offset + written) * 2 + 1] =
        lerp(y1, y2, t) + (rng() - 0.5) * 0.008;
    }
  });
}

function sampleCircle(
  cx: number,
  cy: number,
  r: number,
  count: number,
  rng: () => number,
  out: Float32Array,
  offset: number,
): void {
  const start = rng() * Math.PI * 2;
  for (let i = 0; i < count; i++) {
    const a = start + (i / Math.max(1, count)) * Math.PI * 2;
    const rr = r + (rng() - 0.5) * 0.008;
    out[(offset + i) * 2] = cx + Math.cos(a) * rr;
    out[(offset + i) * 2 + 1] = cy + Math.sin(a) * rr;
  }
}

const SHAPE_SEEDS: Record<ParticleShapeName, number> = {
  a: 0xa17a5,
  ring: 0x1216,
  bolt: 0xb017,
  bars: 0xba25,
  path: 0x9a74,
  'ring-check': 0xc4ec,
  'page-lines': 0x9a6e,
};

/**
 * Normalised points for one section glyph. Same particle identity
 * morphs between consecutive shapes, so every generator returns
 * exactly `count` points in a stable, seeded order.
 */
export function shapePoints(
  name: ParticleShapeName,
  count: number,
): Float32Array {
  const out = new Float32Array(count * 2);
  const rng = mulberry32(SHAPE_SEEDS[name]);
  switch (name) {
    case 'a':
      // Parametric fallback; replaced by the sampled logo A when it
      // loads (see sampleLogoPoints), so there is never a blob.
      sampleSegments(
        [
          [0.18, 0.9, 0.5, 0.1],
          [0.5, 0.1, 0.82, 0.9],
          [0.33, 0.63, 0.67, 0.63],
        ],
        count,
        rng,
        out,
        0,
      );
      break;
    case 'ring': {
      const main = Math.round(count * 0.82);
      sampleCircle(0.48, 0.52, 0.36, main, rng, out, 0);
      sampleCircle(0.83, 0.22, 0.07, count - main, rng, out, main);
      break;
    }
    case 'bolt': {
      const pts: [number, number][] = [
        [0.57, 0.05],
        [0.27, 0.55],
        [0.45, 0.55],
        [0.37, 0.95],
        [0.74, 0.4],
        [0.54, 0.4],
      ];
      const segs: Seg[] = pts.map(([x, y], i) => {
        const [nx, ny] = pts[(i + 1) % pts.length];
        return [x, y, nx, ny];
      });
      sampleSegments(segs, count, rng, out, 0);
      break;
    }
    case 'bars': {
      const heights = [0.28, 0.45, 0.63, 0.82];
      const segs: Seg[] = [];
      heights.forEach((h, i) => {
        const cx = 0.2 + i * 0.2;
        const half = 0.055;
        const base = 0.9;
        const top = base - h;
        segs.push(
          [cx - half, base, cx - half, top],
          [cx - half, top, cx + half, top],
          [cx + half, top, cx + half, base],
          [cx, base, cx, top, 0.6],
        );
      });
      sampleSegments(segs, count, rng, out, 0);
      break;
    }
    case 'path': {
      const corners: [number, number][] = [
        [0.12, 0.84],
        [0.34, 0.84],
        [0.34, 0.61],
        [0.56, 0.61],
        [0.56, 0.38],
        [0.84, 0.38],
      ];
      const lineCount = Math.round(count * 0.68);
      const segs: Seg[] = corners
        .slice(0, -1)
        .map(([x, y], i) => [x, y, corners[i + 1][0], corners[i + 1][1]]);
      sampleSegments(segs, lineCount, rng, out, 0);
      const nodeTotal = count - lineCount;
      const nodes = [corners[0], corners[2], corners[4], corners[5]];
      nodes.forEach(([x, y], i) => {
        const n =
          i === nodes.length - 1
            ? nodeTotal - Math.floor(nodeTotal / nodes.length) * i
            : Math.floor(nodeTotal / nodes.length);
        sampleCircle(
          x,
          y,
          0.045,
          n,
          rng,
          out,
          lineCount + Math.floor(nodeTotal / nodes.length) * i,
        );
      });
      break;
    }
    case 'ring-check': {
      const ring = Math.round(count * 0.62);
      sampleCircle(0.5, 0.5, 0.37, ring, rng, out, 0);
      sampleSegments(
        [
          [0.32, 0.52, 0.46, 0.67],
          [0.46, 0.67, 0.71, 0.33],
        ],
        count - ring,
        rng,
        out,
        ring,
      );
      break;
    }
    case 'page-lines': {
      const lineEnds = [0.82, 0.74, 0.82, 0.6, 0.7];
      const segs: Seg[] = lineEnds.map((end, i) => [
        0.2,
        0.24 + i * 0.14,
        end,
        0.24 + i * 0.14,
      ]);
      // Page outline, weighted quieter than the lines themselves.
      segs.push(
        [0.12, 0.1, 0.88, 0.1, 0.45],
        [0.88, 0.1, 0.88, 0.9, 0.45],
        [0.88, 0.9, 0.12, 0.9, 0.45],
        [0.12, 0.9, 0.12, 0.1, 0.45],
      );
      sampleSegments(segs, count, rng, out, 0);
      break;
    }
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* Logo A sampling                                                     */
/* ------------------------------------------------------------------ */

export interface LogoPoints {
  /** Interleaved normalised points: x 0..1, y 0..aspect. */
  points: Float32Array;
  aspect: number;
}

function collectLogoPoints(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
): LogoPoints {
  const data = g.getImageData(0, 0, w, h).data;
  let minX = w;
  let minY = h;
  let maxX = 0;
  let maxY = 0;
  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
        if (y < minY) minY = y;
        if (y > maxY) maxY = y;
      }
    }
  }
  const bw = Math.max(1, maxX - minX);
  const bh = Math.max(1, maxY - minY);
  // Step-3 grid at native 512: ~2,900 candidates, enough to draw the
  // largest particle count without replacement (no stacked dupes).
  const candidates: number[] = [];
  for (let y = minY; y <= maxY; y += 3) {
    for (let x = minX; x <= maxX; x += 3) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        candidates.push((x - minX) / bw, (y - minY) / bw);
      }
    }
  }
  // Seeded shuffle: taking the first N is a without-replacement draw
  // that is identical on every load, so QA screenshots repeat.
  const rng = mulberry32(0xa17a5);
  const order = new Uint32Array(candidates.length / 2);
  for (let i = 0; i < order.length; i++) order[i] = i;
  for (let i = order.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = order[i];
    order[i] = order[j];
    order[j] = tmp;
  }
  const points = new Float32Array(candidates.length);
  for (let i = 0; i < order.length; i++) {
    points[i * 2] = candidates[order[i] * 2];
    points[i * 2 + 1] = candidates[order[i] * 2 + 1];
  }
  return { points, aspect: bh / bw };
}

let logoPromise: Promise<LogoPoints> | null = null;

/**
 * Sample Sheriff's actual circuit-A mark from /logo.png alpha.
 * Cached across the intro and the finale bookend. Falls back to a
 * rendered letter "A" if the image cannot be read.
 */
export function sampleLogoPoints(): Promise<LogoPoints> {
  if (logoPromise) return logoPromise;
  logoPromise = new Promise((resolve) => {
    const fallback = () => {
      const S = 512;
      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      const g = c.getContext('2d', { willReadFrequently: true });
      if (!g) {
        resolve({ points: new Float32Array([0.5, 0.43]), aspect: 0.86 });
        return;
      }
      g.font = `600 ${S * 0.82}px Urbanist, Inter, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#fff';
      g.fillText('A', S / 2, S * 0.54);
      resolve(collectLogoPoints(g, S, S));
    };

    const img = new Image();
    img.onload = () => {
      try {
        const S = 512;
        const c = document.createElement('canvas');
        c.width = S;
        c.height = S;
        const g = c.getContext('2d', { willReadFrequently: true });
        if (!g) return fallback();
        g.drawImage(img, 0, 0, S, S);
        const sampled = collectLogoPoints(g, S, S);
        if (sampled.points.length < 160) return fallback();
        resolve(sampled);
      } catch {
        fallback();
      }
    };
    img.onerror = fallback;
    img.src = '/logo.png';
  });
  return logoPromise;
}

/**
 * Write logo-A targets for `count` particles into `out` (interleaved,
 * square-normalised: y centred using the logo aspect), jittered
 * ±0.004 with a seeded RNG. Draws without replacement while
 * candidates last.
 */
export function logoTargets(
  logo: LogoPoints,
  count: number,
  out: Float32Array,
): void {
  const rng = mulberry32(0x5eed);
  const available = logo.points.length / 2;
  for (let i = 0; i < count; i++) {
    const idx = i % available;
    out[i * 2] =
      logo.points[idx * 2] + (rng() - 0.5) * 0.008;
    out[i * 2 + 1] =
      0.5 +
      (logo.points[idx * 2 + 1] - logo.aspect / 2) +
      (rng() - 0.5) * 0.008;
  }
}
