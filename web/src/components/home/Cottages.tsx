"use client";

import Link from "next/link";
import { useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowRight } from "lucide-react";
import CottagePlan, { ZONES, type Zone } from "@/components/site/CottagePlan";
import { COTTAGE_TYPES } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;

/** Two cottage types behind one switch. The plan of the chosen type, drawn from the permit drawings;
 *  pointing at a room in the list lights it on the plan, and the other way round. */
export default function Cottages() {
  const [active, setActive] = useState(0);
  const [zone, setZone] = useState<Zone | null>(null);
  const c = COTTAGE_TYPES[active];
  const variant = c.id as "pool" | "garden";
  return (
    <section data-tone="light" aria-labelledby="cottages-title" className="band overflow-hidden">
      <div className="tear-in-top" style={{ ["--tear" as string]: "var(--forest)" }} aria-hidden />
      <div className="wrap">
        <div className="ghost-wrap flex flex-col gap-8 md:flex-row md:items-end md:justify-between">
          <span className="ghost" aria-hidden>Cottages</span>
          <h2 id="cottages-title" className="h2 max-w-[13ch]">Choose your morning view</h2>
          <div role="tablist" aria-label="Cottage type" className="relative flex w-full rounded-full bg-paper-alt p-1.5 ring-1 ring-line md:w-auto">
            {COTTAGE_TYPES.map((t, i) => (
              <button key={t.id} role="tab" type="button" aria-selected={i === active} aria-controls="cottage-panel" id={`tab-${t.id}`}
                onClick={() => { setActive(i); setZone(null); }}
                className={`relative z-[1] min-h-[46px] flex-1 whitespace-nowrap rounded-full px-4 text-[13px] font-semibold uppercase tracking-[0.1em] transition-colors duration-300 sm:px-7 md:flex-none ${i === active ? "text-white" : "text-forest hover:text-brand"}`}>
                {i === active && <motion.span layoutId="cottage-pill" className="absolute inset-0 -z-[1] rounded-full bg-brand" transition={{ duration: 0.5, ease: EASE }} />}
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <div id="cottage-panel" role="tabpanel" aria-labelledby={`tab-${c.id}`} className="mt-14 grid gap-12 lg:grid-cols-12 lg:items-center lg:gap-14">
          <div className="relative rounded-[28px] bg-paper-alt p-5 ring-1 ring-line sm:p-8 lg:col-span-6">
            <AnimatePresence mode="wait" initial={false}>
              <motion.div key={variant} initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 0.98 }} transition={{ duration: 0.45, ease: EASE }}>
                <CottagePlan variant={variant} active={zone} onZone={setZone} className="mx-auto block w-full max-w-[460px]" />
              </motion.div>
            </AnimatePresence>
          </div>

          <AnimatePresence mode="wait" initial={false}>
            <motion.div key={c.id} className="lg:col-span-6"
              initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -12 }} transition={{ duration: 0.5, ease: EASE }}>
              <h3 className="h3 !text-[clamp(28px,2.6vw,40px)]">{c.name}</h3>
              <p className="meta mt-2">{c.numbers}</p>
              <p className="lead mt-5">{c.line}</p>
              <ul className="mt-8 grid gap-1 sm:grid-cols-2" aria-label="Rooms">
                {ZONES[variant].map((z) => (
                  <li key={z.id}>
                    <button type="button" onMouseEnter={() => setZone(z.id)} onMouseLeave={() => setZone(null)} onFocus={() => setZone(z.id)} onBlur={() => setZone(null)}
                      className={`w-full rounded-2xl px-4 py-3 text-left transition-colors duration-300 ${zone === z.id ? "bg-leaf/15" : "hover:bg-paper-alt"}`}>
                      <span className="flex items-center gap-2.5 text-[15px] font-semibold text-forest">
                        <span className={`h-2 w-2 rounded-full transition-colors ${zone === z.id ? "bg-brand" : "bg-leaf"}`} aria-hidden />{z.name}
                      </span>
                      <span className="mt-0.5 block pl-[18px] text-[14px] leading-snug text-muted">{z.d}</span>
                    </button>
                  </li>
                ))}
              </ul>
              <div className="mt-9 flex flex-wrap items-center gap-6">
                <Link href="#walk" className="btn btn-primary">Walk through it in 3D <ArrowRight size={17} aria-hidden /></Link>
                <Link href={`/cottages#${c.id}`} className="link text-[14px] uppercase tracking-[0.1em]">More on the {c.name.toLowerCase()}</Link>
              </div>
            </motion.div>
          </AnimatePresence>
        </div>
      </div>
    </section>
  );
}
