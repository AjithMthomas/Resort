import type { ReactNode } from "react";
import Photo from "./Photo";

/** Inner-page opening: a full-bleed photograph under the transparent header, the h1 low on it, a torn edge below. */
export default function PageHero({ photo, alt, title, children, tear = "var(--paper)", fog = true }: {
  photo: string; alt: string; title: string; children?: ReactNode; tear?: string; fog?: boolean;
}) {
  return (
    <section data-tone="dark" className="relative flex min-h-[78svh] items-end overflow-hidden bg-forest text-white">
      <div className="absolute inset-[-8%_0_0_0]" data-depth="0.18">
        <Photo id={photo} alt={alt} sizes="100vw" eager className="hero-bg h-full w-full" />
      </div>
      <div className="absolute inset-0 bg-[linear-gradient(180deg,rgba(10,30,16,.45)_0%,rgba(10,30,16,.1)_35%,rgba(10,28,16,.8)_100%)]" />
      {fog && <div className="fog" aria-hidden />}
      <div className="wrap hero-copy relative z-[2] pb-[calc(clamp(40px,6vw,110px)+48px)] pt-40">
        <h1 className="h1 max-w-[14ch] text-white">{title}</h1>
        {children && <div className="mt-6 max-w-xl text-[18px] leading-relaxed text-white/90">{children}</div>}
      </div>
      <div className="tear-in-bottom" style={{ ["--tear" as string]: tear }} aria-hidden />
    </section>
  );
}
