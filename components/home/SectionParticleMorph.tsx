'use client';

/**
 * SectionParticleMorph — per-section particle glyph for the stacking
 * homepage sections (architecture §6.3). One small canvas per section,
 * top-right in the header whitespace, behind the content container.
 * The same particle identity morphs from the previous section's shape
 * into this section's shape as the section enters:
 *   case-study orbit ring -> speed-to-lead bolt -> roi bars ->
 *   process stepped path -> audit ring+check -> dispatches page
 *   lines -> finale A (bookend, sampled from the logo).
 * Progress q is a pure function of scrollY over cached geometry, so
 * it reverses on scroll-up. Runs for every visitor, reduced-motion
 * included (Sheriff, 16 Dec); no JS: no canvas, section is plain.
 * Decorative only: aria-hidden, no text.
 */

import { useEffect, useRef, useSyncExternalStore } from 'react';
import {
  ALPHA_BUCKETS,
  CYAN,
  TEAL_DARK,
  alphaBucket,
  clamp01,
  easeInOut,
  isDarkTheme,
  lerp,
  logoTargets,
  mulberry32,
  particleBudget,
  sampleLogoPoints,
  shapePoints,
  type ParticleShapeName,
} from './particleShapes';

export default function SectionParticleMorph({
  shape,
  prevShape,
  className = '',
}: {
  shape: ParticleShapeName;
  prevShape: ParticleShapeName;
  className?: string;
}) {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  // No canvas in server HTML; on the client the glyph always runs
  // (default for every visitor, Sheriff 16 Dec). The plain section
  // is the no-JS fallback, identical content either way.
  const enabled = useSyncExternalStore(
    () => () => {},
    () => true,
    () => false,
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!enabled || !canvas) return;
    const section = canvas.parentElement;
    if (!section) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let disposed = false;
    let raf = 0;
    let running = false;
    let intersecting = false;
    let dark = isDarkTheme();

    // Particle state in typed arrays; no per-frame allocation.
    let count = 0;
    let prevXY: Float32Array = new Float32Array(0);
    let currXY: Float32Array = new Float32Array(0);
    let delay: Float32Array = new Float32Array(0);
    let posX: Float32Array = new Float32Array(0);
    let posY: Float32Array = new Float32Array(0);
    let bucketOf: Uint8Array = new Uint8Array(0);
    let placed = false;

    // Cached geometry; rAF reads only scrollY and these numbers.
    let size = 0; // canvas CSS px (square)
    let sectionDocTop = 0;
    let viewportH = window.innerHeight;

    const buildParticles = () => {
      const base = window.innerWidth < 768 ? 380 : 650;
      count = particleBudget(base);
      prevXY = shapePoints(prevShape, count);
      currXY = shapePoints(shape, count);
      delay = new Float32Array(count);
      const rng = mulberry32(0x5ec7);
      for (let i = 0; i < count; i++) delay[i] = rng();
      posX = new Float32Array(count);
      posY = new Float32Array(count);
      bucketOf = new Uint8Array(count);
      placed = false;
      // The A (hero hand-off / finale bookend) is the real logo mark
      // once it loads; until then the parametric A stands in, so the
      // morph never collapses to a blob.
      if (shape === 'a' || prevShape === 'a') {
        sampleLogoPoints().then((logo) => {
          if (disposed) return;
          if (shape === 'a') logoTargets(logo, count, currXY);
          if (prevShape === 'a') logoTargets(logo, count, prevXY);
          draw();
          start();
        });
      }
    };

    const measure = () => {
      viewportH = window.innerHeight;
      size = canvas.clientWidth;
      // Natural-flow document top via the offset chain: unaffected
      // by the section's sticky pin, unlike getBoundingClientRect.
      let top = 0;
      let el: HTMLElement | null = section;
      while (el) {
        top += el.offsetTop;
        el = el.offsetParent as HTMLElement | null;
      }
      sectionDocTop = top;
      const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      canvas.width = Math.max(1, Math.floor(size * dpr));
      canvas.height = Math.max(1, Math.floor(size * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      const base = window.innerWidth < 768 ? 380 : 650;
      if (count !== particleBudget(base)) buildParticles();
    };

    /** Morph progress: 0 as the section top hits the viewport
     *  bottom, 1 after travelling 90% of a viewport height. */
    const progress = () =>
      clamp01(
        (viewportH - (sectionDocTop - window.scrollY)) / (0.9 * viewportH),
      );

    const draw = (): number => {
      if (!size || count === 0) return 0;
      const q = progress();
      const rgb = dark ? CYAN : TEAL_DARK;
      const pad = size * 0.06;
      const span = size - pad * 2;
      ctx.clearRect(0, 0, size, size);

      let maxDelta = 0;
      for (let i = 0; i < count; i++) {
        const g = easeInOut(clamp01(q * 1.35 - delay[i] * 0.35));
        const tx = pad + lerp(prevXY[i * 2], currXY[i * 2], g) * span;
        const ty =
          pad + lerp(prevXY[i * 2 + 1], currXY[i * 2 + 1], g) * span;
        if (!placed) {
          posX[i] = tx;
          posY[i] = ty;
        } else {
          const dx = (tx - posX[i]) * 0.22;
          const dy = (ty - posY[i]) * 0.22;
          posX[i] += dx;
          posY[i] += dy;
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          if (d > maxDelta) maxDelta = d;
        }
        // Bucket alphas scaled by 0.85 so settled is exactly 0.85.
        bucketOf[i] = alphaBucket(lerp(0.25, 0.85, g) / 0.85);
      }
      placed = true;
      // One path + fill per alpha bucket (8 fills per frame max).
      for (let b = 0; b < ALPHA_BUCKETS.length; b++) {
        ctx.fillStyle = `rgba(${rgb[0]},${rgb[1]},${rgb[2]},${(ALPHA_BUCKETS[b] * 0.85).toFixed(3)})`;
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < count; i++) {
          if (bucketOf[i] !== b) continue;
          any = true;
          ctx.moveTo(posX[i] + 1.9, posY[i]);
          ctx.arc(posX[i], posY[i], 1.9, 0, Math.PI * 2);
        }
        if (any) ctx.fill();
      }
      return maxDelta;
    };

    const loop = () => {
      if (disposed || !running) return;
      const q = progress();
      const maxDelta = draw();
      // Idle stop: settled at either end and positions converged.
      if ((q === 0 || q === 1) && maxDelta < 0.05) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(loop);
    };
    const start = () => {
      if (running || disposed || !intersecting) return;
      running = true;
      raf = requestAnimationFrame(loop);
    };
    const stop = () => {
      running = false;
      cancelAnimationFrame(raf);
    };

    const observer = new IntersectionObserver(
      (entries) => {
        intersecting = entries.some((entry) => entry.isIntersecting);
        if (intersecting) start();
        else stop();
      },
      { rootMargin: '25% 0px' },
    );
    observer.observe(canvas);

    const onScroll = () => start();
    const onResize = () => {
      measure();
      draw();
      start();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    const resizeObserver = new ResizeObserver(onResize);
    resizeObserver.observe(section);

    const themeObserver = new MutationObserver(() => {
      const next = isDarkTheme();
      if (next !== dark) {
        dark = next;
        draw();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    buildParticles();
    measure();
    draw();

    return () => {
      disposed = true;
      stop();
      observer.disconnect();
      resizeObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
    };
  }, [enabled, shape, prevShape]);

  if (!enabled) return null;
  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`particle-section-morph ${className}`}
    />
  );
}
