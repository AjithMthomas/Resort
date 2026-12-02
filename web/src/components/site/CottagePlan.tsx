"use client";

import { motion } from "motion/react";

/**
 * Floor plan of one cottage, drawn from the permit drawings (metres; x across from the road, y back from it).
 * The road is at the bottom. Zones light up when `active` names them, so a list beside the plan can point at rooms.
 */
export type Zone = "sitout" | "kitchen" | "bed" | "dress" | "bath" | "yard";

export const ZONES: Record<"pool" | "garden", { id: Zone; name: string; d: string }[]> = {
  pool: [
    { id: "sitout", name: "Sit-out", d: "Two chairs under the roof, up three steps from the road" },
    { id: "bed", name: "Bedroom", d: "3.5 × 4.8 m, the bed facing the sliding glass" },
    { id: "kitchen", name: "Open kitchen", d: "L-shaped counter, hob, sink and fridge, open to the room" },
    { id: "dress", name: "Dressing", d: "Between the bedroom and the bathroom" },
    { id: "bath", name: "Bathroom", d: "Accessible, with slate walls" },
    { id: "yard", name: "Private plunge pool", d: "Walled, behind the bedroom glass, with a stone deck" },
  ],
  garden: [
    { id: "sitout", name: "Sit-out", d: "Two chairs under the roof, up three steps from the road" },
    { id: "bed", name: "Bedroom", d: "3.5 × 4.8 m, the bed facing the sliding glass" },
    { id: "kitchen", name: "Open kitchen", d: "L-shaped counter, hob, sink and fridge, open to the room" },
    { id: "dress", name: "Dressing", d: "Between the bedroom and the bathroom" },
    { id: "bath", name: "Bathroom", d: "Accessible, with slate walls" },
    { id: "yard", name: "Private walled garden", d: "Stone deck, two lounge chairs and a lawn" },
  ],
};

const D = 5.2, YARD = 9.05, TOP = 9.4;
const Y = (y: number) => TOP - y; // plan y (from the road) -> svg y (road at the bottom)
const R = (x0: number, y0: number, x1: number, y1: number) => ({ x: x0, y: Y(y1), width: x1 - x0, height: y1 - y0 });

// wall pieces with the door and window openings left out
const WALLS: [number, number, number, number][] = [
  [2.0, 0, 2.95, 0.2], [4.95, 0, 7.7, 0.2],                 // front, window W4 between
  [-0.06, 0, 0.26, 2.4],                                      // stone wall of the sit-out
  [2.0, 0.2, 2.2, 0.95], [2.0, 2.15, 2.2, 2.6],              // door wall (main door between)
  [0, 2.4, 2.2, 2.6],                                         // sit-out / kitchen
  [0, 2.4, 0.2, 5.2],                                         // left
  [0, 5.0, 0.45, 5.2], [1.65, 5.0, 2.2, 5.2],                // kitchen rear (window between)
  [2.0, 2.6, 2.2, 2.75], [2.0, 4.9, 2.2, 5.0],               // kitchen return (open between)
  [5.7, 0.2, 5.9, 0.45], [5.7, 1.35, 5.9, 5.0],              // partition (door to dressing)
  [7.5, 0, 7.7, 3.0], [7.5, 3.8, 7.7, 5.2],                  // right (toilet window)
  [5.9, 1.6, 6.3, 1.8], [7.1, 1.6, 7.5, 1.8],                // dressing / toilet (door)
  [5.7, 5.0, 6.2, 5.2], [7.2, 5.0, 7.7, 5.2],                // toilet rear (ventilator)
  [0, 5.2, 0.2, YARD + 0.2], [7.5, 5.2, 7.7, YARD + 0.2], [0, YARD, 7.7, YARD + 0.2], // yard walls
];
const GLASS: [number, number, number, number][] = [[2.95, 0.07, 4.95, 0.13], [0.45, 5.07, 1.65, 5.13], [6.2, 5.07, 7.2, 5.13], [7.57, 3.0, 7.63, 3.8]];

const AREA: Record<Zone, [number, number, number, number]> = {
  sitout: [0.26, 0, 2.0, 2.4], kitchen: [0.2, 2.6, 2.0, 5.0], bed: [2.2, 0.2, 5.7, 5.0],
  dress: [5.9, 0.2, 7.5, 1.6], bath: [5.9, 1.8, 7.5, 5.0], yard: [0.2, 5.2, 7.5, YARD],
};
const LABEL: Record<Zone, [number, number, string]> = {
  sitout: [1.13, 1.2, "Sit-out"], kitchen: [1.1, 3.8, "Kitchen"], bed: [3.95, 2.0, "Bedroom"],
  dress: [6.7, 0.9, "Dress"], bath: [6.7, 3.4, "Bath"], yard: [1.1, 7.6, ""],
};

export default function CottagePlan({ variant, active, onZone, className = "" }: {
  variant: "pool" | "garden"; active?: Zone | null; onZone?: (z: Zone | null) => void; className?: string;
}) {
  const on = (z: Zone) => active === z;
  const zoneFill = (z: Zone) => (on(z) ? "rgb(108 186 66 / .28)" : "transparent");
  return (
    <svg viewBox="-0.9 -0.2 9.5 11.2" className={className} role="img" aria-label={`Floor plan of a ${variant} cottage: sit-out, bedroom, open kitchen, dressing, bathroom and a private ${variant === "pool" ? "plunge pool" : "garden"}`}>
      {/* paper grid */}
      <defs>
        <pattern id={`grid-${variant}`} width="0.5" height="0.5" patternUnits="userSpaceOnUse">
          <path d="M.5 0H0V.5" fill="none" stroke="var(--line)" strokeWidth="0.012" />
        </pattern>
      </defs>
      <rect x="-0.9" y="-0.2" width="9.5" height="11.2" fill={`url(#grid-${variant})`} />

      {/* yard */}
      {variant === "pool" ? (
        <g>
          <rect {...R(0.2, D, 7.5, YARD)} fill="#e9ede6" />
          <motion.rect {...R(2.0, 5.6, 6.2, 8.0)} rx="0.06" fill="#9fd3da" stroke="var(--sage)" strokeWidth="0.04"
            initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 1, delay: 0.6 }} />
          {[0.3, 0.6, 0.9].map((o) => <path key={o} d={`M${2.4} ${Y(6.6 + o)} q.35 -.12 .7 0 t.7 0 t.7 0 t.7 0 t.7 0`} fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="0.035" />)}
          <rect {...R(0.2, YARD - 0.7, 7.5, YARD)} fill="#cfe0c4" />
        </g>
      ) : (
        <g>
          <rect {...R(0.2, D, 7.5, YARD)} fill="#d9ead0" />
          <rect {...R(0.2, D, 7.5, D + 1.9)} fill="#e9ede6" />
          {[[4.2, D + 2.35], [4.5, D + 2.95], [4.2, D + 3.5]].map(([x, y], i) => <rect key={i} {...R(x - 0.3, y - 0.22, x + 0.3, y + 0.22)} rx="0.08" fill="#e9ede6" stroke="var(--mist)" strokeWidth="0.02" />)}
          {[[3.3, D + 1.1], [5.1, D + 1.1]].map(([x, y], i) => <rect key={i} {...R(x - 0.35, y - 0.35, x + 0.35, y + 0.35)} rx="0.12" fill="none" stroke="var(--sage)" strokeWidth="0.04" />)}
          <circle cx="4.22" cy={Y(D + 1.17)} r="0.24" fill="none" stroke="var(--sage)" strokeWidth="0.04" />
          <rect {...R(0.2, YARD - 0.7, 7.5, YARD)} fill="#bfd9b0" />
        </g>
      )}

      {/* interior floor */}
      <rect {...R(0.2, 0.2, 7.5, 5.0)} fill="#fff" />
      <rect {...R(0.26, 0, 2.0, 2.4)} fill="#f1f4ee" />

      {/* zones that light up */}
      {(Object.keys(AREA) as Zone[]).map((z) => (
        <rect key={z} {...R(...AREA[z])} fill={zoneFill(z)} style={{ transition: "fill .35s" }}
          onMouseEnter={() => onZone?.(z)} onMouseLeave={() => onZone?.(null)} />
      ))}

      {/* furniture, lightly */}
      <g fill="none" stroke="var(--mist)" strokeWidth="0.035">
        <rect {...R(3.1, 1.0, 4.9, 3.1)} rx="0.06" />{/* bed, facing the glass */}
        <rect {...R(3.2, 1.0, 4.8, 1.35)} rx="0.06" />
        <path d={`M0.25 ${Y(2.65)} V${Y(4.95)} M0.25 ${Y(4.95)} H1.6`} strokeWidth="0.5" stroke="#e4e9e1" />
        <circle cx="0.9" cy={Y(0.9)} r="0.28" /><circle cx="1.5" cy={Y(1.6)} r="0.28" />
        <rect {...R(6.95, 3.9, 7.45, 4.6)} rx="0.2" /><rect {...R(6.0, 4.45, 6.6, 4.95)} rx="0.08" />
      </g>

      {/* walls */}
      <motion.g fill="var(--forest)" initial={{ opacity: 0 }} whileInView={{ opacity: 1 }} viewport={{ once: true }} transition={{ duration: 0.8 }}>
        {WALLS.map((w, i) => <rect key={i} {...R(...w)} />)}
      </motion.g>
      <g fill="#7fc0d0">{GLASS.map((g, i) => <rect key={i} {...R(...g)} />)}</g>
      {/* sliding glass across the bedroom */}
      <rect {...R(2.2, 5.02, 4.0, 5.08)} fill="#7fc0d0" /><rect {...R(3.9, 5.12, 5.7, 5.18)} fill="#7fc0d0" />
      {/* doors and their swings */}
      <g fill="none" stroke="var(--forest)" strokeWidth="0.03">
        <path d={`M2.1 ${Y(0.95)} l-1.15 0 M2.1 ${Y(0.95)} m-1.15 0 a1.2 1.2 0 0 0 1.15 -1.2`} strokeDasharray=".06 .05" />
        <path d={`M5.8 ${Y(0.45)} l.85 0 M5.8 ${Y(0.45)} m.85 0 a.9 .9 0 0 1 -.85 -.9`} strokeDasharray=".06 .05" />
        <path d={`M6.3 ${Y(1.7)} l0 -.8 M6.3 ${Y(1.7)} m0 -.8 a.8 .8 0 0 1 .8 .8`} strokeDasharray=".06 .05" />
      </g>
      {/* steps */}
      <g fill="#fff" stroke="var(--mist)" strokeWidth="0.025">
        {[0, 1, 2].map((i) => <rect key={i} x="0" y={Y(0) + 0.32 * i} width="2.0" height="0.32" />)}
      </g>

      {/* labels */}
      <g fontFamily="var(--font-body)" fontWeight="600" textAnchor="middle" fill="var(--forest)">
        {(Object.keys(LABEL) as Zone[]).filter((z) => LABEL[z][2]).map((z) => (
          <text key={z} x={LABEL[z][0]} y={Y(LABEL[z][1])} fontSize={z === "dress" || z === "bath" ? 0.24 : 0.28} letterSpacing="0.02"
            fill={on(z) ? "var(--brand)" : "var(--forest)"} style={{ transition: "fill .3s" }}>{LABEL[z][2].toUpperCase()}</text>
        ))}
        <text x="3.95" y={Y(1.6)} fontSize="0.2" fontWeight="500" fill="var(--muted)">3.5 × 4.8 m</text>
        <text x={variant === "pool" ? 4.1 : 1.6} y={Y(variant === "pool" ? 6.75 : 8.0)} fontSize="0.28" fill={on("yard") ? "var(--brand)" : "var(--forest)"}>
          {variant === "pool" ? "PLUNGE POOL" : "GARDEN"}
        </text>
        <text x="1.0" y={Y(-1.45)} fontSize="0.22" fontWeight="600" fill="var(--sage)" letterSpacing="0.06">RESORT ROAD</text>
      </g>
      {/* scale bar */}
      <g transform={`translate(5.2 ${Y(-1.2)})`} fontFamily="var(--font-body)" fontSize="0.18" fill="var(--muted)">
        <rect width="2" height="0.06" fill="var(--forest)" /><rect width="1" height="0.06" fill="var(--leaf)" />
        <text x="0" y="0.32">0</text><text x="1" y="0.32" textAnchor="middle">1</text><text x="2" y="0.32" textAnchor="end">2 m</text>
      </g>
    </svg>
  );
}
