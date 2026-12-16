'use client';

/**
 * ParticleMorphIntro — autoplay homepage opening (Sheriff, 16 Dec:
 * no repeated scrolling; the motion happens on its own).
 *
 * Sequence (time-driven, ~3.4s; one scroll gesture fast-forwards
 * to the hero in ~0.65s, skip controls jump straight there):
 *   p = 0        scattered cyan particles on black, visible at once
 *   p 0.04–0.46  particles gather into the A (sampled from /logo.png,
 *                so the shape is Sheriff's actual circuit-A mark)
 *   p 0.46–0.60  the A holds, centred, with a slow drift/breathing
 *   p 0.60–1     the A settles right of the hero headline (>=768px;
 *                below 768px smaller, in the card's top-right beside
 *                the trust badges), lowered to align with the hero
 *                container, at full alpha at
 *                every width, background transitions black -> theme
 *                ground; on desktop the hero copy fades/rises in
 *                and nav returns, while below 1024px the hero and
 *                nav are visible/tappable from the first frame and
 *                the particles morph around them (fix 2 paint
 *                decoupling — gating the hero floored mobile LCP
 *                above 2.5s)
 *   p = 1        the live hero, unchanged copy, A resting beside it;
 *                the tall track collapses to the stage height so
 *                normal scrolling into the stacking sections has
 *                no dead travel
 *
 * The hero card itself is passed as children and stays in normal flow
 * inside a sticky stage, so there is no duplicated headline for SEO
 * or screen readers. The tall track + black stage only exist while
 * `html.particle-intro` is set (see globals.css): the gate script in
 * app/page.js sets it pre-paint and this component sets it on SPA
 * navigation. The sequence is the default for every visitor on the
 * plain URL, reduced-motion preference included (Sheriff, 16 Dec);
 * accessibility is preserved by tap/key skip (click, tap, Escape,
 * Enter or Tab jumps straight to the settled hero) and by URL
 * hashes, which still land on the plain hero immediately, as does
 * no-JS. ?particle=1 forces the intro past a hash. Connection
 * speed never gates
 * it (Chrome effectiveType is an RTT estimate that can read 2g on
 * a slow link); saveData/2G only shrinks the particle budget.
 *
 * Engine (architecture §6.4): typed-array particle state, geometry
 * cached in measure() (rAF reads only scrollY), 8 alpha-bucket batched
 * fills, DPR capped at 1.5 and backing store at ~3.5M px, rAF idles
 * once settled/converged, theme read from the html `dark` class.
 */

import {
  useEffect,
  useLayoutEffect,
  useRef,
  type ReactNode,
} from 'react';
import {
  ALPHA_BUCKETS,
  CYAN,
  TEAL_DARK,
  alphaBucket,
  clamp01,
  easeInOut,
  forceParticleIntro,
  isDarkTheme,
  lerp,
  logoTargets,
  mulberry32,
  particleBudget,
  sampleLogoPoints,
  segment,
  shapePoints,
} from './particleShapes';

const useIsoLayoutEffect =
  typeof window !== 'undefined' ? useLayoutEffect : useEffect;

declare global {
  interface Window {
    __particleIntroStarted?: boolean;
  }
}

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

interface Geometry {
  width: number;
  stageHeight: number;
  trackDocTop: number;
  travel: number;
  centreX: number;
  centreY: number;
  centreSize: number;
  settleX: number;
  settleY: number;
  settleSize: number;
}

export default function ParticleMorphIntro({
  children,
}: {
  /** Kept for call-site compatibility; theme is read from the html
   *  `dark` class so a pre-mount default cannot flash (risk R6). */
  isLight?: boolean;
  children: ReactNode;
}) {
  const trackRef = useRef<HTMLDivElement>(null);
  const stageRef = useRef<HTMLDivElement>(null);
  const bgRef = useRef<HTMLDivElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const heroRef = useRef<HTMLDivElement>(null);

  useIsoLayoutEffect(() => {
    const track = trackRef.current;
    const stage = stageRef.current;
    const bg = bgRef.current;
    const canvas = canvasRef.current;
    const hero = heroRef.current;
    if (!track || !stage || !bg || !canvas || !hero) return;

    // Plain hero immediately on an anchor jump — unless
    // ?particle=1 explicitly forces the intro. Reduced-motion
    // preference does not gate the sequence (Sheriff, 16 Dec).
    if (!forceParticleIntro() && window.location.hash) {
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
    let intersecting = false;
    let dark = isDarkTheme();
    let geometry: Geometry | null = null;
    let heroInteractive: boolean | null = null;
    let navIn: boolean | null = null;
    // Autoplay state: intro runs on a clock from mount; a scroll
    // gesture fast-forwards it; `done` collapses the tall track.
    let introStart = 0;
    let lastDraw = 0;
    let done = false;
    let ffStart = 0;
    let ffFrom = 0;

    // Particle state in typed arrays; no per-frame allocation.
    let count = 0;
    let scatterXY: Float32Array = new Float32Array(0);
    let targetXY: Float32Array = new Float32Array(0); // normalised A points
    let delay: Float32Array = new Float32Array(0);
    let phase: Float32Array = new Float32Array(0);
    let posX: Float32Array = new Float32Array(0);
    let posY: Float32Array = new Float32Array(0);
    let bucketOf: Uint8Array = new Uint8Array(0);
    let radiusOf: Float32Array = new Float32Array(0);
    let placed = false;
    let logoLoaded = false;

    const baseCount = () =>
      window.innerWidth < 768 ? 900 : window.innerWidth < 1440 ? 1700 : 2300;

    const buildParticles = () => {
      count = particleBudget(baseCount());
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      // Seeded scatter/stagger: identical opening on every load.
      const rng = mulberry32(0x0dd5);
      scatterXY = new Float32Array(count * 2);
      delay = new Float32Array(count);
      phase = new Float32Array(count);
      for (let i = 0; i < count; i++) {
        scatterXY[i * 2] = rng() * vw;
        scatterXY[i * 2 + 1] = rng() * vh;
        delay[i] = rng();
        phase[i] = rng() * Math.PI * 2;
      }
      // Parametric A until the logo sample lands, then the real
      // circuit mark — a fast scroller never sees a centre blob.
      targetXY = shapePoints('a', count);
      if (logoLoaded) {
        sampleLogoPoints().then((logo) => {
          if (!disposed) logoTargets(logo, count, targetXY);
        });
      }
      posX = new Float32Array(count);
      posY = new Float32Array(count);
      bucketOf = new Uint8Array(count);
      radiusOf = new Float32Array(count);
      placed = false;
    };

    /** Offset of an element within the stage, via the offset chain
     *  (immune to the hero's reveal transform). */
    const offsetWithinStage = (el: HTMLElement) => {
      let x = 0;
      let y = 0;
      let node: HTMLElement | null = el;
      while (node && node !== stage) {
        x += node.offsetLeft;
        y += node.offsetTop;
        node = node.offsetParent as HTMLElement | null;
      }
      return { x, y };
    };

    const measure = () => {
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const stageHeight = stage.offsetHeight;
      track.style.setProperty('--particle-stage-h', `${stageHeight}px`);
      if (done) track.style.height = `${stageHeight}px`;

      const stageRect = stage.getBoundingClientRect();
      const containerLeft = stageRect.left;
      const containerWidth = stage.offsetWidth;

      // Settled A sits beside the headline block, measured from the
      // real headline — never hardcoded padding offsets. At >=768px
      // the headline is capped at 68% in intro mode (globals.css),
      // so the right column is clear; size is additionally clamped
      // so the A's left edge never crosses the headline's right
      // edge. Below 768px the headline is full width and the A
      // settles in the card's top-right instead (branch below).
      const headline = hero.querySelector<HTMLElement>('.particle-headline');
      let headlineRight = containerLeft + containerWidth * 0.68;
      // Settled A sits a bit lower than the headline's optical
      // centre so it aligns with the hero container (Sheriff,
      // 16 Dec): +48px desktop, +36px below 1024px.
      const settleDrop = vw >= 1024 ? 48 : 36;
      let settleY = vh * 0.42 + settleDrop;
      if (headline) {
        const off = offsetWithinStage(headline);
        headlineRight = containerLeft + off.x + headline.offsetWidth;
        settleY = off.y + headline.offsetHeight * 0.4 + settleDrop;
      }

      let settleX: number;
      let settleSize: number;
      if (vw >= 1440) {
        settleX = containerLeft + containerWidth * 0.8;
        settleSize = Math.min(containerWidth * 0.34, 540);
      } else if (vw >= 1024) {
        settleX = containerLeft + containerWidth * 0.83;
        settleSize = Math.min(containerWidth * 0.3, 400);
      } else if (vw >= 768) {
        settleX = vw * 0.82;
        settleSize = Math.min(vw * 0.36, 190);
      } else {
        // Mobile (fix 1, 16 Dec): headline runs full width, so the
        // settled A sits smaller in the card's top-right beside the
        // trust badges (globals.css reserves that corner), clamped
        // fully inside the card at 360/390/711.
        settleSize = vw < 640 ? Math.min(112, vw * 0.31) : 128;
        settleX = containerLeft + containerWidth - 20 - settleSize / 2;
        const trust = hero.querySelector<HTMLElement>('.particle-trust-row');
        if (trust) {
          const off = offsetWithinStage(trust);
          settleY = off.y + trust.offsetHeight / 2;
        }
      }
      if (vw >= 768) {
        const maxBySpace =
          2 * Math.min(settleX - (headlineRight + 12), vw - 12 - settleX);
        if (maxBySpace > 0) settleSize = Math.min(settleSize, maxBySpace);
      }

      geometry = {
        width: vw,
        stageHeight,
        trackDocTop: track.getBoundingClientRect().top + window.scrollY,
        travel: Math.max(1, track.offsetHeight - stageHeight),
        centreX: vw / 2,
        centreY: vh * 0.5,
        centreSize: Math.min(vw * 0.84, vh * 0.8, 620),
        settleX,
        settleY,
        settleSize,
      };

      // DPR cap 1.5, backing store capped at ~3.5M px (the stage is
      // taller than the viewport on mobile).
      let dpr = Math.min(window.devicePixelRatio || 1, 1.5);
      const backing = vw * dpr * (stageHeight * dpr);
      if (backing > 3_500_000) dpr *= Math.sqrt(3_500_000 / backing);
      canvas.width = Math.max(1, Math.floor(vw * dpr));
      canvas.height = Math.max(1, Math.floor(stageHeight * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      if (count !== particleBudget(baseCount())) buildParticles();
    };

    // Autoplay timeline (ms from mount): scattered particles are
    // visible immediately, gather into the A by ~1.7s, hold to
    // ~2.2s, settle into the hero by ~3.4s. Deliberate, not
    // rushed, and bounded — unlike the old scroll-scrub, the hero
    // (and its LCP headline) always arrives.
    const timeProgress = (now: number) => {
      if (!introStart) return 0;
      const t = now - introStart;
      if (t < 200) return lerp(0, 0.04, t / 200);
      if (t < 1700) return lerp(0.04, 0.46, (t - 200) / 1500);
      if (t < 2200) return lerp(0.46, 0.6, (t - 1700) / 500);
      if (t < 3400) return lerp(0.6, 1, (t - 2200) / 1200);
      return 1;
    };

    const progress = (now: number = performance.now()) => {
      if (done) return 1;
      if (!geometry) return 0;
      if (ffStart) {
        const t = clamp01((now - ffStart) / 650);
        return lerp(ffFrom, 1, easeInOut(t));
      }
      const scrollP = clamp01(
        (window.scrollY - geometry.trackDocTop) / geometry.travel,
      );
      return Math.max(timeProgress(now), scrollP);
    };

    /** Intro finished: collapse the tall track to the stage so
     *  scrolling on into the stacking sections is normal, and land
     *  the visitor on the settled hero. */
    const finishIntro = () => {
      if (done || !geometry) return;
      done = true;
      const travel = geometry.travel;
      const trackEnd = geometry.trackDocTop + travel;
      track.style.height = `${geometry.stageHeight}px`;
      // Land on the hero if the visitor is still inside the track;
      // if they are already beyond it (scroll restoration, End
      // key, scrollbar drag), compensate for the collapsed travel
      // so the content they are reading does not move.
      if (window.scrollY > Math.max(0, geometry.trackDocTop) + 4) {
        window.scrollTo({
          top:
            window.scrollY <= trackEnd
              ? Math.max(0, geometry.trackDocTop)
              : window.scrollY - travel,
          behavior: 'instant' as ScrollBehavior,
        });
      }
      // Section glyphs cache their document position at mount;
      // the collapse shifts every section up by the travel, so
      // force a re-measure or every morph runs a section late.
      window.dispatchEvent(new Event('resize'));
      // Intro gestures are done: drop the non-passive listeners
      // so scrolling keeps its compositor fast path.
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
    };

    /** One scroll gesture takes the visitor through to the hero. */
    const fastForward = () => {
      if (done || ffStart) return;
      ffFrom = progress();
      ffStart = performance.now();
      start();
    };

    /** Draw one frame; returns max position delta for idle-stop. */
    const draw = (time: number): number => {
      if (!geometry) return 0;
      const p = progress(time);
      const gather = segment(p, 0.04, 0.46);
      const settle = segment(p, 0.6, 0.98);
      const bgT = segment(p, 0.66, 1);
      const heroT = segment(p, 0.72, 1);

      const bgRgb = mixRgb(BG_BLACK, dark ? BG_DARK : BG_LIGHT, bgT);
      bg.style.backgroundColor = `rgb(${bgRgb[0]},${bgRgb[1]},${bgRgb[2]})`;
      stage.style.setProperty('--particle-hero-opacity', heroT.toFixed(3));
      stage.style.setProperty(
        '--particle-hero-y',
        `${((1 - heroT) * 28).toFixed(1)}px`,
      );

      // Below 1024px the hero is decoupled from the sequence
      // (fix 2): visible and tappable from the first frame, so it
      // is never inert. Desktop keeps the gated reveal.
      const interactive = geometry.width < 1024 || p > 0.85;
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
      const dotRgb = mixRgb(CYAN, dark ? CYAN : TEAL_DARK, bgT);
      const gatheredRadius = 2.6 * Math.min(1.15, Math.max(0.7, size / 460));

      let maxDelta = 0;
      for (let i = 0; i < count; i++) {
        const g = easeInOut(clamp01(gather * 1.35 - delay[i] * 0.35));
        const drift = (1.5 + 2.5 * g) * idle;
        const ax =
          cx +
          (targetXY[i * 2] - 0.5) * size +
          Math.sin(time * 0.001 + phase[i]) * drift;
        const ay =
          cy +
          (targetXY[i * 2 + 1] - 0.5) * size +
          Math.cos(time * 0.0008 + phase[i] * 1.7) * drift;
        const tx = lerp(scatterXY[i * 2], ax, g);
        const ty = lerp(scatterXY[i * 2 + 1], ay, g);
        if (!placed) {
          posX[i] = tx;
          posY[i] = ty;
        } else {
          // Slight lag behind the target keeps motion fluid
          // instead of rigid; time-based (not per-frame) so the
          // A converges in ~0.3s of wall time at any frame rate,
          // including throttled rAF.
          const dt = Math.min(250, Math.max(0, time - lastDraw));
          const k = 1 - Math.exp(-dt / 67);
          const dx = (tx - posX[i]) * k;
          const dy = (ty - posY[i]) * k;
          posX[i] += dx;
          posY[i] += dy;
          const d = Math.max(Math.abs(dx), Math.abs(dy));
          if (d > maxDelta) maxDelta = d;
        }
        // Scattered particles are visible from the first frame
        // (alpha 0.55 on black, Sheriff 16 Dec) -> gathered and
        // settled alpha 1.0 at every width, never a watermark.
        bucketOf[i] = alphaBucket(lerp(0.55, 1, g));
        radiusOf[i] =
          lerp(1.35, gatheredRadius, g) * lerp(1, 1.25, settle);
      }
      placed = true;
      lastDraw = time;

      ctx.clearRect(0, 0, geometry.width, geometry.stageHeight);
      for (let b = 0; b < ALPHA_BUCKETS.length; b++) {
        ctx.fillStyle = `rgba(${dotRgb[0]},${dotRgb[1]},${dotRgb[2]},${ALPHA_BUCKETS[b]})`;
        ctx.beginPath();
        let any = false;
        for (let i = 0; i < count; i++) {
          if (bucketOf[i] !== b) continue;
          any = true;
          ctx.moveTo(posX[i] + radiusOf[i], posY[i]);
          ctx.arc(posX[i], posY[i], radiusOf[i], 0, Math.PI * 2);
        }
        if (any) ctx.fill();
      }
      return maxDelta;
    };

    const loop = (time: number) => {
      if (disposed || !running) return;
      const p = progress(time);
      const maxDelta = draw(time);
      if (p >= 1) finishIntro();
      // Idle stop once settled and converged: the resting A costs
      // no rAF. The autoplay clock keeps the loop alive until then.
      if (done && maxDelta < 0.05) {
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
      { rootMargin: '200px 0px' },
    );
    observer.observe(track);

    const onScroll = () => {
      // Scrollbar drag / keyboard scroll during the intro counts
      // as the one scroll: fast-forward to the hero.
      if (!done && geometry && window.scrollY > geometry.trackDocTop + 4) {
        fastForward();
      }
      start();
    };
    // One wheel tick or touch swipe during the intro fast-forwards
    // to the hero instead of scrolling through a tall track; the
    // gesture is consumed only while the intro runs (max ~3.4s,
    // ~0.65s once triggered), then scrolling is fully normal.
    const onWheel = (event: WheelEvent) => {
      // Exempt browser zoom (ctrl+wheel), horizontal and upward
      // gestures: only a downward scroll fast-forwards.
      if (done || event.ctrlKey || event.deltaY <= 0) return;
      event.preventDefault();
      fastForward();
    };
    const onTouchMove = (event: TouchEvent) => {
      if (done || event.touches.length > 1) return;
      event.preventDefault();
      fastForward();
    };

    // Accessibility skip: a visitor who does not want the intro
    // (including reduced-motion visitors, for whom it runs by
    // default) reaches the settled hero in one tap or keypress.
    // Click (not pointerdown, so a scroll drag never triggers it)
    // on the opening stage, or Escape/Enter/Tab before the hero
    // settles, finishes the intro instantly.
    const skipIntro = () => {
      if (!geometry || done) return;
      ffStart = 0;
      finishIntro();
      draw(performance.now());
      start();
    };
    const onStageClick = (event: MouseEvent) => {
      // A tap on a real control (the decoupled mobile CTAs) must
      // reach that control, not skip the intro underneath it.
      const target = event.target as HTMLElement | null;
      if (target?.closest('a, button, input, textarea, select')) return;
      if (!done && progress() < 0.85) skipIntro();
    };
    const onSkipKey = (event: KeyboardEvent) => {
      if (done) return;
      // Never hijack activation keys on a focused link/button.
      const target = event.target as HTMLElement | null;
      const interactive = !!target?.closest('a, button, input, textarea, select');
      if (event.key === 'Escape' || event.key === 'Tab') {
        skipIntro();
      } else if (event.key === 'Enter' && !interactive) {
        skipIntro();
      } else if (!interactive && (
        event.key === 'ArrowDown' ||
        event.key === 'PageDown' ||
        event.key === ' ')
      ) {
        event.preventDefault();
        fastForward();
      }
    };
    stage.addEventListener('click', onStageClick);
    window.addEventListener('keydown', onSkipKey);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchmove', onTouchMove, { passive: false });
    const onResize = () => {
      measure();
      draw(performance.now());
      start();
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onResize);
    // Stage height can settle after mount (fonts, badge image);
    // keep the track height and geometry in sync when it does.
    const stageObserver = new ResizeObserver(onResize);
    stageObserver.observe(stage);

    const themeObserver = new MutationObserver(() => {
      const next = isDarkTheme();
      if (next !== dark) {
        dark = next;
        draw(performance.now());
        start();
      }
    });
    themeObserver.observe(document.documentElement, {
      attributes: true,
      attributeFilter: ['class'],
    });

    buildParticles();
    measure();
    introStart = performance.now();
    draw(introStart);
    start();
    // Watchdog: if rAF is throttled (background tab, headless),
    // the autoplay clock still advances and particles still
    // converge; the hero always arrives on schedule.
    const watchdog = window.setInterval(() => {
      if (disposed) return;
      const now = performance.now();
      if (!done) {
        const maxDelta = draw(now);
        if (progress(now) >= 1) finishIntro();
        if (done && maxDelta < 0.05) window.clearInterval(watchdog);
      } else {
        window.clearInterval(watchdog);
      }
    }, 100);
    if (document.fonts?.ready) {
      document.fonts.ready.then(() => {
        if (disposed) return;
        measure();
        draw(performance.now());
      });
    }

    sampleLogoPoints().then((logo) => {
      if (disposed) return;
      logoLoaded = true;
      logoTargets(logo, count, targetXY);
      draw(performance.now());
      start();
    });

    return () => {
      disposed = true;
      window.clearInterval(watchdog);
      stop();
      observer.disconnect();
      stageObserver.disconnect();
      themeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onResize);
      stage.removeEventListener('click', onStageClick);
      window.removeEventListener('keydown', onSkipKey);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchmove', onTouchMove);
      track.style.height = '';
      (hero as HTMLElement & { inert: boolean }).inert = false;
      document.documentElement.classList.remove(
        'particle-intro',
        'particle-hero-in',
      );
    };
    // Runs once on mount; theme changes arrive via MutationObserver.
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
 * section only pins after it has fully scrolled through. Runs at
 * all widths (1.5rem radius below 1024px, 2.5rem from 1024px) and
 * for every visitor, reduced-motion included (Sheriff, 16 Dec) —
 * the old reduced-motion gate silently removed stacking entirely
 * on the plain URL at tablet widths.
 */
export function HomeStackingSections() {
  useEffect(() => {
    const sections = Array.from(
      document.querySelectorAll<HTMLElement>('[data-home-stack]'),
    );
    if (sections.length === 0) return;

    const clear = (el: HTMLElement) => {
      el.style.position = '';
      el.style.top = '';
      el.style.zIndex = '';
      el.style.borderTopLeftRadius = '';
      el.style.borderTopRightRadius = '';
      el.style.boxShadow = '';
    };

    const apply = () => {
      const radius = window.innerWidth >= 1024 ? '2.5rem' : '1.5rem';
      sections.forEach((el, i) => {
        el.style.position = 'sticky';
        el.style.top = `${Math.min(0, window.innerHeight - el.offsetHeight)}px`;
        el.style.zIndex = String(i + 1);
        if (i > 0) {
          el.style.borderTopLeftRadius = radius;
          el.style.borderTopRightRadius = radius;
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

    return () => {
      resizeObserver.disconnect();
      window.removeEventListener('resize', apply);
      sections.forEach(clear);
    };
  }, []);

  return null;
}
