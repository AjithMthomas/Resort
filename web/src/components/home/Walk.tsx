import FrameSequence from "@/components/journey/FrameSequence";
import type { Journey } from "@/journey/types";

const STEPS = ["Up the steps", "The door opens", "Open kitchen", "From the bed", "Into the pool"];

/** Forest band introducing the 3D walk, flowing straight into the scroll-driven frames. */
export default function Walk({ journey }: { journey: Journey }) {
  return (
    <div id="walk" className="scroll-mt-0">
      <section data-tone="dark" aria-labelledby="walk-title" className="band band-dark overflow-hidden !pb-24">
        <div className="tear-in-top" aria-hidden />
        <div className="wrap grid gap-12 lg:grid-cols-12 lg:items-end">
          <div className="ghost-wrap lg:col-span-7">
            <span className="ghost" aria-hidden>Walk in</span>
            <h2 id="walk-title" className="h2 max-w-[14ch]">Walk into Cottage 01 before you book</h2>
          </div>
          <div className="lg:col-span-5">
            <p className="lead">
              Scroll, and you walk it at eye height: from the road, through the door, past the open kitchen, onto the bed and out to the pool. The morning mist lifts into sunlight as you go; switch to night to see it with every light on.
            </p>
            <ol className="mt-8 flex flex-wrap gap-2" aria-label="What you will see">
              {STEPS.map((s, i) => (
                <li key={s} className="rounded-full border border-white/25 px-4 py-2 text-[13px] font-semibold uppercase tracking-[0.1em] text-on-dark">
                  <span className="mr-2 text-leaf">{i + 1}</span>{s}
                </li>
              ))}
            </ol>
          </div>
        </div>
      </section>
      <FrameSequence journey={journey} />
    </div>
  );
}
