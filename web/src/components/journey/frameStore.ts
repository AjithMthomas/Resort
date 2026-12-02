import type { Journey } from "@/journey/types";
import { fetchImage } from "./fetchImage";

/** what the browser says about the connection (Chrome and Android; elsewhere it is measured while loading) */
export function linkSpeed(): "slow" | "medium" | "fast" {
  const c = (navigator as Navigator & { connection?: { saveData?: boolean; effectiveType?: string; downlink?: number } }).connection;
  if (!c) return "fast";
  if (c.saveData || (c.effectiveType && c.effectiveType !== "4g") || (c.downlink ?? 10) < 2.5) return "slow";
  return (c.downlink ?? 10) < 7 ? "medium" : "fast";
}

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
  private started = false;
  private times: number[] = [];
  private concurrency: number;
  /** width of the sharp frames; steps down when the network turns out to be slow */
  width: number;

  constructor(
    private j: Journey,
    viewportPx: number,
    private onReady: (i: number) => void,
    private opts = { concurrency: 4, behind: 6, ahead: 14, keepBehind: 20, keepAhead: 30 },
  ) {
    // smallest available width that covers the screen (device pixels), else the largest;
    // a connection the browser reports as slow starts lower
    const fit = j.widths.find((w) => w >= viewportPx) ?? j.widths[j.widths.length - 1];
    const speed = linkSpeed();
    this.width = speed === "slow" ? j.previewWidth : speed === "medium" ? Math.min(fit, j.widths[0]) : fit;
    this.concurrency = speed === "fast" ? opts.concurrency : 2;
  }

  /** begins downloading; until then nothing is requested */
  start() {
    if (this.started || !this.alive) return;
    this.started = true;
    void this.loadPreview();
    this.pump();
  }

  /** slow sharp frames: take the next smaller size, so the picture keeps up with the scroll */
  private measure(ms: number) {
    this.times.push(ms);
    if (this.times.length < 6) return;
    const avg = this.times.reduce((a, b) => a + b, 0) / this.times.length;
    this.times = [];
    if (avg < 900) return;
    const smaller = [this.j.previewWidth, ...this.j.widths].filter((w) => w < this.width);
    if (!smaller.length) return;
    this.width = Math.max(...smaller);
    this.concurrency = 2;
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
      // until the whole walk has a rough picture, sharp frames take only one connection
      const limit = this.preview.size < 17 ? 1 : this.concurrency;
      if (this.active >= limit) return;
      const key = `${i}`;
      if (this.full.has(i) || this.inflight.has(key)) continue;
      this.inflight.add(key);
      this.active++;
      const asked = performance.now();
      fetchImage(this.url(i, this.width)).then((b) => {
        if (b) this.measure(performance.now() - asked);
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
