"use client";

import { useState } from "react";
import { Car, Footprints, Home, TreePine, Trophy, Waves } from "lucide-react";
import { ACROSS_THE_ROAD } from "@/content/site";

type Id = (typeof ACROSS_THE_ROAD)[number]["id"] | "cottages" | "reception";
const ICONS = { pool: Waves, tennis: Trophy, tree: TreePine, kids: Footprints, parking: Car } as const;

// deterministic canopy: clusters of trees around the plot edges
const TREES = Array.from({ length: 70 }, (_, i) => {
  const r = (n: number) => { const x = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return x - Math.floor(x); };
  const edge = i % 4;
  const x = edge === 0 ? r(1) * 1000 : edge === 1 ? r(2) * 1000 : edge === 2 ? 10 + r(3) * 30 : 960 + r(4) * 30;
  const y = edge === 0 ? 20 + r(5) * 60 : edge === 1 ? 560 + r(6) * 50 : 90 + r(7) * 460;
  const q = (v: number) => Math.round(v * 10) / 10; // same digits on server and client
  return { x: q(x), y: q(y), s: q(14 + r(8) * 16), c: ["#2f6b3a", "#3c7d45", "#285c32", "#4a8a4f"][i % 4] };
});

/** Illustrative site plan: cottages and reception on one side of the resort road, play and pool on the other. */
export default function SitePlan() {
  const [active, setActive] = useState<Id | null>(null);
  const on = (id: Id) => ({
    onMouseEnter: () => setActive(id), onMouseLeave: () => setActive(null),
    onFocus: () => setActive(id), onBlur: () => setActive(null),
  });
  const hl = (id: Id) => (active === null || active === id ? 1 : 0.35);
  const ring = (id: Id) => (active === id ? "var(--leaf)" : "transparent");

  return (
    <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
      <ul className="lg:col-span-4">
        {ACROSS_THE_ROAD.map((a) => {
          const Icon = ICONS[a.id];
          return (
            <li key={a.id}>
              <button type="button" {...on(a.id)} onClick={() => setActive(a.id)} aria-pressed={active === a.id}
                className={`flex w-full items-start gap-4 border-t border-white/15 py-5 text-left transition-colors duration-300 ${active === a.id ? "text-leaf" : "text-on-dark hover:text-leaf"}`}>
                <Icon size={26} strokeWidth={1.5} className="mt-1 shrink-0" aria-hidden />
                <span>
                  <span className="block font-display text-[24px] uppercase tracking-wide">{a.name}</span>
                  <span className="mt-1 block text-[15px] leading-relaxed text-on-dark-muted">{a.line}</span>
                </span>
              </button>
            </li>
          );
        })}
      </ul>

      <figure className="lg:col-span-8">
        <svg viewBox="0 0 1000 620" className="h-auto w-full" role="img" aria-labelledby="plan-title">
          <title id="plan-title">Illustrative site plan: reception and five cottages on one side of the resort road; parking, common pool, kids&apos; play area, tennis court and treehouse on the other</title>
          <rect x="0" y="0" width="1000" height="620" rx="28" fill="#21502b" />
          {TREES.map((t, i) => <circle key={i} cx={t.x} cy={t.y} r={t.s} fill={t.c} opacity="0.9" />)}
          {/* resort road */}
          <rect x="0" y="292" width="1000" height="44" fill="#2b3a2e" />
          <line x1="20" y1="314" x2="980" y2="314" stroke="#e9efe6" strokeWidth="2" strokeDasharray="14 14" opacity="0.6" />
          <text x="24" y="284" fill="#cfe0cc" fontSize="15" fontWeight="600" letterSpacing="3">GATE →</text>

          {/* north side: reception + cottages, fronts on the road; pools or gardens behind */}
          <g {...on("reception")} tabIndex={0} opacity={hl("reception")} style={{ transition: "opacity .3s" }}>
            <rect x="60" y="190" width="104" height="86" rx="6" fill="#f4f1e8" stroke={ring("reception")} strokeWidth="4" />
            <text x="112" y="240" textAnchor="middle" fill="#1e3c30" fontSize="15" fontWeight="700">RECEPTION</text>
          </g>
          <g {...on("cottages")} tabIndex={0} opacity={hl("cottages")} style={{ transition: "opacity .3s" }}>
            {[0, 1, 2, 3, 4].map((k) => {
              const x = 200 + k * 150, pool = k === 0 || k === 2;
              return (
                <g key={k}>
                  <rect x={x} y="112" width="120" height="70" rx="6" fill={pool ? "#7fd3e0" : "#6cba42"} opacity={pool ? 1 : 0.55} />
                  {pool && <rect x={x + 16} y="126" width="88" height="42" rx="4" fill="#3fb4c8" />}
                  <rect x={x} y="186" width="120" height="90" rx="6" fill="#ffffff" stroke={ring("cottages")} strokeWidth="4" />
                  <path d={`M${x + 38} 196 l22 -14 22 14`} fill="none" stroke="#8a6a4a" strokeWidth="3" />
                  <text x={x + 60} y="240" textAnchor="middle" fill="#1e3c30" fontSize="17" fontWeight="700">0{k + 1}</text>
                  <text x={x + 60} y="262" textAnchor="middle" fill="#4b5d51" fontSize="11" fontWeight="600" letterSpacing="1">{pool ? "POOL" : "GARDEN"}</text>
                </g>
              );
            })}
          </g>

          {/* south side: parking, common pool, kids, tennis, treehouse */}
          <g {...on("parking")} tabIndex={0} opacity={hl("parking")} style={{ transition: "opacity .3s" }}>
            <rect x="50" y="360" width="150" height="100" rx="6" fill="#3a4a3d" stroke={ring("parking")} strokeWidth="4" />
            {[0, 1, 2, 3].map((k) => <line key={k} x1={80 + k * 30} y1="365" x2={80 + k * 30} y2="410" stroke="#e9efe6" strokeWidth="2" opacity="0.7" />)}
            <text x="125" y="442" textAnchor="middle" fill="#e9efe6" fontSize="14" fontWeight="700">PARKING</text>
          </g>
          <g {...on("pool")} tabIndex={0} opacity={hl("pool")} style={{ transition: "opacity .3s" }}>
            <rect x="232" y="360" width="200" height="120" rx="10" fill="#d9e7d3" stroke={ring("pool")} strokeWidth="4" />
            <rect x="250" y="376" width="164" height="74" rx="30" fill="#3fb4c8" />
            <text x="332" y="470" textAnchor="middle" fill="#1e3c30" fontSize="14" fontWeight="700">COMMON POOL</text>
          </g>
          <g {...on("kids")} tabIndex={0} opacity={hl("kids")} style={{ transition: "opacity .3s" }}>
            <rect x="460" y="360" width="130" height="120" rx="10" fill="#a8d38a" stroke={ring("kids")} strokeWidth="4" />
            <circle cx="500" cy="400" r="14" fill="#f3c74b" /><circle cx="548" cy="418" r="10" fill="#ef8a5b" />
            <path d="M480 448h70" stroke="#5a4636" strokeWidth="4" />
            <text x="525" y="472" textAnchor="middle" fill="#1e3c30" fontSize="14" fontWeight="700">KIDS</text>
          </g>
          <g {...on("tennis")} tabIndex={0} opacity={hl("tennis")} style={{ transition: "opacity .3s" }}>
            <rect x="618" y="356" width="210" height="130" rx="6" fill="#3d8a5a" stroke={ring("tennis")} strokeWidth="4" />
            <rect x="636" y="372" width="174" height="98" fill="none" stroke="#f4f1e8" strokeWidth="2.5" />
            <line x1="723" y1="372" x2="723" y2="470" stroke="#f4f1e8" strokeWidth="3" />
            <line x1="636" y1="421" x2="810" y2="421" stroke="#f4f1e8" strokeWidth="1.5" />
            <text x="723" y="504" textAnchor="middle" fill="#e9efe6" fontSize="14" fontWeight="700">TENNIS</text>
          </g>
          <g {...on("tree")} tabIndex={0} opacity={hl("tree")} style={{ transition: "opacity .3s" }}>
            <circle cx="900" cy="420" r="62" fill="#2f6b3a" stroke={ring("tree")} strokeWidth="4" />
            <circle cx="882" cy="404" r="30" fill="#4a8a4f" /><circle cx="922" cy="432" r="26" fill="#3c7d45" />
            <rect x="884" y="408" width="32" height="26" fill="#a9825c" stroke="#5a4636" strokeWidth="2" />
            <text x="900" y="508" textAnchor="middle" fill="#e9efe6" fontSize="14" fontWeight="700">TREEHOUSE</text>
          </g>
          <text x="976" y="604" textAnchor="end" fill="#cfe0cc" fontSize="13" opacity="0.8">Illustrative plan, not to scale</text>
        </svg>
      </figure>
    </div>
  );
}
