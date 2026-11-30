import FrameSequence from "@/components/journey/FrameSequence";
import { cottage01Partial } from "@/journey/cottage01";

export default function Home() {
  return (
    <main>
      <FrameSequence journey={cottage01Partial} />
      <section className="grid min-h-[60svh] place-items-center bg-white px-6 text-center">
        <div>
          <p className="text-sm uppercase tracking-[0.3em] text-neutral-500">Prototype</p>
          <h2 className="mt-3 text-3xl font-semibold">End of the rendered part (pool section still rendering)</h2>
          <p className="mt-3 text-neutral-600">Next: Cottage 02, the common pool, kids&apos; area, tennis court and treehouse.</p>
        </div>
      </section>
    </main>
  );
}
