import type { Metadata } from "next";
import Enquiry from "@/components/site/Enquiry";
import Photo from "@/components/site/Photo";

export const metadata: Metadata = {
  title: "Enquire",
  description: "Send your dates and number of guests on WhatsApp. We reply with availability and rates for the pool and garden cottages.",
};

export default function Contact() {
  return (
    <section data-tone="dark" aria-labelledby="contact-title" className="relative min-h-[100svh] overflow-hidden bg-deep text-white">
      <div className="absolute inset-0">
        <Photo id="f51645370" alt="" sizes="100vw" eager className="h-full w-full" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,60,48,.6)_0%,rgba(30,60,48,.75)_60%,var(--deep)_100%)]" />
      <div className="fog" aria-hidden />
      <div className="wrap relative grid gap-12 pb-24 pt-[calc(var(--header-h)+72px)] lg:grid-cols-12 lg:items-center">
        <div className="hero-copy lg:col-span-5">
          <h1 id="contact-title" className="display text-[clamp(52px,7vw,110px)] text-white">Ask about your dates</h1>
          <p className="mt-6 max-w-md text-[18px] leading-relaxed text-white/90">
            Choose your dates, guests and cottage. WhatsApp opens with the message written; send it and we reply with availability and rates.
          </p>
        </div>
        <div className="hero-bar lg:col-span-6 lg:col-start-7">
          <Enquiry tone="dark" />
        </div>
      </div>
    </section>
  );
}
