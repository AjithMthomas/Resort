import type { Metadata } from "next";
import credits from "../../../public/img/wayanad/credits.json";
import sounds from "../../../public/audio/seasons/credits.json";
import { EXPERIENCES, FROM_THE_LAND, PLACES, SEASONS, TRADITIONS } from "@/content/site";

export const metadata: Metadata = { title: "Photo and sound credits", description: "Credits and licences for the photographs and sound recordings used on this site." };

const USED = new Set<string>([...SEASONS, ...FROM_THE_LAND, ...PLACES, ...EXPERIENCES, TRADITIONS].map((p) => p.photo).concat(["f51645370", "f67641921", "f175957552", "f140407889", "f12046839"]));

export default function Credits() {
  const list = credits.photos.filter((p) => USED.has(p.id));
  return (
    <section data-tone="light" className="band pt-[calc(var(--header-h)+80px)]">
      <div className="wrap max-w-3xl">
        <h1 className="h2">Photo and sound credits</h1>
        <p className="lead mt-6">Photographs of Wayanad from Wikimedia Commons, used under their licences. Cottage images are artist&apos;s impressions rendered for this site.</p>
        <ul className="rules mt-8">
          {list.map((p) => (
            <li key={p.id}>
              <a href={p.page} target="_blank" rel="noopener" className="link">{p.alt}</a>
              <span className="text-muted"> by {p.by}, </span>
              <a href={p.licenceUrl} target="_blank" rel="noopener license" className="link !font-medium">{p.licence}</a>
            </li>
          ))}
        </ul>
        <h2 className="mt-14 font-display text-[28px] uppercase text-heading">Sound credits</h2>
        <p className="mt-4 text-muted">{sounds.note}</p>
        <ul className="rules mt-6">
          {sounds.sounds.map((s) => (
            <li key={s.id}>
              <a href={s.page} target="_blank" rel="noopener" className="link">{s.title}</a>
              <span className="text-muted"> by {s.by}, </span>
              <a href={s.licenceUrl} target="_blank" rel="noopener license" className="link !font-medium">{s.licence}</a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}
