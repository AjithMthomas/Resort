import Enquiry from "@/components/site/Enquiry";
import Photo from "@/components/site/Photo";

/** The close: misty forest, the enquiry panel, flowing into the footer's deep green. */
export default function Close() {
  return (
    <section id="enquire" data-tone="dark" aria-labelledby="close-title" className="relative overflow-hidden bg-deep pb-0 pt-[clamp(120px,16vh,200px)] text-white">
      <div className="absolute inset-0" data-depth="0.12">
        <Photo id="f51645370" alt="" sizes="100vw" className="h-[115%] w-full" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(30,60,48,.55)_0%,rgba(30,60,48,.55)_45%,var(--deep)_96%)]" />
      <div className="fog" aria-hidden />
      <div className="fog fog-2" aria-hidden />
      <div className="tear-in-top tear-b" style={{ ["--tear" as string]: "var(--paper-alt)" }} aria-hidden />
      <div className="wrap relative grid gap-12 pb-24 lg:grid-cols-12 lg:items-center">
        <div className="lg:col-span-5">
          <h2 id="close-title" className="display text-[clamp(48px,6.5vw,104px)] text-white">Come and stay a while</h2>
          <p className="mt-6 max-w-md text-[18px] leading-relaxed text-white/90">
            Send your dates and how many of you are coming. We reply on WhatsApp with what is free and the rates.
          </p>
        </div>
        <div className="lg:col-span-6 lg:col-start-7">
          <Enquiry tone="dark" />
        </div>
      </div>
    </section>
  );
}
