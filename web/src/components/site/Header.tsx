"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { ArrowRight, Menu, X } from "lucide-react";
import { NAV, SITE } from "@/content/site";

type Tone = "light" | "dark";

/** Ground colour of the section under the header, as "r g b" (falls back to the tone's own ground). */
function groundOf(sec: HTMLElement | null, tone: Tone) {
  let el: HTMLElement | null = sec;
  while (el) {
    const m = getComputedStyle(el).backgroundColor.match(/rgba?\((\d+),\s*(\d+),\s*(\d+)(?:,\s*([\d.]+))?/);
    if (m && (m[4] === undefined || +m[4] > 0.5)) return `${m[1]} ${m[2]} ${m[3]}`;
    el = el.parentElement;
  }
  return tone === "dark" ? "24 60 30" : "255 255 255";
}

/**
 * The header has no bar of its own. Over the page it is type and a pill; once you scroll, a soft fade of the
 * exact colour of the section beneath it rises behind the type, with a blur that thins out downward, so it
 * melts into every section. It hides while scrolling down and comes back on the way up.
 */
export default function Header() {
  const path = usePathname();
  const [open, setOpen] = useState(false);
  const [tone, setTone] = useState<Tone>("dark");
  const [ground, setGround] = useState("24 60 30");
  const [hidden, setHidden] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const headerRef = useRef<HTMLElement>(null);

  const [menuPath, setMenuPath] = useState(path);
  if (menuPath !== path) {
    setMenuPath(path);
    setOpen(false);
  }

  useEffect(() => {
    let lastY = scrollY;
    let raf = 0;
    const probe = () => {
      raf = 0;
      const y = scrollY;
      const h = headerRef.current?.querySelector<HTMLElement>("[data-bar]")?.offsetHeight ?? 72;
      const under = document.elementsFromPoint(innerWidth / 2, h / 2).find((el) => !headerRef.current?.contains(el));
      const sec = (under?.closest("[data-tone]") as HTMLElement | null) ?? null;
      const t = (sec?.dataset.tone as Tone | undefined) ?? "light";
      setTone(t);
      setGround(groundOf(sec, t));
      setScrolled(y > 40);
      if (Math.abs(y - lastY) > 6) {
        setHidden(y > lastY && y > 320);
        lastY = y;
      }
    };
    const onScroll = () => (raf ||= requestAnimationFrame(probe));
    probe();
    addEventListener("scroll", onScroll, { passive: true });
    addEventListener("resize", onScroll);
    return () => {
      removeEventListener("scroll", onScroll);
      removeEventListener("resize", onScroll);
      cancelAnimationFrame(raf);
    };
  }, [path]);

  useEffect(() => {
    document.documentElement.style.overflow = open ? "hidden" : "";
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const dark = tone === "dark" && !open;
  const shown = (scrolled || open);

  return (
    <header
      ref={headerRef}
      style={{ ["--hdr" as string]: open ? "255 255 255" : ground }}
      className={`fixed inset-x-0 top-0 z-50 transition-[transform,color] duration-500 ease-[cubic-bezier(.16,1,.3,1)] ${dark ? "text-white" : "text-forest"} ${hidden && !open ? "-translate-y-full" : "translate-y-0"}`}
    >
      {/* the blend: section colour fading down, with a blur that fades with it */}
      <div aria-hidden className={`pointer-events-none absolute inset-x-0 top-0 h-[calc(var(--header-h)+44px)] transition-opacity duration-500 ${shown ? "opacity-100" : "opacity-0"}`}
        style={{
          background: "linear-gradient(180deg, rgb(var(--hdr) / .94) 0%, rgb(var(--hdr) / .78) 52%, rgb(var(--hdr) / 0) 100%)",
          backdropFilter: "blur(10px)", WebkitBackdropFilter: "blur(10px)",
          maskImage: "linear-gradient(180deg, #000 55%, transparent)", WebkitMaskImage: "linear-gradient(180deg, #000 55%, transparent)",
          transition: "background .5s, opacity .5s",
        }} />

      <div data-bar className="wrap relative flex h-[var(--header-h)] items-center justify-between gap-6">
        <Link href="/" className="group flex items-center gap-2.5" aria-label={`${SITE.name}, home`}>
          <svg viewBox="0 0 40 40" width="30" height="30" aria-hidden className="shrink-0 transition-transform duration-500 group-hover:rotate-[-8deg]">
            <circle cx="20" cy="20" r="19" fill="none" stroke="currentColor" strokeWidth="1.5" strokeOpacity=".7" />
            <path d="M20 8c-6 7-8.5 11.5-8.5 15.2A8.5 8.5 0 0 0 19 31.6V34h2v-2.4a8.5 8.5 0 0 0 7.5-8.4C28.5 19.5 26 15 20 8Z" fill="var(--leaf)" />
            <path d="M20 14v17M20 21l4-3.5M20 25.5l-3.5-3" stroke="var(--forest)" strokeWidth="1.4" strokeLinecap="round" fill="none" />
          </svg>
          <span className="flex flex-col leading-none">
            <span className="font-display text-[17px] font-medium uppercase tracking-[0.06em]">{SITE.name}</span>
            <span className={`mt-[3px] text-[9.5px] font-semibold uppercase tracking-[0.34em] ${dark ? "text-white/65" : "text-sage"}`}>Wayanad · Kerala</span>
          </span>
        </Link>

        <nav aria-label="Main" className="hidden items-center gap-1 lg:flex">
          {NAV.map((n) => (
            <Link key={n.href} href={n.href}
              className={`rounded-full px-4 py-2 text-[13.5px] font-medium tracking-[0.01em] transition-colors duration-300 ${dark ? "text-white/85 hover:bg-white/12 hover:text-white" : "text-forest/80 hover:bg-forest/[.06] hover:text-forest"}`}>
              {n.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-3">
          <Link href="/contact"
            className={`hidden h-10 items-center gap-2 rounded-full px-5 text-[13px] font-semibold tracking-[0.02em] transition-[background-color,color,transform] duration-300 hover:-translate-y-px active:translate-y-0 sm:inline-flex ${dark ? "bg-white text-forest hover:bg-leaf" : "bg-brand text-white hover:bg-forest"}`}>
            Enquire <ArrowRight size={15} aria-hidden />
          </Link>
          <button type="button" onClick={() => setOpen((o) => !o)} aria-expanded={open} aria-controls="menu"
            className={`grid h-11 w-11 place-items-center rounded-full ring-1 lg:hidden ${dark ? "ring-white/40" : "ring-forest/25"}`} aria-label={open ? "Close menu" : "Open menu"}>
            {open ? <X size={20} aria-hidden /> : <Menu size={20} aria-hidden />}
          </button>
        </div>
      </div>

      {/* phone menu */}
      <div id="menu" hidden={!open} className="fixed inset-0 top-[var(--header-h)] z-40 overflow-y-auto bg-white lg:hidden">
        <nav aria-label="Main" className="wrap flex min-h-full flex-col pb-10 pt-6">
          {NAV.map((n, i) => (
            <Link key={n.href} href={n.href} onClick={() => setOpen(false)}
              className="flex min-h-[64px] items-center justify-between border-b border-line font-display text-[30px] uppercase text-forest"
              style={{ animation: open ? `enter-menu .6s ${0.04 * i}s both cubic-bezier(.16,1,.3,1)` : undefined }}>
              {n.label}
              <ArrowRight size={20} className="text-brand" aria-hidden />
            </Link>
          ))}
          <Link href="/contact" onClick={() => setOpen(false)} className="btn btn-primary mt-10 w-full">Enquire on WhatsApp</Link>
          <p className="mt-6 text-muted">{SITE.district}, Kerala</p>
        </nav>
      </div>
      <style>{`@keyframes enter-menu{from{opacity:0;transform:translateY(14px)}to{opacity:1;transform:none}}`}</style>
    </header>
  );
}
