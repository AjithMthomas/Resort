import type { Journey } from "@/journey/types";

/** Small windowed loader for the weather distance pass (480 px, one image per rendered frame). */
export class DepthStore {
  private maps = new Map<number, ImageBitmap>();
  private inflight = new Set<number>();
  private alive = true;
  private head = 0;

  constructor(
    private j: Journey,
    private onReady: () => void,
    private keep = 6,
  ) {}

  private url(k: number) {
    return `${this.j.path}/depth/${String(k + 1).padStart(4, "0")}.webp${this.j.v ? `?v=${this.j.v}` : ""}`;
  }

  /** the two depth maps around web frame i and the blend between them */
  at(i: number): { a: ImageBitmap | null; b: ImageBitmap | null; mix: number } {
    const d = this.j.depth!;
    const r = Math.min(i / d.stride, d.count - 1);
    const k = Math.floor(r);
    const a = this.maps.get(k) ?? null;
    const b = this.maps.get(Math.min(k + 1, d.count - 1)) ?? null;
    return { a, b, mix: r - k };
  }

  seek(i: number) {
    const d = this.j.depth;
    if (!d || !this.alive) return;
    this.head = Math.floor(i / d.stride);
    for (const [k, b] of this.maps)
      if (Math.abs(k - this.head) > this.keep) {
        b.close();
        this.maps.delete(k);
      }
    for (let o = 0; o <= 3; o++)
      for (const k of [this.head + o, this.head - o]) {
        if (k < 0 || k >= d.count || this.maps.has(k) || this.inflight.has(k)) continue;
        this.inflight.add(k);
        fetch(this.url(k), { cache: "force-cache" })
          .then((r) => (r.ok ? r.blob() : null))
          .then((bl) => (bl ? createImageBitmap(bl) : null))
          .catch(() => null)
          .then((bmp) => {
            this.inflight.delete(k);
            if (!bmp) return;
            if (!this.alive || Math.abs(k - this.head) > this.keep) return bmp.close();
            this.maps.set(k, bmp);
            this.onReady();
          });
      }
  }

  destroy() {
    this.alive = false;
    for (const b of this.maps.values()) b.close();
    this.maps.clear();
  }
}
