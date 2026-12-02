"use client";

import { useEffect, useRef } from "react";

type Pt = [number, number, number];
type Box = { x: number; y: number; w: number; d: number; z?: number; h: number; top: string; side: string; tag?: string; hot?: boolean };

// same illustrative layout as the site plan (components/home/SitePlan.tsx), in plan units
const FLAT: { x: number; y: number; w: number; d: number; fill: string }[] = [
  { x: 0, y: 292, w: 1000, d: 44, fill: "#2b3a2e" }, // resort road
  { x: 50, y: 360, w: 150, d: 100, fill: "#43544a" }, // parking
  { x: 232, y: 360, w: 200, d: 120, fill: "#d9e7d3" }, // common pool deck
  { x: 250, y: 378, w: 164, d: 76, fill: "#3fb4c8" },
  { x: 460, y: 360, w: 130, d: 120, fill: "#a8d38a" }, // kids' play area
  { x: 618, y: 356, w: 210, d: 130, fill: "#3d8a5a" }, // tennis court
  { x: 636, y: 372, w: 174, d: 98, fill: "#52a06c" },
  { x: 721, y: 372, w: 4, d: 98, fill: "#f4f1e8" },
  ...[0, 1, 2, 3, 4].map((k) => ({ x: 200 + k * 150, y: 112, w: 120, d: 70, fill: k === 0 || k === 2 ? "#cfe3c8" : "#6cba42" })),
  { x: 216, y: 126, w: 88, d: 42, fill: "#3fb4c8" },
  { x: 516, y: 126, w: 88, d: 42, fill: "#3fb4c8" },
];

const BOXES: Box[] = [
  { x: 60, y: 192, w: 104, d: 82, h: 46, top: "#6d5a48", side: "#f4f1e8", tag: "Reception" },
  ...[0, 1, 2, 3, 4].flatMap((k): Box[] => [
    { x: 200 + k * 150, y: 190, w: 120, d: 84, h: 44, top: "#5f564d", side: k === 0 ? "#fffaf0" : "#e4e6dc", tag: k === 0 ? "Cottage 01" : `0${k + 1}`, hot: k === 0 },
    { x: 200 + k * 150, y: 252, w: 42, d: 22, h: 44, top: "#5f564d", side: "#9a6b4a" },
  ]),
  { x: 486, y: 392, w: 28, d: 28, h: 26, top: "#f3c74b", side: "#e0a93a" },
  { x: 536, y: 420, w: 22, d: 22, h: 18, top: "#ef8a5b", side: "#d06f45" },
  { x: 892, y: 438, w: 12, d: 12, h: 28, top: "#5a4636", side: "#5a4636" },
  { x: 874, y: 420, w: 48, d: 44, z: 28, h: 30, top: "#6b4f38", side: "#b98e66", tag: "Treehouse" },
];

const TAGS: { x: number; y: number; z: number; text: string }[] = [
  { x: 332, y: 420, z: 8, text: "Common pool" },
  { x: 723, y: 421, z: 8, text: "Tennis" },
  { x: 125, y: 410, z: 8, text: "Parking" },
  { x: 525, y: 440, z: 8, text: "Kids" },
];

const TREES = Array.from({ length: 90 }, (_, i) => {
  const r = (n: number) => { const v = Math.sin(i * 12.9898 + n * 78.233) * 43758.5453; return v - Math.floor(v); };
  const e = i % 4;
  const x = e === 0 ? r(1) * 1000 : e === 1 ? r(2) * 1000 : e === 2 ? 5 + r(3) * 35 : 955 + r(4) * 40;
  const y = e === 0 ? 5 + r(5) * 80 : e === 1 ? 535 + r(6) * 80 : 90 + r(7) * 450;
  return { x, y, h: 34 + r(8) * 34, s: 13 + r(9) * 11, c: ["#2f6b3a", "#3c7d45", "#4a8a4f"][i % 3] };
});

const shade = (hex: string, k: number) => {
  const n = parseInt(hex.slice(1), 16);
  return `rgb(${[16, 8, 0].map((s) => Math.round(((n >> s) & 255) * k)).join(",")})`;
};

/** A small turning 3D model of the property, drawn on a canvas: no downloads, sharp at any size. */
export default function PropertyModel({ className }: { className?: string }) {
  const ref = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = ref.current!;
    const ctx = canvas.getContext("2d")!;
    const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
    let raf = 0;
    let visible = true;
    const io = new IntersectionObserver(([e]) => (visible = e.isIntersecting));
    io.observe(canvas);

    const draw = (ms: number) => {
      const dpr = Math.min(devicePixelRatio || 1, 2);
      const W = canvas.clientWidth, H = canvas.clientHeight;
      if (canvas.width !== Math.round(W * dpr) || canvas.height !== Math.round(H * dpr)) {
        canvas.width = Math.round(W * dpr);
        canvas.height = Math.round(H * dpr);
      }
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, W, H);
      const a = -0.34 + (still ? 0 : Math.sin(ms / 3600) * 0.2);
      const cos = Math.cos(a), sin = Math.sin(a);
      const tilt = 0.62;
      const scale = Math.min(W / 1130, H / 600);
      const p = ([x, y, z]: Pt): [number, number] => {
        const u = x - 500, v = y - 310;
        return [W / 2 + (u * cos - v * sin) * scale, H / 2 + ((u * sin + v * cos) * tilt - z * 0.9) * scale];
      };
      const depth = (x: number, y: number) => (x - 500) * sin + (y - 310) * cos;
      const poly = (pts: Pt[], fill: string) => {
        ctx.beginPath();
        pts.forEach((q, i) => (i ? ctx.lineTo(...p(q)) : ctx.moveTo(...p(q))));
        ctx.closePath();
        ctx.fillStyle = fill;
        ctx.fill();
      };
      const rect = (x: number, y: number, w: number, d: number, z: number, fill: string) =>
        poly([[x, y, z], [x + w, y, z], [x + w, y + d, z], [x, y + d, z]], fill);

      // the ground slab with a visible edge
      for (let k = 22; k > 0; k -= 2) rect(0, 0, 1000, 620, -k, "#12301b");
      rect(0, 0, 1000, 620, 0, "#24582f");
      FLAT.forEach((f) => rect(f.x, f.y, f.w, f.d, 0, f.fill));
      for (let x = 20; x < 980; x += 40) rect(x, 312, 20, 3, 0, "rgba(233,239,230,.6)");

      const pulse = still ? 0.7 : 0.55 + 0.45 * Math.sin(ms / 420);
      ctx.save();
      ctx.shadowColor = "rgba(150,225,100,.9)";
      ctx.shadowBlur = 24 * pulse;
      rect(192, 104, 136, 178, 1, `rgba(108,186,66,${0.28 + 0.22 * pulse})`);
      ctx.restore();

      // boxes and trees, far ones first
      const things: { z: number; paint: () => void }[] = BOXES.map((b) => ({
        z: depth(b.x + b.w / 2, b.y + b.d / 2) + (b.z ?? 0),
        paint: () => {
          const z0 = b.z ?? 0, z1 = z0 + b.h, x1 = b.x + b.w, y1 = b.y + b.d;
          if (cos > 0) poly([[b.x, y1, z0], [x1, y1, z0], [x1, y1, z1], [b.x, y1, z1]], shade(b.side, 0.88));
          const ex = sin > 0 ? x1 : b.x; // the end wall that faces the viewer
          poly([[ex, b.y, z0], [ex, y1, z0], [ex, y1, z1], [ex, b.y, z1]], shade(b.side, 0.66));
          rect(b.x, b.y, b.w, b.d, z1, b.top);
        },
      }));
      TREES.forEach((t) => things.push({
        z: depth(t.x, t.y),
        paint: () => {
          const [bx, by] = p([t.x, t.y, 0]), [tx, ty] = p([t.x, t.y, t.h]);
          ctx.strokeStyle = "#4b3a2a";
          ctx.lineWidth = 3 * scale;
          ctx.beginPath(); ctx.moveTo(bx, by); ctx.lineTo(tx, ty); ctx.stroke();
          ctx.fillStyle = t.c;
          ctx.beginPath(); ctx.ellipse(tx, ty, t.s * scale * 1.25, t.s * scale * 0.85, 0, 0, Math.PI * 2); ctx.fill();
        },
      }));
      things.sort((m, n) => m.z - n.z).forEach((t) => t.paint());

      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      const label = (q: Pt, text: string, hot = false) => {
        if (!hot && W < 640) return; // narrow screens: only the cottage being walked
        const [x, y] = p(q);
        ctx.font = `600 ${hot ? 13 : 11}px Montserrat, system-ui, sans-serif`;
        const w = ctx.measureText(text).width + 18;
        ctx.fillStyle = hot ? "#ffffff" : "rgba(8,24,14,.72)";
        ctx.beginPath(); ctx.roundRect(x - w / 2, y - 12, w, 24, 12); ctx.fill();
        ctx.fillStyle = hot ? "#183c1e" : "#e9efe6";
        ctx.fillText(text, x, y + 1);
      };
      BOXES.forEach((b) => b.tag && label([b.x + b.w / 2, b.y + b.d / 2, (b.z ?? 0) + b.h + (b.hot ? 62 : 30)], b.tag, b.hot));
      TAGS.forEach((t) => label([t.x, t.y, t.z + 24], t.text));
    };

    const loop = (ms: number) => {
      raf = requestAnimationFrame(loop);
      if (visible && !document.hidden) draw(ms);
    };
    raf = requestAnimationFrame(loop);
    return () => {
      cancelAnimationFrame(raf);
      io.disconnect();
    };
  }, []);

  return <canvas ref={ref} className={className} role="img" aria-label="Illustrative 3D model of the property, with Cottage 01 highlighted" />;
}
