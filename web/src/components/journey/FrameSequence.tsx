"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import type { Journey } from "@/journey/types";
import { FrameStore, linkSpeed } from "./frameStore";
import { DepthStore } from "./depthStore";
import { ArrowDown, Moon, Sun } from "lucide-react";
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
  const [loaded, setLoaded] = useState(0);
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
    const makeStore = (j: Journey) => {
      const st: FrameStore = new FrameStore(j, target, (i) => {
        if (st !== store) return;
        if (Math.abs(i - current) <= journey.previewStride) dirty = true;
        setLoaded(st.previewCount);
      });
      return st;
    };
    const dayStore = makeStore(journey);
    let nightStore: FrameStore | null = null;
    let store = dayStore;
    let mode: Mode = "day";

    // ---- renderer: WebGL weather when possible, plain 2D otherwise ----
    const gl = WeatherGL.create(canvas);
    const ctx = gl ? null : canvas.getContext("2d", { alpha: false });
    // the distance maps only feed the light effects: a slow connection spends its bytes on the pictures
    const depth = gl && journey.depth && linkSpeed() !== "slow" ? new DepthStore(journey, () => (dirty = true)) : null;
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
      setLoaded(store.previewCount);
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

  const jumpTo = (start: number) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const total = sec.offsetHeight - window.innerHeight;
    const y = sec.offsetTop + (start / (journey.frames - 1)) * total + 2;
    if (window.__lenis) window.__lenis.scrollTo(y, { duration: 1.6 });
    else window.scrollTo({ top: y, behavior: "smooth" });
  };

  /** jump past the whole walk to the section that follows it, and take keyboard focus there */
  const skip = () => {
    const sec = sectionRef.current;
    if (!sec) return;
    const y = sec.getBoundingClientRect().bottom + window.scrollY;
    if (window.__lenis) window.__lenis.scrollTo(y, { immediate: true, force: true });
    else window.scrollTo({ top: y, behavior: "instant" });
    const next = (sec.closest("#walk") ?? sec).nextElementSibling as HTMLElement | null;
    next?.setAttribute("tabindex", "-1");
    next?.focus({ preventScroll: true });
  };

  const pct = Math.round((loaded / Math.ceil(journey.frames / journey.previewStride)) * 100);

  return (
    <section
      ref={sectionRef}
      aria-label="Virtual walk-through"
      data-tone="dark"
      style={{ height: `${journey.frames * journey.vhPerFrame}vh` }}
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

        {/* the opening view, in the page itself: it shows before any script has run, until the walk can draw */}
        {loaded === 0 && (
          // eslint-disable-next-line @next/next/no-img-element
          <img alt="The road leading to Cottage 01" loading="lazy" decoding="async" className="absolute inset-0 h-full w-full object-cover"
            src={`${journey.path}/${journey.previewWidth}/0001.${journey.ext}${journey.v ? `?v=${journey.v}` : ""}`} />
        )}
        {pct < 100 && (
          <div className="pointer-events-none absolute bottom-8 left-4 rounded-full bg-black/45 px-3 py-1 text-xs text-white/85 backdrop-blur md:left-12">
            Loading walk {pct}%
          </div>
        )}

        {/* after the opening picture in the page order, so it works while frames are still arriving */}
        <button type="button" onClick={skip}
          className="absolute bottom-6 right-4 inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-full bg-[rgba(10,30,18,.7)] px-5 text-[13px] font-semibold uppercase tracking-[0.12em] text-white ring-1 ring-white/30 backdrop-blur-md transition-colors hover:bg-white hover:text-forest md:right-12">
          Skip walk-through <ArrowDown size={16} aria-hidden />
        </button>
      </div>
    </section>
  );
}
