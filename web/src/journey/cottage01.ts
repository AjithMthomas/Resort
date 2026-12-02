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
    { id: "arrive", label: "From the road", title: "Arrive at Cottage 01", start: 0, end: 74 },
    { id: "door", label: "Welcome in", title: "The door swings open", start: 77, end: 115 },
    { id: "inside", label: "Lounge & pantry", title: "Tea before anyone wakes", start: 117, end: 156 },
    { id: "bed", label: "Bedroom", title: "Wake up to your own pool", start: 158, end: 200 },
    { id: "pool", label: "Private pool", title: "Step out into the water", start: 214, end: 283 },
  ],
};

/** Production walk: Cycles 1920x1080, every 3rd frame rendered (1..775) + RIFE v4.6 -> 775 frames.
 *  Frame index i = source frame - 1. Key frames (source, 3d/scripts/tr/keys_c01.py): 1 road · 107 steps
 *  · 155 door opens · 233 room · 259 open kitchen · 353 in bed facing the pool · 433 get up
 *  · cut to 482 dressing · 530 bathroom · cut to 589 back by the bed · 619 glass slides · 693 deck · 747 seating. */
export const cottage01Production: Journey = {
  path: "/journey/cottage01",
  ext: "webp",
  v: "4",   // 2 Dec 2026: new URLs, so browsers drop the "not found" replies from before the frames were deployed
  frames: 775,
  widths: [1280, 1920],
  previewWidth: 480,
  previewStride: 6,
  vhPerFrame: 1.6,
  chapters: [
    { id: "arrive", label: "From the road", title: "Arrive at Cottage 01", start: 0, end: 150 },
    { id: "door", label: "Welcome in", title: "The door swings open", start: 154, end: 231 },
    { id: "kitchen", label: "Open kitchen", title: "Tea before anyone wakes", start: 258, end: 322 },
    { id: "bed", label: "Bedroom", title: "Wake up to your own pool", start: 352, end: 480 },
    { id: "bath", label: "Dressing & bath", title: "Dressing room and shower", start: 481, end: 587 },
    { id: "pool", label: "Private pool", title: "Step out into the water", start: 618, end: 774 },
  ],
  depth: { count: 259, stride: 3, far: 80 },
  camera: "/journey/cottage01/camera.json",
  indoor: [[0.2, 0.2, 7.5, 5.0]],
};

/** Tour B - garden cottages 02, 04, 05 (no pool). Same walk and timing as Tour A; every frame that cannot
 *  see the rear yard is shared with Tour A (3d/scripts/reuse_frames.py), the rest looks onto a walled garden. */
export const cottageGardenProduction: Journey = {
  ...cottage01Production,
  path: "/journey/cottage_garden",
  camera: "/journey/cottage_garden/camera.json",
  chapters: [
    { id: "arrive", label: "Garden cottage", title: "Arrive at your cottage", start: 0, end: 150 },
    { id: "door", label: "Welcome in", title: "The door swings open", start: 154, end: 231 },
    { id: "kitchen", label: "Open kitchen", title: "Tea before anyone wakes", start: 258, end: 322 },
    { id: "bed", label: "Bedroom", title: "Wake up to your own garden", start: 352, end: 480 },
    { id: "bath", label: "Dressing & bath", title: "Dressing room and shower", start: 481, end: 587 },
    { id: "garden", label: "Private garden", title: "Coffee on the garden deck", start: 618, end: 774 },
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
    { id: "arrive", label: "From the road", title: "Arrive at Cottage 01", start: 0, end: 50 },
    { id: "door", label: "Welcome in", title: "The door swings open", start: 51, end: 77 },
    { id: "kitchen", label: "Open kitchen", title: "Tea before anyone wakes", start: 85, end: 104 },
    { id: "bed", label: "Bedroom", title: "Wake up to your own pool", start: 106, end: 113 },
  ],
};
