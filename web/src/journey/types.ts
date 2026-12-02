export type Chapter = {
  id: string;
  /** small label above the title, also used in the chapter nav */
  label: string;
  title: string;
  /** first and last frame index (0-based) the caption is shown for */
  start: number;
  end: number;
};

export type Journey = {
  /** public URL folder; frames live at `${path}/${width}/0001.webp` */
  path: string;
  ext: "webp" | "avif" | "jpg";
  frames: number;
  /** cache-buster: bump when the frames behind the same file names are re-encoded */
  v?: string;
  /** full-quality widths available (ascending); the player picks one per screen */
  widths: number[];
  /** tiny width used as an instant, low-memory fallback while full frames stream in */
  previewWidth: number;
  /** keep every Nth preview frame decoded */
  previewStride: number;
  /** scroll length per frame, in viewport heights */
  vhPerFrame: number;
  chapters: Chapter[];
  /** distance pass for the weather shader: `${path}/depth/0001.webp`, one per rendered frame */
  depth?: { count: number; stride: number; far: number };
  /** per-frame camera (camera.json from the render) - used to know when the walker is indoors */
  camera?: string;
  /** roofed areas in scene metres [x0, y0, x1, y1]; camera inside one = indoors */
  indoor?: [number, number, number, number][];
  /** the same walk rendered at night (lights on, moon and stars); same frame count and widths */
  night?: { path: string };
};
