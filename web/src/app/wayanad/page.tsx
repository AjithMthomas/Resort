import type { Metadata } from "next";
import PageHero from "@/components/site/PageHero";
import Seasons from "@/components/home/Seasons";
import Land from "@/components/home/Land";
import Traditions from "@/components/home/Traditions";
import Explore from "@/components/home/Explore";

export const metadata: Metadata = {
  title: "Wayanad",
  description: "Misty winters, golden summers and the monsoon; coffee, pepper, tea and rice; Edakkal, Thirunelli, Chembra, Banasura and the sanctuaries. Wayanad around Kenichira.",
};

export default function Wayanad() {
  return (
    <>
      <PageHero fog={false} photo="hero-chembra" alt="Chembra Peak above the forests and plantations of Wayanad" title="Wayanad, season by season" tear="var(--forest)">
        A high green plateau in the Western Ghats, where coffee and pepper grow under the shade trees and the weather changes the whole landscape through the year.
      </PageHero>
      <Seasons />
      <Land />
      <Traditions />
      <Explore />
    </>
  );
}
