import Photo from "@/components/site/Photo";
import { TRADITIONS } from "@/content/site";

export default function Traditions() {
  return (
    <section id="traditions" data-tone="dark" aria-labelledby="trad-title" className="band band-deep overflow-hidden">
      <div className="tear-in-top" style={{ ["--tear" as string]: "var(--paper-alt)" }} aria-hidden />
      <div className="wrap grid items-center gap-14 lg:grid-cols-12">
        <div className="ghost-wrap lg:col-span-6">
          <span className="ghost" aria-hidden>Stories</span>
          <h2 id="trad-title" className="h2 max-w-[12ch]">Old stories in the hills</h2>
          {TRADITIONS.paragraphs.map((p) => <p key={p} className="lead mt-7">{p}</p>)}
        </div>
        <div className="lg:col-span-6">
          <Photo id={TRADITIONS.photo} alt={TRADITIONS.alt} ratio="4 / 3" sizes="(min-width: 1024px) 600px, 100vw" brush="b" paint />
        </div>
      </div>
      <div className="tear-in-bottom tear-flip" aria-hidden />
    </section>
  );
}
