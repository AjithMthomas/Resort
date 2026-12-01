import type { Metadata } from "next";
import Arrive from "@/components/home/Arrive";
import Explore from "@/components/home/Explore";
import Close from "@/components/home/Close";

export const metadata: Metadata = {
  title: "Getting here",
  description: "How to reach Kenichira in Wayanad, Kerala: by air via Kozhikode or Kannur, by train to Kozhikode, and by road up the ghats.",
};

export default function Location() {
  return (
    <>
      <Arrive asPage />
      <Explore limit={6} />
      <Close />
    </>
  );
}
