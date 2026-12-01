"use client";

import { useEffect } from "react";
import { usePathname } from "next/navigation";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

gsap.registerPlugin(ScrollTrigger);

declare global {
  interface Window {
    __lenis?: Lenis;
  }
}

/**
 * The page's one motion grammar:
 *  - Lenis smooth scroll driving ScrollTrigger (one instance for the whole site)
 *  - [data-paint]  photographs paint in with a dry-brush wipe when they enter (expo-out)
 *  - [data-depth]  layered parallax (decorative layers only; value = speed, e.g. 0.2)
 *  - .ghost        oversized ghost words drift a little against the scroll
 * Content is visible by default; everything rests under prefers-reduced-motion.
 */
export default function Motion() {
  const path = usePathname();

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;
    const lenis = new Lenis({ lerp: 0.1, smoothWheel: true });
    window.__lenis = lenis;
    lenis.on("scroll", ScrollTrigger.update);
    const tick = (t: number) => lenis.raf(t * 1000);
    gsap.ticker.add(tick);
    gsap.ticker.lagSmoothing(0);
    return () => {
      gsap.ticker.remove(tick);
      lenis.destroy();
      window.__lenis = undefined;
    };
  }, []);

  useEffect(() => {
    const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.__lenis?.scrollTo(0, { immediate: true });
    if (reduced) return;
    // start after the page has hydrated (touching server HTML earlier causes hydration mismatches)
    let ctx: gsap.Context | undefined;
    let cancelled = false;
    const start = () => { if (!cancelled) ctx = build(); };
    const build = () => gsap.context(() => {
      gsap.utils.toArray<HTMLElement>("[data-paint]").forEach((el) => {
        const below = el.getBoundingClientRect().top > innerHeight * 0.92;
        if (!below) return; // already on screen at load: leave it painted
        gsap.set(el, { "--wipe": "100%" });
        gsap.to(el, {
          "--wipe": "0%",
          duration: 1.6,
          ease: "expo.out",
          delay: Number(el.dataset.paintDelay ?? 0),
          scrollTrigger: { trigger: el, start: "top 88%", once: true },
        });
        const img = el.querySelector("img");
        if (img) gsap.fromTo(img, { scale: 1.14 }, { scale: 1, duration: 2.2, ease: "expo.out", scrollTrigger: { trigger: el, start: "top 88%", once: true } });
      });
      gsap.utils.toArray<HTMLElement>("[data-depth]").forEach((el) => {
        const speed = Number(el.dataset.depth);
        gsap.to(el, {
          yPercent: speed * 100,
          ease: "none",
          scrollTrigger: { trigger: el.closest("section") ?? el, start: "top top", end: "bottom top", scrub: true },
        });
      });
      gsap.utils.toArray<HTMLElement>(".ghost").forEach((el) => {
        gsap.fromTo(el, { xPercent: 4 }, {
          xPercent: -6,
          ease: "none",
          scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
        });
      });
    });
    const kick = () => setTimeout(() => { start(); ScrollTrigger.refresh(); }, 900);
    if (document.readyState === "complete") kick();
    else window.addEventListener("load", kick, { once: true });
    return () => {
      cancelled = true;
      window.removeEventListener("load", kick);
      ctx?.revert();
    };
  }, [path]);

  return null;
}
