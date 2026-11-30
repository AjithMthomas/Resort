"use client";

import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";
import type { Journey } from "@/journey/types";

gsap.registerPlugin(ScrollTrigger);

import { FrameStore } from "./frameStore";

export default function FrameSequence({ journey }: { journey: Journey }) {
  const sectionRef = useRef<HTMLElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const captionRefs = useRef<(HTMLDivElement | null)[]>([]);
  const progressRef = useRef<HTMLDivElement>(null);
  const [loaded, setLoaded] = useState(0);
  const [chapter, setChapter] = useState(0);

  useEffect(() => {
    const canvas = canvasRef.current!;
    const ctx = canvas.getContext("2d", { alpha: false })!;
    const n = journey.frames;
    let current = 0;
    let drawnKey = "";

    const dpr = () => Math.min(window.devicePixelRatio || 1, 2);
    // full-quality width matched to this screen (device pixels along the long edge of the canvas)
    const store = new FrameStore(journey, Math.max(innerWidth, innerHeight * (16 / 9)) * dpr(), (i) => {
      if (Math.abs(i - current) <= journey.previewStride) {
        drawnKey = "";
        draw(current);
      }
      setLoaded(store.previewCount);
    });

    const resize = () => {
      canvas.width = Math.round(canvas.clientWidth * dpr());
      canvas.height = Math.round(canvas.clientHeight * dpr());
      drawnKey = "";
      draw(current);
    };

    const draw = (i: number) => {
      const b = store.best(i);
      if (!b) return;
      const key = `${i}:${b.exact}:${b.bmp.width}`;
      if (key === drawnKey) return;
      const cw = canvas.width, ch = canvas.height;
      const s = Math.max(cw / b.bmp.width, ch / b.bmp.height);
      const w = b.bmp.width * s, h = b.bmp.height * s;
      ctx.imageSmoothingQuality = "high";
      ctx.drawImage(b.bmp, (cw - w) / 2, (ch - h) / 2, w, h);
      drawnKey = key;
    };

    // ---- smooth scroll (Lenis) driving GSAP ScrollTrigger ----
    const lenis = new Lenis({ lerp: 0.09, smoothWheel: true });
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (time: number) => lenis.raf(time * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);

    const playhead = { frame: 0 };
    const chapters = journey.chapters;
    const tween = gsap.to(playhead, {
      frame: n - 1,
      ease: "none",
      scrollTrigger: {
        trigger: sectionRef.current,
        start: "top top",
        end: "bottom bottom",
        scrub: 0.35,
      },
      onUpdate: () => {
        current = Math.round(playhead.frame);
        store.seek(current);
        draw(current);
        const p = playhead.frame / (n - 1);
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
        // captions: fade in over 12 frames after the chapter starts, out 12 before it ends
        let active = 0;
        chapters.forEach((c, idx) => {
          const el = captionRefs.current[idx];
          if (playhead.frame >= c.start) active = idx;
          if (!el) return;
          const f = playhead.frame;
          const fade = 12;
          const o = Math.max(0, Math.min(1, (f - c.start) / fade, (c.end - f) / fade));
          el.style.opacity = String(o);
          el.style.transform = `translateY(${(1 - o) * 16}px)`;
        });
        setChapter(active);
      },
    });

    window.addEventListener("resize", resize);
    resize();

    store.seek(0);
    return () => {
      store.destroy();
      window.removeEventListener("resize", resize);
      tween.scrollTrigger?.kill();
      tween.kill();
      gsap.ticker.remove(tick);
      lenis.destroy();
    };
  }, [journey]);

  const jumpTo = (start: number) => {
    const sec = sectionRef.current;
    if (!sec) return;
    const total = sec.offsetHeight - window.innerHeight;
    const y = sec.offsetTop + (start / (journey.frames - 1)) * total;
    window.scrollTo({ top: y + 2, behavior: "smooth" });
  };

  const pct = Math.round((loaded / Math.ceil(journey.frames / journey.previewStride)) * 100);

  return (
    <section
      ref={sectionRef}
      aria-label="Virtual walk-through"
      style={{ height: `${journey.frames * journey.vhPerFrame}vh` }}
      className="relative bg-black"
    >
      <div className="sticky top-0 h-[100svh] w-full overflow-hidden">
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" />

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
            <p className="text-xs font-semibold uppercase tracking-[0.25em] text-white/80">{c.label}</p>
            <h2 className="mt-2 text-3xl font-semibold uppercase leading-tight md:text-5xl">{c.title}</h2>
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

        {/* loading state */}
        {pct < 100 && (
          <div className="absolute left-4 top-4 rounded-full bg-black/40 px-3 py-1 text-xs text-white/80 backdrop-blur">
            Loading {pct}%
          </div>
        )}
        {loaded === 0 && (
          <div className="absolute inset-0 grid place-items-center text-sm uppercase tracking-[0.3em] text-white/70">
            Preparing your walk…
          </div>
        )}
      </div>
    </section>
  );
}
