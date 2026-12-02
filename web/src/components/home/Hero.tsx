import Link from "next/link";
import { ArrowDown } from "lucide-react";
import { EnquiryBar } from "@/components/site/Enquiry";

/**
 * First viewport: Chembra Peak, full bleed, drifting slowly against the scroll. One aligned column on the
 * left edge of the wrap: the h1, one line of promise, the walk-through link, then a compact enquiry bar
 * on the same edge. The landscape keeps the rest of the screen. A torn white edge closes it.
 */
export default function Hero() {
  const src = (n: number) => `/img/wayanad/hero-chembra-${n}.jpg`;
  return (
    <section data-tone="dark" aria-labelledby="hero-title" className="relative h-[100svh] min-h-[680px] overflow-hidden bg-forest text-white">
      <div className="absolute inset-[-6%_0_0_0]" data-depth="0.16">
        <img src={src(2560)} srcSet={`${src(900)} 900w, ${src(1440)} 1440w, ${src(2560)} 2560w`} sizes="100vw" alt=""
          width={2560} height={1440} fetchPriority="high" className="hero-bg h-full w-full object-cover object-[40%_30%]" />
      </div>
      {/* legibility: a soft shade on the left and toward the bottom, the peak stays clear */}
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,30,16,.35)_0%,rgba(10,30,16,0)_22%,rgba(10,30,16,0)_45%,rgba(8,26,14,.82)_100%)]" />
      <div className="absolute inset-0 bg-[linear-gradient(90deg,rgba(8,26,14,.45)_0%,rgba(8,26,14,0)_55%)]" />
      {/* mist spread across the valley: a wide high bank drifting one way, a lower one the other */}
      <div className="fog !bottom-[30%] !h-[42%] opacity-75" aria-hidden />
      <div className="fog fog-2 !bottom-[12%] !h-[40%] !opacity-60" aria-hidden />

      <div className="wrap relative z-[2] flex h-full flex-col justify-end pb-[calc(clamp(44px,6vw,110px)+24px)]">
        <div className="hero-copy max-w-[640px]">
          <h1 id="hero-title" className="font-display text-[clamp(40px,4.6vw,72px)] font-semibold uppercase leading-[1.02] tracking-[0.005em] text-white [text-wrap:balance] drop-shadow-[0_4px_30px_rgba(0,0,0,.3)]">
            Private pool cottages in the hills of Wayanad
          </h1>
          <p className="mt-5 max-w-[46ch] text-[16px] leading-[1.7] text-white/88 md:text-[17px]">
            Five cottages at Kenichira. Wake up to your own pool, walk the coffee estates, come back to a Kerala meal.
          </p>
          <Link href="#walk" className="group mt-6 inline-flex items-center gap-3 text-[13px] font-semibold uppercase tracking-[0.14em] text-white">
            <span className="grid h-10 w-10 place-items-center rounded-full ring-1 ring-white/55 transition-colors duration-300 group-hover:bg-white group-hover:text-forest">
              <ArrowDown size={16} aria-hidden />
            </span>
            Walk through a cottage
          </Link>
        </div>
        <div className="hero-bar mt-9 max-w-[920px]">
          <EnquiryBar />
        </div>
      </div>
      <div className="tear-in-bottom" aria-hidden />
    </section>
  );
}
