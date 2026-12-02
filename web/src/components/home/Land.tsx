import Photo from "@/components/site/Photo";
import { FROM_THE_LAND } from "@/content/site";

/** What grows around Kenichira: four tall brush-edged frames stepping down the page. */
export default function Land() {
  return (
    <section id="land" data-tone="light" aria-labelledby="land-title" className="band band-alt overflow-hidden">
      <div className="tear-in-top" style={{ ["--tear" as string]: "var(--forest)" }} aria-hidden />
      <div className="wrap">
        <div className="grid gap-14 lg:grid-cols-12">
          {/* the lead crop, large, with the heading beside it */}
          <figure className="hover-zoom lg:col-span-6 lg:row-span-2">
            <Photo id={FROM_THE_LAND[0].photo} alt={FROM_THE_LAND[0].alt} ratio="4 / 5" sizes="(min-width: 1024px) 600px, 100vw" brush="d" paint />
            <figcaption className="mt-5">
              <span className="block font-display text-[26px] uppercase tracking-wide text-heading">{FROM_THE_LAND[0].name}</span>
              <span className="mt-1 block text-[16px] leading-relaxed text-muted">{FROM_THE_LAND[0].line}</span>
            </figcaption>
          </figure>
          <div className="ghost-wrap lg:col-span-6 lg:pt-10">
            <span className="ghost" aria-hidden>Harvest</span>
            <h2 id="land-title" className="h2 max-w-[12ch]">Coffee, pepper, tea and rice</h2>
            <p className="lead mt-6 max-w-[52ch]">The hills around Kenichira are working farms: coffee and pepper under the shade trees, tea on the slopes, scented rice in the valleys. Two of these crops carry Geographical Indication tags.</p>
          </div>
        <div className="grid grid-cols-2 gap-x-5 gap-y-12 sm:grid-cols-3 lg:col-span-6 lg:gap-x-6">
          {FROM_THE_LAND.slice(1).map((c, i) => (
            <figure key={c.name} className={`hover-zoom ${i === 1 ? "sm:mt-14" : ""}`}>
              <Photo id={c.photo} alt={c.alt} ratio="3 / 4" sizes="(min-width: 1024px) 190px, 33vw" brush={(["b", "c", "a"] as const)[i]} paint paintDelay={0.08 * i} />
              <figcaption className="mt-5">
                <span className="block font-display text-[22px] uppercase tracking-wide text-heading">{c.name}</span>
                <span className="mt-1 block text-[15px] leading-relaxed text-muted">{c.line}</span>
              </figcaption>
            </figure>
          ))}
        </div>
        </div>
      </div>
    </section>
  );
}
