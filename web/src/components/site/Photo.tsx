import { PHOTO_FILES } from "@/content/photoFiles";

type Props = {
  id: string;
  alt: string;
  /** CSS aspect-ratio of the frame, e.g. "4 / 3"; omit to fill a sized parent */
  ratio?: string;
  /** shown width, for srcset selection */
  sizes: string;
  /** brush-edged frame: "a" | "b" picks the authored mask */
  brush?: "a" | "b" | "c" | "d";
  /** paint the photograph in with a brush wipe when it enters the viewport */
  paint?: boolean;
  paintDelay?: number;
  eager?: boolean;
  className?: string;
};

export default function Photo({ id, alt, ratio, sizes, brush, paint, paintDelay, eager, className = "" }: Props) {
  const files = PHOTO_FILES[id as keyof typeof PHOTO_FILES];
  if (!files) throw new Error(`Photo ${id} missing from public/img (run scripts/gen_photo_index.py)`);
  const largest = files[files.length - 1];
  const cls = ["photo", brush && (paint ? "paint" : "photo-brush"), brush && brush !== "a" && `blob-${brush}`, className].filter(Boolean).join(" ");
  return (
    <div className={cls} style={ratio ? { aspectRatio: ratio } : undefined} data-paint={brush && paint ? "" : undefined}
      data-paint-delay={paintDelay}>
      <img
        src={largest[2]}
        srcSet={files.map(([w, , url]) => `${url} ${w}w`).join(", ")}
        sizes={sizes}
        width={largest[0]}
        height={largest[1]}
        alt={alt}
        loading={eager ? "eager" : "lazy"}
        fetchPriority={eager ? "high" : undefined}
        decoding="async"
      />
    </div>
  );
}
