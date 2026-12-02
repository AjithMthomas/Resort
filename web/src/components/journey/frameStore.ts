import type { Journey } from "@/journey/types";
import { fetchBlob, fetchImage } from "./fetchImage";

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
export type Prepared = { done: number; total: number; failed: number; bytes: number };

export class FrameStore {
  private full = new Map<number, ImageBitmap>();
  private preview = new Map<number, ImageBitmap>();
  private inflight = new Set<string>();
  private alive = true;
  private head = 0;
  private dir = 1;
  private active = 0;
  private started = false;
  /** sharp frames already downloaded (gated walk): decoding them needs no network */
  private blobs = new Map<number, Blob>();
  private preparing = false;
  /** width of the sharp frames: fitted to the screen, never lowered */
  readonly width: number;

  constructor(
    private j: Journey,
    viewportPx: number,
    private onReady: (i: number) => void,
    private opts = { concurrency: 4, behind: 6, ahead: 14, keepBehind: 20, keepAhead: 30 },
    /** set: every rendered frame is downloaded sharp before the walk is offered */
    private onPrepared?: (p: Prepared) => void,
  ) {
    // smallest available width that covers the screen (device pixels), else the largest
    this.width = j.widths.find((w) => w >= viewportPx) ?? j.widths[j.widths.length - 1];
  }

  /** downloads every rendered frame (every 3rd; the ones between are interpolations) before the walk starts;
   *  calling it again retries whatever failed */
  async prepare() {
    if (this.preparing || !this.alive) return;
    this.preparing = true;
    const stride = this.j.depth?.stride ?? 3;
    const all: number[] = [];
    for (let i = 0; i < this.j.frames; i += stride) all.push(i);
    let done = 0, failed = 0, bytes = 0, k = 0;
    const worker = async () => {
      while (this.alive && k < all.length) {
        const i = all[k++];
        const blob = this.blobs.get(i) ?? (await fetchBlob(this.url(i, this.width)));
        if (!this.alive) return;
        if (blob) {
          this.blobs.set(i, blob);
          bytes += blob.size;
          // the small fallback pictures are cut from the same download
          if (i % this.j.previewStride === 0 && !this.preview.has(i)) {
            const small = await createImageBitmap(blob, { resizeWidth: 640, resizeQuality: "medium" }).catch(() => null);
            if (!this.alive) return small?.close();
            if (small) this.preview.set(i, small);
            this.onReady(i);
          }
        } else failed++;
        done++;
        this.onPrepared?.({ done, total: all.length, failed, bytes });
      }
    };
    await Promise.all(Array.from({ length: 6 }, worker));
    this.preparing = false;
    this.pump();
    if (failed <= all.length * 0.03) void this.fill();
  }

  /** the frames between the rendered ones follow, full size, from the start of the walk onwards */
  private async fill() {
    let k = 0;
    const worker = async () => {
      while (this.alive && k < this.j.frames) {
        const i = k++;
        if (this.blobs.has(i) || this.inflight.has(`${i}`)) continue;
        const blob = await fetchBlob(this.url(i, this.width));
        if (this.alive && blob) this.blobs.set(i, blob);
      }
    };
    await Promise.all(Array.from({ length: 3 }, worker));
  }

  /** begins downloading; until then nothing is requested */
  start() {
    if (this.started || !this.alive) return;
    this.started = true;
    if (this.onPrepared) void this.prepare();
    else {
      void this.loadPreview();
      this.pump();
    }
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
    // a sharp neighbour beats a soft exact picture
    for (let d = 1; d <= 12; d++) {
      const n = this.full.get(i - d) ?? this.full.get(i + d);
      if (n) return { bmp: n, exact: false };
    }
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
    this.blobs.clear();
  }

  private async loadPreview() {
    const { frames, previewStride: s, previewWidth: w } = this.j;
    const all: number[] = [];
    for (let i = 0; i < frames; i += s) all.push(i);
    // coarse to fine: the whole walk is covered roughly first, then filled in
    const idx = [...new Set([8, 4, 2, 1].flatMap((step) => all.filter((_, n) => n % step === 0)))];
    // first frame immediately, the rest in parallel batches
    let k = 0;
    const worker = async () => {
      while (this.alive && k < idx.length) {
        const i = idx[k++];
        const b = await fetchImage(this.url(i, w));
        if (!this.alive) return b?.close();
        if (b) {
          this.preview.set(i, b);
          this.onReady(i);
          this.pump();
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
    if (!this.alive || !this.started) return;
    for (const i of this.wanted()) {
      const key = `${i}`;
      if (this.full.has(i) || this.inflight.has(key)) continue;
      const held = this.blobs.get(i);
      if (held) {
        this.inflight.add(key);
        createImageBitmap(held)
          .catch(() => null)
          .then((b) => {
            this.inflight.delete(key);
            if (!b) return;
            if (!this.alive || !this.inWindow(i)) return b.close();
            this.full.set(i, b);
            this.onReady(i);
          });
        continue;
      }
      // until the whole walk has a rough picture, sharp frames take only one connection
      const limit = this.preview.size < 17 ? 1 : this.opts.concurrency;
      if (this.active >= limit) continue; // later frames may already be downloaded
      this.inflight.add(key);
      this.active++;
      fetchImage(this.url(i, this.width)).then((b) => {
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
