import type { Journey } from "./types";

/** Cottage 01 walk-through prototype.
 *  Rendered by 3d/scripts/walk_cottage01.py: 567-frame shot, every 2nd frame encoded -> 284 frames.
 *  Encoded index i = (source frame - 1) / 2. Shot key frames (source):
 *  1 road · 107 steps · 155 door opens · 189 walk in · 233 room · 257 pantry
 *  · 315 bed + pool view · 409 glass slides · 461 pool deck · 537 sitting area · 567 end
 */
export const cottage01Walk: Journey = {
  path: "/journey/walk01",
  ext: "webp",
  frames: 284,
  widths: [960],
  previewWidth: 480,
  previewStride: 4,
  vhPerFrame: 3.2,
  chapters: [
    { id: "arrive", label: "Cottage 01", title: "Your escape begins here", start: 0, end: 74 },
    { id: "door", label: "Welcome in", title: "Step inside", start: 77, end: 115 },
    { id: "inside", label: "Lounge & pantry", title: "Designed for comfort", start: 117, end: 156 },
    { id: "bed", label: "Bedroom", title: "Wake up to your own private pool", start: 158, end: 200 },
    { id: "pool", label: "Private pool", title: "Your own waterside escape", start: 214, end: 283 },
  ],
};

/** Production walk: Cycles 1920x1080, every 3rd frame rendered + RIFE v4.6 -> 565 frames.
 *  Frame index i = source frame - 1. Key frames (source): 1 road · 107 steps · 155 door opens
 *  · 233 room · 257 open kitchen · 315 bedroom · 409 glass slides · 461 pool deck · 537 seating. */
export const cottage01Production: Journey = {
  path: "/journey/cottage01",
  ext: "webp",
  frames: 565,
  widths: [1280, 1920],
  previewWidth: 480,
  previewStride: 6,
  vhPerFrame: 1.6,
  chapters: [
    { id: "arrive", label: "Cottage 01", title: "Your escape begins here", start: 0, end: 150 },
    { id: "door", label: "Welcome in", title: "Step inside", start: 154, end: 231 },
    { id: "kitchen", label: "Open kitchen", title: "Designed for comfort", start: 256, end: 313 },
    { id: "bed", label: "Bedroom", title: "Your private bedroom", start: 318, end: 400 },
    { id: "pool", label: "Private pool", title: "Wake up to your own private pool", start: 408, end: 564 },
  ],
};

/** Preview of the production render while it is still in progress: the first 114 Cycles frames
 *  (source frames 1, 4, ... 340 -> road to bedroom), shown without in-between frames yet. */
export const cottage01Partial: Journey = {
  path: "/journey/cottage01_partial",
  ext: "webp",
  frames: 114,
  widths: [1280, 1920],
  previewWidth: 480,
  previewStride: 2,
  vhPerFrame: 6,
  chapters: [
    { id: "arrive", label: "Cottage 01", title: "Your escape begins here", start: 0, end: 50 },
    { id: "door", label: "Welcome in", title: "Step inside", start: 51, end: 77 },
    { id: "kitchen", label: "Open kitchen", title: "Designed for comfort", start: 85, end: 104 },
    { id: "bed", label: "Bedroom", title: "Your private bedroom", start: 106, end: 113 },
  ],
};
