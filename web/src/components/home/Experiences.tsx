import Link from "next/link";
import { ArrowRight } from "lucide-react";
import Photo from "@/components/site/Photo";
import { EXPERIENCES } from "@/content/site";

/** An editorial spread, not a card row: one large lead, three that step down beside it. */
export default function Experiences() {
  const [lead, ...rest] = EXPERIENCES;
  return (
    <section id="experiences" data-tone="light" aria-labelledby="exp-title" className="band overflow-hidden">
      <div className="wrap">
        <div className="ghost-wrap mx-auto max-w-4xl text-center">
          <span className="ghost" style={{ left: 0, right: 0, display: "flex", justifyContent: "center" }} aria-hidden>Slow days</span>
          <h2 id="exp-title" className="h2 mx-auto max-w-[16ch]">Slow days, good food, open fires</h2>
          <p className="lead mx-auto mt-6 max-w-[56ch]">Stay in and cook, or let us arrange the day: meals, a campfire, a walk through the coffee, a car to the hills.</p>
        </div>

        <div className="mt-16 grid gap-x-8 gap-y-14 lg:grid-cols-12">
          <article className="hover-zoom lg:col-span-7 lg:row-span-3">
            <Photo id={lead.photo} alt={lead.alt} ratio="4 / 5" sizes="(min-width: 1024px) 720px, 100vw" brush="a" paint className="max-h-[78vh] w-full" />
            <h3 className="h3 mt-7">{lead.name}</h3>
            <p className="lead mt-3">{lead.line}</p>
          </article>
          {rest.map((e, i) => (
            <article key={e.id} className={`hover-zoom grid grid-cols-[42%_1fr] items-center gap-6 lg:col-span-5 ${i === 1 ? "lg:translate-x-10" : ""}`}>
              <Photo id={e.photo} alt={e.alt} ratio="1 / 1" sizes="(min-width: 1024px) 220px, 40vw" brush={(["b", "c", "d"] as const)[i]} paint paintDelay={0.1 * i} />
              <div>
                <h3 className="h3">{e.name}</h3>
                <p className="mt-2 text-[16px] leading-relaxed text-muted">{e.line}</p>
              </div>
            </article>
          ))}
          <div className="lg:col-span-5">
            <Link href="/contact" className="link text-[15px] uppercase tracking-[0.12em]">Ask us to plan your days <ArrowRight size={18} aria-hidden /></Link>
          </div>
        </div>
      </div>
      <div className="tear-in-bottom tear-b" style={{ ["--tear" as string]: "var(--forest)" }} aria-hidden />
    </section>
  );
}
