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
  /** full-quality widths available (ascending); the player picks one per screen */
  widths: number[];
  /** tiny width used as an instant, low-memory fallback while full frames stream in */
  previewWidth: number;
  /** keep every Nth preview frame decoded */
  previewStride: number;
  /** scroll length per frame, in viewport heights */
  vhPerFrame: number;
  chapters: Chapter[];
};
