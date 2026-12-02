"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { ArrowRight } from "lucide-react";
import Photo from "@/components/site/Photo";
import SeasonSound from "@/components/home/SeasonSound";
import { SEASONS } from "@/content/site";

gsap.registerPlugin(ScrollTrigger);

/** Sticky full-screen scene: scrolling cross-fades the three Wayanad seasons. */
export default function Seasons() {
  const ref = useRef<HTMLElement>(null);
  const layers = useRef<(HTMLDivElement | null)[]>([]);
  const [idx, setIdx] = useState(0);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    const st = ScrollTrigger.create({
      trigger: ref.current,
      start: "top top",
      end: "bottom bottom",
      onUpdate: (s) => {
        const p = s.progress * (SEASONS.length - 1); // 0..2
        layers.current.forEach((el, k) => {
          if (!el) return;
          const o = Math.max(0, Math.min(1, 1 - Math.abs(p - k) * 1.6));
          el.style.opacity = String(k === 0 ? Math.max(o, p < 0.01 ? 1 : 0) : o);
          if (!reduced) el.style.transform = `scale(${1.12 - 0.12 * Math.max(0, Math.min(1, (p - k + 1) / 2))})`;
        });
        setIdx(Math.round(p));
      },
    });
    return () => st.kill();
  }, []);

  return (
    <section ref={ref} id="seasons" data-tone="dark" aria-labelledby="seasons-title" className="relative h-[320vh] bg-forest">
      <div className="sticky top-0 h-[100svh] overflow-hidden text-white">
        {SEASONS.map((s, k) => (
          <div key={s.id} ref={(el) => { layers.current[k] = el; }} className="absolute inset-0 will-change-transform" style={{ opacity: k === 0 ? 1 : 0 }}>
            <Photo id={s.photo} alt={s.alt} sizes="100vw" className="h-full w-full" />
          </div>
        ))}
        <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(12,32,18,.72)_0%,rgba(12,32,18,.25)_55%,rgba(12,32,18,0)_100%)]" />
        {/* the forest edge above melts into the scene instead of cutting it */}
        <div className="absolute inset-x-0 top-0 h-[28%] bg-[linear-gradient(180deg,var(--forest)_0%,rgba(24,60,30,0)_100%)]" />
        <div className="fog" aria-hidden style={{ opacity: idx === 0 ? 0.9 : 0.2, transition: "opacity 1s" }} />
        <div aria-hidden style={{ opacity: idx === 2 ? 1 : 0, transition: "opacity 1.2s" }}>
          <div className="rain" />
          <div className="rain rain-2" />
        </div>

        <div className="wrap relative flex h-full flex-col justify-center">
          <h2 id="seasons-title" className="sr-only">Wayanad through the year</h2>
          <div className="relative h-[clamp(260px,40vh,380px)]">
            {SEASONS.map((s, k) => (
              <div key={s.id} aria-hidden={k !== idx}
                className="absolute inset-0 transition-[opacity,transform] duration-700 ease-[cubic-bezier(.16,1,.3,1)]"
                style={{ opacity: k === idx ? 1 : 0, transform: `translateY(${(k - idx) * 30}px)` }}>
                <p className="display text-[clamp(64px,10vw,150px)] text-white">{s.name}</p>
                <p className="mt-4 font-display text-[clamp(20px,2vw,28px)] uppercase tracking-[0.14em] text-leaf">{s.when}</p>
                <p className="mt-5 max-w-[44ch] text-[18px] leading-relaxed text-white/90">{s.line}</p>
              </div>
            ))}
          </div>
          <div className="mt-10 flex flex-wrap items-center gap-x-6 gap-y-5">
            <ol className="flex gap-3" aria-label="Seasons">
              {SEASONS.map((s, k) => (
                <li key={s.id} className={`h-1.5 rounded-full transition-all duration-500 ${k === idx ? "w-14 bg-leaf" : "w-6 bg-white/40"}`}>
                  <span className="sr-only">{s.name}{k === idx ? " (showing)" : ""}</span>
                </li>
              ))}
            </ol>
            <Link href="/wayanad" className="link !text-white text-[14px] uppercase tracking-[0.14em]">Wayanad through the year <ArrowRight size={17} aria-hidden /></Link>
            <SeasonSound idx={idx} scene={ref} />
          </div>
        </div>
      </div>
    </section>
  );
}
