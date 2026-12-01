import { existsSync } from "node:fs";
import path from "node:path";
import Hero from "@/components/home/Hero";
import Intro from "@/components/home/Intro";
import Walk from "@/components/home/Walk";
import Cottages from "@/components/home/Cottages";
import AcrossRoad from "@/components/home/AcrossRoad";
import Experiences from "@/components/home/Experiences";
import Seasons from "@/components/home/Seasons";
import Land from "@/components/home/Land";
import Explore from "@/components/home/Explore";
import Arrive from "@/components/home/Arrive";
import Close from "@/components/home/Close";
import { cottage01Partial, cottage01Production } from "@/journey/cottage01";

/** the finished production walk once it has been encoded, else the in-progress preview */
function walkJourney() {
  const has = (dir: string) => existsSync(path.join(process.cwd(), "public", "journey", dir, "manifest.json"));
  if (!has("cottage01")) return cottage01Partial;
  // the night walk switches on by itself once its frames are encoded
  return has("cottage01_night") ? { ...cottage01Production, night: { path: "/journey/cottage01_night" } } : cottage01Production;
}

export default function Home() {
  return (
    <>
      <Hero />
      <Intro />
      <Walk journey={walkJourney()} />
      <Cottages />
      <AcrossRoad />
      <Experiences />
      <Seasons />
      <Land />
      <Explore limit={8} />
      <Arrive />
      <Close />
    </>
  );
}
