import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight, BedDouble, Check, CookingPot, Sun } from "lucide-react";
import PageHero from "@/components/site/PageHero";
import PlanExplorer from "@/components/site/PlanExplorer";
import AcrossRoad from "@/components/home/AcrossRoad";
import { COTTAGE_TYPES } from "@/content/site";

export const metadata: Metadata = {
  title: "Cottages",
  description: "Pool cottages 01 and 03 and garden cottages 02, 04 and 05 at Kenichira, Wayanad: open kitchen, bed facing the glass, private pool or walled garden.",
};

const ROOMS = [
  { icon: CookingPot, title: "Open kitchen", line: "An L-shaped counter with hob, sink, fridge and microwave, open to the room. Make tea before anyone else is up." },
  { icon: BedDouble, title: "Bed facing the glass", line: "The bed faces the sliding glass, so the first thing you see in the morning is the water or the garden." },
  { icon: Sun, title: "Your own outdoor room", line: "A walled yard with a stone deck, planting along the wall and soft lights for the evening." },
];

export default function Cottages() {
  return (
    <>
      <PageHero fog={false} photo="f12046839" alt="Clouds over the forested Wayanad ghats" title="Cottages with a pool or a garden">
        Every cottage has the same calm plan: a sit-out at the door, an open kitchen, a bedroom of 3.5 × 4.8 m with the bed facing the glass, and an accessible bathroom.
      </PageHero>

      {COTTAGE_TYPES.map((c, i) => (
        <section key={c.id} id={c.id} data-tone="light" aria-labelledby={`${c.id}-title`} className={`band overflow-hidden ${i % 2 ? "" : "band-alt"}`}>
          <div className="wrap grid items-center gap-14 lg:grid-cols-12">
            <div className={`ghost-wrap lg:col-span-5 ${i % 2 ? "lg:order-2 lg:col-start-8" : ""}`}>
              <span className="ghost" aria-hidden>{c.id === "pool" ? "Pool" : "Garden"}</span>
              <h2 id={`${c.id}-title`} className="h2">{c.name}</h2>
              <p className="meta mt-3">{c.numbers}</p>
              <p className="lead mt-7">{c.line}</p>
              <ul className="rules mt-8">
                {c.facts.map((f) => <li key={f}><Check size={20} strokeWidth={1.6} className="mt-0.5 shrink-0 text-brand" aria-hidden /> {f}</li>)}
              </ul>
              <Link href="/contact" className="btn btn-primary mt-9">Ask about the {c.name.toLowerCase()} <ArrowRight size={17} aria-hidden /></Link>
            </div>
            <div className={`lg:col-span-7 ${i % 2 ? "lg:order-1" : ""}`}>
              <PlanExplorer variant={c.id} />
            </div>
          </div>
        </section>
      ))}

      <section data-tone="light" aria-labelledby="inside-title" className="band band-alt overflow-hidden">
        <div className="wrap">
          <div className="ghost-wrap">
            <span className="ghost" aria-hidden>Inside</span>
            <h2 id="inside-title" className="h2">Inside every cottage</h2>
          </div>
          <ul className="mt-16 grid gap-6 md:grid-cols-3">
            {ROOMS.map(({ icon: Icon, title, line }) => (
              <li key={title} className="rounded-[20px] bg-white p-8 ring-1 ring-line">
                <span className="grid h-14 w-14 place-items-center rounded-full bg-heading text-white"><Icon size={26} strokeWidth={1.6} aria-hidden /></span>
                <span className="h3 mt-6 block">{title}</span>
                <span className="mt-2 block text-[16px] leading-relaxed text-muted">{line}</span>
              </li>
            ))}
          </ul>
          <Link href="/#walk" className="btn btn-primary mt-14">Walk through Cottage 01 in 3D <ArrowRight size={17} aria-hidden /></Link>
        </div>
      </section>
      <AcrossRoad next="var(--deep)" />
    </>
  );
}
