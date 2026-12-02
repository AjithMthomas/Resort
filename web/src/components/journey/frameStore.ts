import type { Journey } from "@/journey/types";

/**
 * Memory-bounded frame streaming for scroll-scrubbed image sequences.
 *
 * - Preview tier: every Nth frame at a tiny width, decoded once (a few tens of MB).
 *   Always has *something* sharp-enough to show, even during very fast scrolling.
 * - Full tier: only a window of frames around the playhead is decoded (biased in the
 *   scroll direction). Bitmaps leaving the window are closed, so decoded memory stays
 *   roughly constant (~20 frames) however long the journey is. Re-entering a range
 *   re-fetches from the HTTP cache, which is cheap.
 */
export class FrameStore {
  private full = new Map<number, ImageBitmap>();
  private preview = new Map<number, ImageBitmap>();
  private inflight = new Set<string>();
  private alive = true;
  private head = 0;
  private dir = 1;
  private active = 0;
  readonly width: number;

  constructor(
    private j: Journey,
    viewportPx: number,
    private onReady: (i: number) => void,
    private opts = { concurrency: 4, behind: 6, ahead: 14, keepBehind: 20, keepAhead: 30 },
  ) {
    // smallest available width that covers the screen (device pixels), else the largest
    this.width = j.widths.find((w) => w >= viewportPx) ?? j.widths[j.widths.length - 1];
    this.loadPreview();
  }

  url(i: number, w: number) {
    return `${this.j.path}/${w}/${String(i + 1).padStart(4, "0")}.${this.j.ext}${this.j.v ? `?v=${this.j.v}` : ""}`;
  }

  get previewCount() {
    return this.preview.size;
  }
  get previewTotal() {
    return Math.ceil(this.j.frames / this.j.previewStride);
  }

  /** best bitmap for frame i: full if decoded, else nearest preview */
  best(i: number): { bmp: ImageBitmap; exact: boolean } | null {
    const f = this.full.get(i);
    if (f) return { bmp: f, exact: true };
    const s = this.j.previewStride;
    const base = Math.round(i / s) * s;
    for (let d = 0; d <= this.j.frames; d += s) {
      const a = this.preview.get(base - d) ?? this.preview.get(base + d);
      if (a) return { bmp: a, exact: false };
    }
    return null;
  }

  /** tell the store where the playhead is; schedules loads and evictions */
  seek(i: number) {
    if (i !== this.head) this.dir = i > this.head ? 1 : -1;
    this.head = i;
    this.evict();
    this.pump();
  }

  destroy() {
    this.alive = false;
    for (const b of this.full.values()) b.close();
    for (const b of this.preview.values()) b.close();
    this.full.clear();
    this.preview.clear();
  }

  private async fetchBitmap(url: string): Promise<ImageBitmap | null> {
    try {
      const r = await fetch(url, { cache: "force-cache" });
      if (!r.ok) return null;
      return await createImageBitmap(await r.blob());
    } catch {
      return null;
    }
  }

  private async loadPreview() {
    const { frames, previewStride: s, previewWidth: w } = this.j;
    const idx: number[] = [];
    for (let i = 0; i < frames; i += s) idx.push(i);
    // first frame immediately, the rest in parallel batches
    let k = 0;
    const worker = async () => {
      while (this.alive && k < idx.length) {
        const i = idx[k++];
        const b = await this.fetchBitmap(this.url(i, w));
        if (!this.alive) return b?.close();
        if (b) {
          this.preview.set(i, b);
          this.onReady(i);
        }
      }
    };
    await Promise.all(Array.from({ length: 4 }, worker));
  }

  private wanted(): number[] {
    const { behind, ahead } = this.opts;
    const [lo, hi] = this.dir > 0 ? [behind, ahead] : [ahead, behind];
    const out: number[] = [];
    for (let d = 0; d <= Math.max(lo, hi); d++) {
      if (d <= hi && this.head + this.dir * d < this.j.frames && this.head + this.dir * d >= 0) out.push(this.head + this.dir * d);
      if (d > 0 && d <= lo && this.head - this.dir * d >= 0 && this.head - this.dir * d < this.j.frames) out.push(this.head - this.dir * d);
    }
    return out;
  }

  private pump() {
    if (!this.alive) return;
    for (const i of this.wanted()) {
      if (this.active >= this.opts.concurrency) return;
      const key = `${i}`;
      if (this.full.has(i) || this.inflight.has(key)) continue;
      this.inflight.add(key);
      this.active++;
      this.fetchBitmap(this.url(i, this.width)).then((b) => {
        this.inflight.delete(key);
        this.active--;
        if (!this.alive) return b?.close();
        if (b) {
          if (this.inWindow(i)) {
            this.full.set(i, b);
            this.onReady(i);
          } else b.close();
        }
        this.pump();
      });
    }
  }

  private inWindow(i: number) {
    const { keepBehind, keepAhead } = this.opts;
    const d = (i - this.head) * this.dir;
    return d >= -keepBehind && d <= keepAhead;
  }

  private evict() {
    for (const [i, b] of this.full) {
      if (!this.inWindow(i)) {
        b.close();
        this.full.delete(i);
      }
    }
  }
}
