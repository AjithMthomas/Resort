import SitePlan from "./SitePlan";

export default function AcrossRoad({ next = "var(--paper)" }: { next?: string }) {
  return (
    <section id="across-the-road" data-tone="dark" aria-labelledby="road-title" className="band band-dark overflow-hidden">
      <div className="tear-in-top tear-b" aria-hidden />
      <div className="wrap">
        <div className="ghost-wrap max-w-3xl">
          <span className="ghost" aria-hidden>Play</span>
          <h2 id="road-title" className="h2">Pool and play across the road</h2>
          <p className="lead mt-7">
            Reception and the five cottages line one side of the resort road. Cross it for the common pool, a game of tennis, the treehouse and room for children to run.
          </p>
        </div>
        <div className="mt-16">
          <SitePlan />
        </div>
      </div>
      <div className="tear-in-bottom tear-flip" style={{ ["--tear" as string]: next }} aria-hidden />
    </section>
  );
}
