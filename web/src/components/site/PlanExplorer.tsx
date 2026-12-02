"use client";

import { useState } from "react";
import CottagePlan, { ZONES, type Zone } from "./CottagePlan";

/** The plan of one cottage type with its rooms listed under it; pointing at either lights both. */
export default function PlanExplorer({ variant }: { variant: "pool" | "garden" }) {
  const [zone, setZone] = useState<Zone | null>(null);
  return (
    <div className="rounded-[28px] bg-white p-5 ring-1 ring-line sm:p-8">
      <CottagePlan variant={variant} active={zone} onZone={setZone} className="mx-auto block w-full max-w-[440px]" />
      <ul className="mt-6 grid grid-cols-2 gap-1 sm:grid-cols-3" aria-label="Rooms">
        {ZONES[variant].map((z) => (
          <li key={z.id}>
            <button type="button" onMouseEnter={() => setZone(z.id)} onMouseLeave={() => setZone(null)} onFocus={() => setZone(z.id)} onBlur={() => setZone(null)}
              className={`flex min-h-[44px] w-full items-center gap-2 rounded-full px-3 text-left text-[14px] font-semibold text-forest transition-colors duration-300 ${zone === z.id ? "bg-leaf/15" : "hover:bg-paper-alt"}`}>
              <span className={`h-2 w-2 shrink-0 rounded-full ${zone === z.id ? "bg-brand" : "bg-leaf"}`} aria-hidden />{z.name}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
