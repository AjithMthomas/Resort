"use client";

import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "motion/react";
import { ArrowUpRight, MapPin, Navigation, X } from "lucide-react";
import Photo from "@/components/site/Photo";
import { PLACES, PLACE_KINDS, SITE, type PlaceKind } from "@/content/site";

const EASE = [0.16, 1, 0.3, 1] as const;
const HOME = `${SITE.lat},${SITE.lng}`;
const query = (p: (typeof PLACES)[number]) => p.q ?? `${p.name}, Wayanad`;
const embed = (to?: string) =>
  to
    ? `https://maps.google.com/maps?saddr=${HOME}&daddr=${encodeURIComponent(to)}&output=embed`
    : `https://maps.google.com/maps?q=${HOME}&z=10&output=embed`;
const directions = (to: string) => `https://www.google.com/maps/dir/?api=1&origin=${HOME}&destination=${encodeURIComponent(to)}`;

/** Places to explore: filter by kind; choosing a card draws the road to it from the resort on a live Google map. */
export default function Explore({ limit }: { limit?: number }) {
  const [kind, setKind] = useState<PlaceKind | "all">("all");
  const [picked, setPicked] = useState<string | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const list = useMemo(() => PLACES.filter((p) => kind === "all" || p.kind === kind).slice(0, limit), [kind, limit]);
  const place = PLACES.find((p) => p.name === picked);

  const pick = (name: string) => {
    setPicked((cur) => (cur === name ? null : name));
    if (innerWidth < 1024) mapRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  return (
    <section id="explore" data-tone="light" aria-labelledby="explore-title" className="band overflow-hidden">
      <div className="wrap">
        <div className="ghost-wrap grid gap-6 md:grid-cols-12 md:items-end">
          <span className="ghost" aria-hidden>Explore</span>
          <h2 id="explore-title" className="h2 max-w-[14ch] md:col-span-7">So much of Wayanad to explore</h2>
          <p className="lead max-w-[46ch] md:col-span-5">Peaks, caves, falls, sanctuaries, tribal heritage and old temples, all around Kenichira. Pick a place to see the road from the resort. We arrange the car and the day.</p>
        </div>

        <div role="group" aria-label="Filter places" className="mt-12 flex flex-wrap gap-2">
          {PLACE_KINDS.map((k) => (
            <button key={k.id} type="button" onClick={() => setKind(k.id)} aria-pressed={kind === k.id}
              className={`relative min-h-[44px] rounded-full px-5 text-[13px] font-semibold uppercase tracking-[0.08em] ring-1 transition-colors duration-300 ${kind === k.id ? "text-white ring-brand" : "text-forest ring-line hover:ring-brand"}`}>
              {kind === k.id && <motion.span layoutId="kind-pill" className="absolute inset-0 -z-[1] rounded-full bg-brand" transition={{ duration: 0.45, ease: EASE }} />}
              <span className="relative">{k.label}</span>
            </button>
          ))}
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-12">
          {/* live Google map, sticky beside the list on large screens */}
          <div className="lg:col-span-5" ref={mapRef}>
            <div className="lg:sticky lg:top-24">
              <div className="overflow-hidden rounded-[28px] bg-paper-alt ring-1 ring-line">
                <div className="flex min-h-[64px] items-center justify-between gap-3 bg-forest px-5 py-3 text-white">
                  <p className="flex min-w-0 items-center gap-2.5 text-[14px] font-semibold" aria-live="polite">
                    {place ? <Navigation size={17} strokeWidth={1.6} className="shrink-0 text-leaf" aria-hidden /> : <MapPin size={17} strokeWidth={1.6} className="shrink-0 text-leaf" aria-hidden />}
                    <span className="truncate">{place ? `Kenichira to ${place.name}` : "The resort at Kenichira"}</span>
                  </p>
                  {place && (
                    <span className="flex shrink-0 items-center gap-1">
                      <a href={directions(query(place))} target="_blank" rel="noopener" className="inline-flex min-h-[36px] items-center gap-1 rounded-full bg-white px-3.5 text-[12px] font-semibold uppercase tracking-[0.06em] text-forest transition-colors hover:bg-leaf">
                        Directions <ArrowUpRight size={14} aria-hidden />
                      </a>
                      <button type="button" onClick={() => setPicked(null)} aria-label="Back to the resort" className="grid h-9 w-9 place-items-center rounded-full text-white/80 hover:bg-white/10 hover:text-white">
                        <X size={17} aria-hidden />
                      </button>
                    </span>
                  )}
                </div>
                <iframe key={picked ?? "home"} src={embed(place && query(place))} title={place ? `Map: the road from the resort to ${place.name}` : "Map: the resort at Kenichira, Wayanad"}
                  loading="lazy" referrerPolicy="no-referrer-when-downgrade" className="block aspect-[4/3] w-full border-0 lg:aspect-[4/5]" />
              </div>
            </div>
          </div>

          <ul className="grid gap-x-6 gap-y-10 sm:grid-cols-2 lg:col-span-7">
            <AnimatePresence mode="popLayout" initial={false}>
              {list.map((p, i) => {
                const on = picked === p.name;
                return (
                  <motion.li key={p.name} layout initial={{ opacity: 0, y: 24 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, scale: 0.96 }}
                    transition={{ duration: 0.5, ease: EASE }}>
                    <button type="button" onClick={() => pick(p.name)} aria-pressed={on} className="group block w-full text-left card-lift">
                      <span className="relative block">
                        <Photo id={p.photo} alt={p.alt} ratio="4 / 3" sizes="(min-width: 1024px) 360px, (min-width: 640px) 50vw, 100vw" brush={(["a", "c", "b", "d"] as const)[i % 4]} />
                        <span className={`absolute bottom-4 left-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-[12px] font-semibold uppercase tracking-[0.06em] transition-all duration-300 ${on ? "bg-brand text-white" : "bg-white/92 text-forest opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100"}`}>
                          <Navigation size={13} strokeWidth={1.6} aria-hidden /> {on ? "On the map" : "Show the road"}
                        </span>
                      </span>
                      <span className="mt-5 flex items-center justify-between gap-3">
                        <span className={`font-display text-[24px] uppercase tracking-wide transition-colors ${on ? "text-brand" : "text-heading"}`}>{p.name}</span>
                        <MapPin size={20} strokeWidth={1.6} className={`shrink-0 transition-colors ${on ? "text-brand" : "text-sage"}`} aria-hidden />
                      </span>
                      <span className="mt-1 block text-[15px] leading-relaxed text-muted">{p.line}</span>
                    </button>
                  </motion.li>
                );
              })}
            </AnimatePresence>
          </ul>
        </div>
      </div>
    </section>
  );
}
