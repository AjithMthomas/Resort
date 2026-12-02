import { Car, MapPin, Plane } from "lucide-react";
import Photo from "@/components/site/Photo";
import { SITE } from "@/content/site";

const LEGS = [
  { icon: Plane, t: "Fly or take the train to the coast", d: "Kozhikode (Calicut) and Kannur airports have flights from the main Indian cities and the Gulf. Kozhikode is also the closest major railway station." },
  { icon: Car, t: "Climb the ghat road", d: "From the coast the road climbs the hairpin bends into Wayanad, with the valley falling away below." },
  { icon: MapPin, t: "Arrive at Kenichira", d: "We share directions with every booking, or send a car to meet you." },
];

/** One heading (the place, set large), then the journey as a route line beside the ghat road. */
export default function Arrive({ asPage = false }: { asPage?: boolean }) {
  const H = asPage ? "h1" : "h2";
  return (
    <section id="visit" data-tone="light" aria-labelledby="arrive-title" className={`band band-alt overflow-hidden ${asPage ? "!pt-[calc(var(--header-h)+80px)]" : ""}`}>
      <div className="wrap">
        <H id="arrive-title" className="font-display text-[clamp(56px,10vw,168px)] font-semibold uppercase leading-[0.9] text-forest">
          <span className="sr-only">Getting here: </span>
          <a href={SITE.mapSearch} target="_blank" rel="noopener" className="group">
            <span className="bg-[linear-gradient(var(--leaf),var(--leaf))] bg-[length:0_6px] bg-[position:0_92%] bg-no-repeat transition-[background-size] duration-700 ease-[cubic-bezier(.16,1,.3,1)] group-hover:bg-[length:100%_6px]">Kenichira,</span>
            <br />
            <span className="text-brand">Wayanad</span>
          </a>
        </H>

        <div className="mt-16 grid gap-14 lg:grid-cols-12 lg:items-center">
          <div className="lg:col-span-7">
            <Photo id="f177075072" alt="The ghat road winding down the valley below Lakkidi, the gateway to Wayanad" ratio="16 / 10" sizes="(min-width: 1024px) 720px, 100vw" brush="c" paint />
          </div>
          <ol className="relative lg:col-span-5" aria-label="The way here">
            <span aria-hidden className="absolute bottom-6 left-[23px] top-6 w-[2px] bg-[repeating-linear-gradient(180deg,var(--sage)_0_8px,transparent_8px_16px)]" />
            {LEGS.map(({ icon: Icon, t, d }, i) => (
              <li key={t} className="relative flex gap-6 pb-10 last:pb-0">
                <span className={`relative z-[1] grid h-12 w-12 shrink-0 place-items-center rounded-full ${i === LEGS.length - 1 ? "bg-brand text-white" : "bg-white text-brand ring-2 ring-sage"}`}>
                  <Icon size={22} strokeWidth={1.6} aria-hidden />
                </span>
                <span>
                  <span className="block font-display text-[26px] uppercase leading-tight text-heading">{t}</span>
                  <span className="mt-2 block max-w-[46ch] text-[16px] leading-relaxed text-muted">{d}</span>
                </span>
              </li>
            ))}
          </ol>
        </div>
      </div>
    </section>
  );
}
