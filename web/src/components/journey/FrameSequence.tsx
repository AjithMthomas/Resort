"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Journey } from "@/journey/types";
import { FrameStore, type Prepared } from "./frameStore";
import PropertyModel from "./PropertyModel";
import { DepthStore } from "./depthStore";
import { ArrowDown, ArrowUp, Moon, Play, Sun } from "lucide-react";
import { WeatherGL, dayWeather, NIGHT, type Weather } from "./weatherGL";

gsap.registerPlugin(ScrollTrigger);

type Mode = "day" | "night";
const MOODS = { mist: "Sunlit morning", sun: "Sunlight through the trees", night: "Night, every light on" } as const;

export default function FrameSequence({ journey }: { journey: Journey }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const moodRef = useRef<HTMLParagraphElement>(null);
  const setModeRef = useRef<(m: Mode) => void>(() => {});
  const [mode, setMode] = useState<Mode>("day");
  const progressRef = useRef<HTMLDivElement>(null);
  const [prep, setPrep] = useState<Prepared | null>(null);
  const [started, setStarted] = useState(false);
  const retryRef = useRef<() => void>(() => {});
  /** the way the visitor is scrolling: the skip button leaves the walk in that direction */
  const [up, setUp] = useState(false);
  const lastY = useRef(0);

  useEffect(() => {
    lastY.current = window.scrollY;
    const onScroll = () => {
      const d = window.scrollY - lastY.current;
      if (Math.abs(d) < 4) return;
      lastY.current = window.scrollY;
      setUp(d < 0);
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const n = journey.frames;
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let current = 0;
    let progress = 0;
    let dirty = true;

    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
    const target = Math.max(innerWidth, innerHeight * (16 / 9)) * dpr();
    const makeStore = (j: Journey, onPrepared?: (p: Prepared) => void) => {
      const st: FrameStore = new FrameStore(j, target, (i) => {
        if (st === store && Math.abs(i - current) <= journey.previewStride) dirty = true;
      }, undefined, onPrepared);
      return st;
    };
    const dayStore = makeStore(journey, setPrep);
    retryRef.current = () => void dayStore.prepare();
    let nightStore: FrameStore | null = null;
    let store = dayStore;
    let mode: Mode = "day";

    // ---- renderer: WebGL weather when possible, plain 2D otherwise ----
    const gl = WeatherGL.create(canvas);
    const ctx = gl ? null : canvas.getContext("2d", { alpha: false });
    const depth = gl && journey.depth ? new DepthStore(journey, () => (dirty = true)) : null;
    if (gl && journey.depth) gl.far = journey.depth.far;

    // camera positions -> indoors?
    let indoorFlags: boolean[] | null = null;
    if (journey.camera && journey.indoor) {
      fetch(journey.camera)
        .then((r) => r.json())
        .then((cam: { frames: { pos: number[] }[] }) => {
          indoorFlags = cam.frames.map(({ pos: [x, y] }) =>
            journey.indoor!.some(([x0, y0, x1, y1]) => x >= x0 && x <= x1 && y >= y0 && y <= y1),
          );
          dirty = true;
        })
        .catch(() => {});
    }

    let drawnKey = "";
    const draw2d = (i: number) => {
      const b = store.best(i);
      if (!b || !ctx) return;
      const key = `${i}:${b.exact}:${b.bmp.width}`;
      if (key === drawnKey) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / b.bmp.width, ch / b.bmp.height);
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(b.bmp, (cw - b.bmp.width * s) / 2, (ch - b.bmp.height * s) / 2, b.bmp.width * s, b.bmp.height * s);
      drawnKey = key;
    };

    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth * dpr());
      canvas.height = Math.round(canvas.clientHeight * dpr());
      drawnKey = "";
      dirty = true;
    };

    // ---- render loop (only while the walk is on screen) ----
    let visible = true;
    let raf = 0;
    const t0 = performance.now();
    let weather: Weather = dayWeather();
    const mood = () => {
      if (moodRef.current) moodRef.current.textContent = mode === "night" ? MOODS.night : weather.sun > 0.5 ? MOODS.sun : MOODS.mist;
    };
    setModeRef.current = (m) => {
      if (m === mode) return;
      mode = m;
      if (m === "night" && journey.night) {
        nightStore ??= makeStore({ ...journey, path: journey.night.path });
        nightStore.start();
        store = nightStore;
      } else store = dayStore;
      store.seek(current);
      weather = m === "night" ? NIGHT : dayWeather();
      drawnKey = "";
      dirty = true;
      mood();
    };
    const frame = (now: number) => {
      raf = requestAnimationFrame(frame);
      if (!visible || document.hidden) return;
      if (!gl) {
        draw2d(current);
        return;
      }
      const b = store.best(current);
      if (!b) return;
      const changed = gl.setImage(b.bmp);
      if (depth) {
        const d = depth.at(current);
        gl.setDepth(d.a, d.b, d.mix);
      }
      const animated = !reduced && (weather.night || weather.mist > 0.01 || weather.sun > 0.01);
      if (!changed && !dirty && !animated) return;
      dirty = false;
      gl.render(weather, reduced ? 0 : (now - t0) / 1000, indoorFlags?.[current] ?? false);
    };
    raf = requestAnimationFrame(frame);
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(sectionRef.current!);

    // smooth scroll comes from the site-wide Lenis (components/site/Motion.tsx)

    const playhead = { frame: 0 };
    const chapters = journey.chapters;
    const tween = gsap.to(playhead, {
      frame: n - 1,
      ease: "none",
      scrollTrigger: { trigger: sectionRef.current, start: "top top", end: "bottom bottom", scrub: 0.35 },
      onUpdate: () => {
        current = Math.round(playhead.frame);
        progress = playhead.frame / (n - 1);
        store.seek(current);
        depth?.seek(current);
        dirty = true;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${progress})`;

        weather = mode === "night" ? NIGHT : dayWeather();
        mood();

        // chapter captions: fade in over 12 frames after the start, out 12 before the end
        let active = 0;
        chapters.forEach((c, idx) => {
          const el = captionRefs.current[idx];
          if (playhead.frame >= c.start) active = idx;
          if (!el) return;
          const f = playhead.frame;
          const o = Math.max(0, Math.min(1, (f - c.start) / 12, (c.end - f) / 12));
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(1 - o) * 16}px)`;
        });
        setChapter(active);
      },
    });

    window.addEventListener("resize", resize);
    resize();
    // the walk is heavy: nothing is downloaded until it is two screens away, so the top of the page loads first
    const near = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        near.disconnect();
        dayStore.start();
        store.seek(current);
        depth?.seek(current);
      },
      { rootMargin: "200% 0px" },
    );
    near.observe(sectionRef.current!);

    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
      near.disconnect();
      dayStore.destroy();
      nightStore?.destroy();
      depth?.destroy();
      gl?.destroy();
      window.removeEventListener("resize", resize);
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, [journey]);

  // the section is one screen tall until the walk is started, so the page scrolls past it freely
  useEffect(() => {
    if (!started) return;
    ScrollTrigger.refresh();
    window.__lenis?.resize?.();
    const sec = sectionRef.current!;
    const y = sec.getBoundingClientRect().top + window.scrollY + 2;
    lastY.current = y; // this jump is ours, not the visitor changing direction
    setUp(false);
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
  }, [started]);

  const jumpTo = (start: number) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const total = sec.offsetHeight - window.innerHeight;
    const y = sec.offsetTop + (start / (journey.frames - 1)) * total + 2;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  /** leave the walk the way the visitor is going - on to the section after it, or back to the one before -
   *  and take keyboard focus there */
  const skip = () => {
    const sec = sectionRef.current;
    if (!sec) return;
    const walk = (sec.closest("#walk") ?? sec) as HTMLElement;
    const y = up
      ? Math.max(0, walk.getBoundingClientRect().top + window.scrollY - window.innerHeight)
      : sec.getBoundingClientRect().bottom + window.scrollY;
    lastY.current = y;
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
    const next = (up ? walk.previousElementSibling : walk.nextElementSibling) as HTMLElement | null;
    next?.setAttribute("tabindex", "-1");
    next?.focus({ preventScroll: true });
  };

  const pct = prep ? Math.floor((prep.done / prep.total) * 100) : 0;
  const finished = !!prep && prep.done === prep.total;
  // a stray missing frame is covered by its neighbours; more than that is worth another try
  const ready = finished && prep.failed <= prep.total * 0.03;
  const mb = prep ? prep.bytes / 1048576 : 0;

  return (
    <section
      ref={sectionRef}
      aria-label="Virtual walk-through"
      data-tone="dark"
      style={{ height: started ? `${journey.frames * journey.vhPerFrame}vh` : "100svh" }}
      className="relative bg-forest"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />
        {/* scrims so the captions always read, whatever the frame */}
        <div className="pointer-events-none absolute inset-x-0 bottom-0 h-1/2 bg-[linear-gradient(0deg,rgba(8,24,14,.72),rgba(8,24,14,0))]" />

        {/* day / night */}
        <div className="absolute left-6 top-[calc(var(--header-h)+16px)] md:left-12">
          <div role="radiogroup" aria-label="Time of day" className="inline-flex rounded-full bg-[rgba(10,30,18,.55)] p-1 ring-1 ring-white/15 backdrop-blur-md">
            {(["day", "night"] as const).map((m) => {
              const off = m === "night" && !journey.night;
              const Icon = m === "day" ? Sun : Moon;
              return (
                <button key={m} type="button" role="radio" aria-checked={mode === m} disabled={off}
                  title={off ? "The night walk is still being rendered" : undefined}
                  onClick={() => { setMode(m); setModeRef.current(m); }}
                  className={`inline-flex min-h-[40px] items-center gap-2 rounded-full px-4 text-[13px] font-semibold uppercase tracking-[0.08em] transition-colors duration-300 disabled:cursor-not-allowed disabled:opacity-45 ${mode === m ? "bg-white text-forest" : "text-white/85 hover:text-white"}`}>
                  <Icon size={15} strokeWidth={1.6} aria-hidden /> {m === "day" ? "Day" : "Night"}
                </button>
              );
            })}
          </div>
          <p ref={moodRef} className="mt-3 pl-1 text-[13px] font-medium text-white/85" style={{ textShadow: "0 1px 10px rgba(0,0,0,.5)" }} aria-live="polite">
            {MOODS.sun}
          </p>
          {!journey.night && <p className="mt-1 pl-1 text-[12px] text-white/60">Night walk coming soon</p>}
        </div>

        {/* chapter captions */}
        {journey.chapters.map((c, i) => (
          <div
            key={c.id}
            ref={(el) => {
              captionRefs.current[i] = el;
            }}
            className="pointer-events-none absolute bottom-24 left-6 right-6 max-w-xl text-white opacity-0 md:left-12"
            style={{ textShadow: "0 2px 18px rgba(0,0,0,.55)" }}
          >
            <h2 className="font-display text-4xl font-semibold uppercase leading-[1.02] md:text-6xl">{c.title}</h2>
            <p className="mt-3 text-[13px] font-semibold uppercase tracking-[0.18em] text-leaf">{c.label}</p>
          </div>
        ))}

        {/* chapter nav */}
        <nav aria-label="Walk-through chapters" className="absolute right-4 top-1/2 hidden -translate-y-1/2 flex-col gap-3 md:flex">
          {journey.chapters.map((c, i) => (
            <button
              key={c.id}
              onClick={() => jumpTo(c.start)}
              className="group flex items-center justify-end gap-3 text-right text-xs uppercase tracking-widest text-white/70 hover:text-white focus-visible:text-white focus-visible:outline-none"
            >
              <span className="opacity-0 transition-opacity group-hover:opacity-100 group-focus-visible:opacity-100">{c.label}</span>
              <span className={`block h-2 w-2 rounded-full border border-white transition-all ${i === chapter ? "scale-125 bg-white" : "bg-transparent"}`} />
            </button>
          ))}
        </nav>

        {/* progress */}
        <div className="absolute inset-x-0 bottom-0 h-1 bg-white/15">
          <div ref={progressRef} className="h-full origin-left scale-x-0 bg-white" />
        </div>

        {/* until the sharp frames are here: a model of the property and the progress, instead of soft pictures */}
        {!started && (
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-end gap-4 bg-[radial-gradient(ellipse_at_50%_35%,#2c6a3a_0%,#183c1e_55%,#10281a_100%)] px-5 pb-24 pt-[calc(var(--header-h)+12px)] text-center text-white">
            <PropertyModel className="min-h-0 w-full max-w-5xl flex-1" />
            <p className="font-display text-3xl font-semibold uppercase leading-tight md:text-4xl">Cottage 01 walk-through</p>
            <p className="-mt-3 text-[12px] text-white/60">Illustrative model of the property, not to scale</p>
            <div className="w-full max-w-md">
              <div role="progressbar" aria-label="Loading the walk-through" aria-valuemin={0} aria-valuemax={100} aria-valuenow={pct}
                className="h-2 overflow-hidden rounded-full bg-white/15">
                <div className="h-full origin-left rounded-full bg-leaf transition-transform duration-300" style={{ transform: `scaleX(${pct / 100})` }} />
              </div>
              <p className="mt-2 text-[13px] text-white/80" aria-live="polite">
                {ready ? "Ready in full quality" : finished ? "Some pictures did not arrive" : `Loading full-quality views · ${pct}%${mb >= 1 ? ` · ${mb.toFixed(0)} MB` : ""}`}
              </p>
            </div>
            <button type="button" disabled={!finished} onClick={() => (ready ? setStarted(true) : retryRef.current())}
              className="inline-flex min-h-12 cursor-pointer items-center gap-2.5 rounded-full bg-white px-7 text-[14px] font-semibold uppercase tracking-[0.12em] text-forest transition-opacity disabled:cursor-wait disabled:opacity-45">
              <Play size={16} aria-hidden /> {finished && !ready ? "Try again" : "Start walk-through"}
            </button>
          </div>
        )}

        {/* above the loading screen, so it works while pictures are still arriving */}
        <button type="button" onClick={skip}
          className="absolute bottom-6 right-4 z-20 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[rgba(10,30,18,.7)] px-5 text-[13px] font-semibold uppercase tracking-[0.12em] text-white ring-1 ring-white/30 backdrop-blur-md transition-colors hover:bg-white hover:text-forest md:right-12">
          {up ? <>Skip back up <ArrowUp size={16} aria-hidden /></> : <>Skip walk-through <ArrowDown size={16} aria-hidden /></>}
        </button>
      </div>
    </section>
  );
}
