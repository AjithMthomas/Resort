import Link from "next/link";
import { ArrowRight, BedDouble, CookingPot, Trees, Waves } from "lucide-react";
import Photo from "@/components/site/Photo";

const FACTS = [
  { icon: Waves, t: "Private plunge pool", d: "in Cottages 01 and 03" },
  { icon: BedDouble, t: "Bed facing the view", d: "pool or walled garden" },
  { icon: CookingPot, t: "Open kitchen", d: "or Kerala meals on request" },
  { icon: Trees, t: "Five cottages only", d: "on a quiet plot at Kenichira" },
];

/** Story on the left; on the right a brush-painted Wayanad landscape, a second view overlapping its lower-left
 *  corner and the green fact panel overlapping its lower-right, as in the client's reference. */
export default function Intro() {
  return (
    <section data-tone="light" aria-labelledby="intro-title" className="band overflow-hidden">
      <div className="wrap grid items-center gap-16 lg:grid-cols-12 lg:gap-8">
        <div className="ghost-wrap lg:col-span-5">
          <span className="ghost" aria-hidden>Kenichira</span>
          <h2 id="intro-title" className="h2 max-w-[12ch]">Five cottages, one quiet hillside</h2>
          <p className="lead mt-8">
            On a green plot at Kenichira, in the middle of Wayanad, five cottages face a quiet resort road. Each is one calm room: a sit-out at the door, an open kitchen, and a bed that faces the glass.
          </p>
          <p className="lead mt-5">
            Two open onto their own walled plunge pool, three onto a private garden. Across the road wait the common pool, a tennis court, a treehouse and space for children to play.
          </p>
          <Link href="/cottages" className="link mt-9 text-[15px] uppercase tracking-[0.12em]">
            See the cottages <ArrowRight size={18} aria-hidden />
          </Link>
        </div>

        <div className="relative pb-40 lg:col-span-7 lg:pb-28">
          <Photo id="f175957552" alt="Cloud resting on the Banasura hills, with forest and plantations below"
            ratio="16 / 11" sizes="(min-width: 1024px) 720px, 100vw" brush="a" paint />
          <Photo id="f140407889" alt="Tea bushes and tall shade trees on a Wayanad hillside"
            ratio="4 / 3" sizes="(min-width: 1024px) 280px, 45vw" brush="b" paint paintDelay={0.3}
            className="absolute bottom-0 left-[-4%] w-[46%] lg:w-[40%]" />
          <ul className="absolute bottom-6 right-0 grid w-[52%] grid-cols-2 gap-px overflow-hidden rounded-[20px] text-white shadow-[0_30px_60px_-28px_rgba(10,40,20,.6)] max-sm:hidden lg:w-[56%]"
            style={{ background: "#3f8a5e" }}>
            {FACTS.map(({ icon: Icon, t, d }) => (
              <li key={t} className="bg-heading p-5">
                <Icon size={26} strokeWidth={1.5} aria-hidden />
                <p className="mt-3 font-display text-[18px] uppercase leading-tight tracking-wide">{t}</p>
                <p className="mt-1 text-[14px] leading-snug text-white/85">{d}</p>
              </li>
            ))}
          </ul>
        </div>
        {/* phones: the facts as a full-width panel under the pictures */}
        <ul className="-mt-8 grid grid-cols-2 gap-px overflow-hidden rounded-[20px] text-white sm:hidden" style={{ background: "#3f8a5e" }}>
          {FACTS.map(({ icon: Icon, t, d }) => (
            <li key={t} className="bg-heading p-4">
              <Icon size={24} strokeWidth={1.5} aria-hidden />
              <p className="mt-2 font-display text-[17px] uppercase leading-tight">{t}</p>
              <p className="mt-1 text-[13.5px] leading-snug text-white/85">{d}</p>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
