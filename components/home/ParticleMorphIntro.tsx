'use client';

/**
 * ParticleMorphIntro — scroll-scrubbed homepage opening.
 *
 * Sequence (driven purely by scroll progress through a tall track,
 * never by a timer and never locking scroll):
 *   p = 0        black, empty screen, faint scattered particles
 *   p 0.04–0.46  particles gather into the A (sampled from /logo.png,
 *                so the shape is Sheriff's actual circuit-A mark)
 *   p 0.46–0.60  the A holds, centred, with a slow drift/breathing
 *   p 0.60–1     the A settles to the right of the hero headline,
 *                background transitions black -> light (or the dark
 *                theme ground), hero copy fades/rises in, nav returns
 *   p = 1        the live hero, unchanged copy, A resting beside it
 *
 * The hero card itself is passed as children and stays in normal flow
 * inside a sticky stage, so there is no duplicated headline for SEO
 * or screen readers. The tall track + black stage only exist while
 * `html.particle-intro` is set (see globals.css): the gate script in
 * app/page.js sets it pre-paint, this component sets it on SPA
 * navigation, and neither runs under prefers-reduced-motion, with a
 * URL hash (anchor jump), or without JS — in all of those cases the
 * hero is simply there, immediately.
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

declare global {
  interface Window {
    __particleIntroStarted?: boolean;
  }
}

interface Particle {
  /** scatter position (first screen) */
  sx: number;
  sy: number;
  /** normalised point on the A: nx 0..1 across, ny 0..aspect down */
  nx: number;
  ny: number;
  /** per-particle gather stagger, 0..1 */
  delay: number;
  /** drift phase */
  phase: number;
  /** current drawn position (lerped toward the scrub target) */
  x: number;
  y: number;
  placed: boolean;
}

interface Geometry {
  width: number;
  stageHeight: number;
  centreX: number;
  centreY: number;
  centreSize: number;
  settleX: number;
  settleY: number;
  settleSize: number;
  settleAlpha: number;
}

const clamp01 = (v: number) => Math.min(1, Math.max(0, v));
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOut = (t: number) =>
  t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2;
/** progress of p through the [a, b] window, eased */
const segment = (p: number, a: number, b: number) =>
  easeInOut(clamp01((p - a) / (b - a)));

/** Particle colours: logo cyan on black, deep teal once the ground
 *  is light (raw logo cyan is unreadable on white). */
const CYAN: [number, number, number] = [4, 254, 247];
const TEAL_DARK: [number, number, number] = [8, 145, 178];
const BG_BLACK: [number, number, number] = [0, 0, 0];
const BG_LIGHT: [number, number, number] = [248, 250, 252]; // slate-50
const BG_DARK: [number, number, number] = [10, 10, 10];

const mixRgb = (
  a: [number, number, number],
  b: [number, number, number],
  t: number,
): [number, number, number] => [
  Math.round(lerp(a[0], b[0], t)),
  Math.round(lerp(a[1], b[1], t)),
  Math.round(lerp(a[2], b[2], t)),
];

/**
 * Sample points from the alpha channel of /logo.png so the particles
 * form the real circuit-A mark. Falls back to a rendered letter "A"
 * if the image cannot be read.
 */
function sampleLogoPoints(): Promise<{ points: [number, number][]; aspect: number }> {
  return new Promise((resolve) => {
    const fallback = () => {
      const S = 256;
      const c = document.createElement('canvas');
      c.width = S;
      c.height = S;
      const g = c.getContext('2d');
      if (!g) return resolve({ points: [[0.5, 0.5]], aspect: 1 });
      g.font = `600 ${S * 0.82}px Urbanist, Inter, sans-serif`;
      g.textAlign = 'center';
      g.textBaseline = 'middle';
      g.fillStyle = '#fff';
      g.fillText('A', S / 2, S * 0.54);
      resolve(collectPoints(g, S, S));
    };

    const img = new Image();
    img.onload = () => {
      try {
        const S = 256;
        const c = document.createElement('canvas');
        c.width = S;
        c.height = S;
        const g = c.getContext('2d', { willReadFrequently: true });
        if (!g) return fallback();
        g.drawImage(img, 0, 0, S, S);
        const sampled = collectPoints(g, S, S);
        if (sampled.points.length < 80) return fallback();
        resolve(sampled);
      } catch {
        fallback();
      }
    };
    img.onerror = fallback;
    img.src = '/logo.png';
  });
}

function collectPoints(
  g: CanvasRenderingContext2D,
  w: number,
  h: number,
): { points: [number, number][]; aspect: number } {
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
  const points: [number, number][] = [];
  for (let y = minY; y <= maxY; y += 2) {
    for (let x = minX; x <= maxX; x += 2) {
      if (data[(y * w + x) * 4 + 3] > 140) {
        points.push([(x - minX) / bw, ((y - minY) / bw) as number]);
      }
    }
  }
  return { points, aspect: bh / bw };
}

export default function ParticleMorphIntro({
  isLight,
  children,
}: {
  isLight: boolean;
  children: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);
  const isLightRef = useRef(isLight);
  isLightRef.current = isLight;

  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const bg = bgRef.current;
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!track || !stage || !bg || !canvas || !hero) return;

    const reduced = window.matchMedia(
      '(prefers-reduced-motion: reduce)',
    ).matches;
    // Anchor jumps land on their section with the plain page; the
    // intro never intercepts them.
    if (reduced || window.location.hash) {
      document.documentElement.classList.remove(
        'particle-intro',
        'particle-hero-in',
      );
      return;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) {
      document.documentElement.classList.remove('particle-intro');
      return;
    }

    // Disarm the gate script's failsafe and (on SPA navigation, where
    // the gate script does not re-run) activate before paint.
    window.__particleIntroStarted = true;
    document.documentElement.classList.add('particle-intro');

    let disposed = false;
    let raf = 0;
    let running = false;
    let particles: Particle[] = [];
    let logoPoints: [number, number][] = [];
    let aspect = 0.86;
    let geometry: Geometry | null = null;
    let progress = 0;
    let heroInteractive: boolean | null = null;
    let navIn: boolean | null = null;

    const particleCount = () =>
      window.innerWidth < 768 ? 900 : window.innerWidth < 1440 ? 1700 : 2300;

    const buildParticles = () => {
      const count = particleCount();
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      particles = Array.from({ length: count }, () => {
        const pt =
          logoPoints.length > 0
            ? logoPoints[Math.floor(Math.random() * logoPoints.length)]
            : [0.5, 0.43];
        return {
          sx: Math.random() * vw,
          sy: Math.random() * vh,
          // small jitter so repeated samples do not stack exactly
          nx: pt[0] + (Math.random() - 0.5) * 0.006,
          ny: pt[1] + (Math.random() - 0.5) * 0.006,
          delay: Math.random(),
          phase: Math.random() * Math.PI * 2,
          x: 0,
          y: 0,
          placed: false,
        };
      });
    };

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const stageHeight = stage.offsetHeight;
      track.style.setProperty('--particle-stage-h', `${stageHeight}px`);

      const containerLeft = stage.getBoundingClientRect().left;
      const containerWidth = stage.offsetWidth;
      // Stage top padding mirrors main pt-20 + hero section pt-8/12,
      // so the settled hero sits exactly where the live hero sits.
      const padTop = vw >= 640 ? 128 : 112;

      let settleX: number;
      let settleY: number;
      let settleSize: number;
      let settleAlpha: number;
      if (vw >= 1440) {
        // Beside the headline: headline column is capped at 67% of
        // the card at this width, the A owns the right side.
        settleX = containerLeft + containerWidth * 0.8;
        settleY = padTop + 320;
        settleSize = Math.min(containerWidth * 0.34, 540);
        settleAlpha = 1;
      } else if (vw >= 1024) {
        // Settled A stays clearly visible right-side at every width
        // (Sheriff 16 Dec: faint watermark read as missing).
        settleX = containerLeft + containerWidth * 0.83;
        settleY = padTop + 200;
        settleSize = Math.min(containerWidth * 0.30, 400);
        settleAlpha = 0.95;
      } else {
        settleX = vw * 0.84;
        settleY = padTop + 90;
        settleSize = Math.min(vw * 0.46, 260);
        settleAlpha = 0.9;
      }

      geometry = {
        width: vw,
        stageHeight,
        centreX: vw / 2,
        centreY: vh * 0.5,
        centreSize: Math.min(vw * 0.84, vh * 0.8, 620),
        settleX,
        settleY,
        settleSize,
        settleAlpha,
      };

      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.floor(vw * dpr);
      canvas.height = Math.floor(stageHeight * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (particles.length !== particleCount()) buildParticles();
    };

    const readProgress = () => {
      const rect = track.getBoundingClientRect();
      const morph = rect.height - stage.offsetHeight;
      progress = morph > 0 ? clamp01(-rect.top / morph) : 1;
    };

    const draw = (time: number) => {
      if (!geometry) return;
      const p = progress;
      const light = isLightRef.current;

      const gather = segment(p, 0.04, 0.46);
      const settle = segment(p, 0.6, 0.98);
      const bgT = segment(p, 0.66, 1);
      const heroT = segment(p, 0.72, 1);

      const bgRgb = mixRgb(BG_BLACK, light ? BG_LIGHT : BG_DARK, bgT);
      bg.style.backgroundColor = `rgb(${bgRgb[0]},${bgRgb[1]},${bgRgb[2]})`;

      stage.style.setProperty('--particle-hero-opacity', heroT.toFixed(3));
      stage.style.setProperty(
        '--particle-hero-y',
        `${((1 - heroT) * 28).toFixed(1)}px`,
      );

      const interactive = p > 0.85;
      if (interactive !== heroInteractive) {
        heroInteractive = interactive;
        (hero as HTMLElement & { inert: boolean }).inert = !interactive;
      }
      const nav = p > 0.92;
      if (nav !== navIn) {
        navIn = nav;
        document.documentElement.classList.toggle('particle-hero-in', nav);
      }

      const cx = lerp(geometry.centreX, geometry.settleX, settle);
      const cy = lerp(geometry.centreY, geometry.settleY, settle);
      const idle = 1 - settle;
      const breathing = 1 + 0.015 * idle * Math.sin(time * 0.0006);
      const size =
        lerp(geometry.centreSize, geometry.settleSize, settle) * breathing;
      const globalAlpha = lerp(1, geometry.settleAlpha, settle);
      const dotRgb = mixRgb(CYAN, light ? TEAL_DARK : CYAN, bgT);
      const radiusScale = Math.min(1.15, Math.max(0.7, size / 460));

      ctx.clearRect(0, 0, geometry.width, geometry.stageHeight);
      for (const particle of particles) {
        const g = easeInOut(clamp01(gather * 1.35 - particle.delay * 0.35));
        const drift = (1.5 + 2.5 * g) * idle;
        const ax =
          cx +
          (particle.nx - 0.5) * size +
          Math.sin(time * 0.001 + particle.phase) * drift;
        const ay =
          cy +
          (particle.ny - aspect / 2) * size +
          Math.cos(time * 0.0008 + particle.phase * 1.7) * drift;
        const tx = lerp(particle.sx, ax, g);
        const ty = lerp(particle.sy, ay, g);
        if (!particle.placed) {
          particle.x = tx;
          particle.y = ty;
          particle.placed = true;
        } else {
          // Slight lag behind the scrub target keeps fast scrolls
          // fluid instead of rigid; settles in ~0.3s.
          particle.x += (tx - particle.x) * 0.22;
          particle.y += (ty - particle.y) * 0.22;
        }
        const alpha = lerp(0.08, 1, g) * globalAlpha;
        const radius = lerp(1.3, 2.6, g) * radiusScale * lerp(1, 1.25, settle);
        ctx.fillStyle = `rgba(${dotRgb[0]},${dotRgb[1]},${dotRgb[2]},${alpha.toFixed(3)})`;
        ctx.beginPath();
        ctx.arc(particle.x, particle.y, radius, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const loop = (time: number) => {
      if (disposed || !running) return;
      readProgress();
      draw(time);
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || disposed) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    // Only animate while the intro/hero stage is near the viewport.
    // Idle drift/breathing fade out with settle, so the resting A is still.
    const observer = new IntersectionObserver(
      (entries) => {
        if (entries.some((entry) => entry.isIntersecting)) start();
        else stop();
      },
      { rootMargin: '200px 0px' },
    );
    observer.observe(track);

    const onResize = () => {
      measure();
      readProgress();
      if (!running) draw(performance.now());
    };
    window.addEventListener('resize', onResize);
    // Stage height can settle after mount (fonts, badge image);
    // keep the track height and geometry in sync when it does.
    const stageObserver = new ResizeObserver(onResize);
    stageObserver.observe(stage);

    measure();
    readProgress();
    draw(performance.now());

    sampleLogoPoints().then(({ points, aspect: sampledAspect }) => {
      if (disposed) return;
      logoPoints = points;
      aspect = sampledAspect;
      buildParticles();
      measure();
      if (!running) draw(performance.now());
    });

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      stageObserver.disconnect();
      window.removeEventListener('resize', onResize);
      (hero as HTMLElement & { inert: boolean }).inert = false;
      document.documentElement.classList.remove(
        'particle-intro',
        'particle-hero-in',
      );
    };
    // Runs once on mount; theme changes are read through isLightRef.
  }, []);

  return (
    <div ref={trackRef} className="particle-track">
      <div ref={stageRef} className="particle-stage pb-12">
        <div ref={bgRef} className="particle-bg" aria-hidden="true" />
        <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
        <div ref={heroRef} className="particle-hero">
          {children}
        </div>
      </div>
    </div>
  );
}

/**
 * Stacking sections: each [data-home-stack] section sticks once its
 * bottom reaches the viewport bottom (top = 100vh - height, negative
 * for tall sections) and the next section slides over it with a
 * rounded, shadowed top edge. Tall content is never trapped: a
 * section only pins after it has fully scrolled through. Desktop
 * only; mobile and reduced-motion keep plain flow.
 */
export function HomeStackingSections() {
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-home-stack]'),
    );
    if (sections.length === 0) return;

    const wide = window.matchMedia('(min-width: 1024px)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');

    const clear = (el: HTMLElement) => {
      el.style.position = '';
      el.style.top = '';
      el.style.zIndex = '';
      el.style.borderTopLeftRadius = '';
      el.style.borderTopRightRadius = '';
      el.style.boxShadow = '';
    };

    const apply = () => {
      const on = wide.matches && !reduced.matches;
      sections.forEach((el, i) => {
        if (!on) {
          clear(el);
          return;
        }
        el.style.position = 'sticky';
        el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
        el.style.zIndex = String(i + 1);
        if (i > 0) {
          el.style.borderTopLeftRadius = '2.5rem';
          el.style.borderTopRightRadius = '2.5rem';
          el.style.boxShadow = '0 -16px 40px rgb(2 6 23 / 0.10)';
        }
      });
    };

    apply();
    // Heights settle as fonts/images/lazy tools load; recompute the
    // pin offset whenever a section actually changes height.
    const resizeObserver = new ResizeObserver(apply);
    sections.forEach((el) => resizeObserver.observe(el));
    window.addEventListener('resize', apply);
    wide.addEventListener('change', apply);
    reduced.addEventListener('change', apply);

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', apply);
      wide.removeEventListener('change', apply);
      reduced.removeEventListener('change', apply);
      sections.forEach(clear);
    };
  }, []);

  return null;
}
