"use client";

import { useEffect, useRef, useState, type RefObject } from "react";
import { SEASONS } from "@/content/site";

const FADE = 0.45; // time constant of the cross-fade, seconds

/** Sound of the season scene, no controls: one looped recording per season, starting by itself when the scene
 *  comes into view, cross-faded as the seasons change, silent when the scene or the tab is out of view.
 *  Browsers hold audio back until the visitor has clicked, tapped or pressed a key once on the page
 *  (scrolling does not count), so the first such action releases it. */
export default function SeasonSound({ idx, scene }: { idx: number; scene: RefObject<HTMLElement | null> }) {
  const [inView, setInView] = useState(false);
  const [hidden, setHidden] = useState(false);
  const ctx = useRef<AudioContext | null>(null);
  const channels = useRef(new Map<string, GainNode>());
  const wanted = useRef(false);

  useEffect(() => {
    const el = scene.current;
    if (!el) return;
    // "in view" = the scene crosses the middle fifth of the screen
    const io = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin: "-40% 0px -40% 0px" });
    io.observe(el);
    const vis = () => setHidden(document.hidden);
    document.addEventListener("visibilitychange", vis);
    return () => {
      io.disconnect();
      document.removeEventListener("visibilitychange", vis);
    };
  }, [scene]);

  useEffect(() => {
    const open = channels.current;
    return () => {
      void ctx.current?.close();
      ctx.current = null;
      open.clear();
    };
  }, []);

  useEffect(() => {
    const release = () => {
      if (wanted.current) void ctx.current?.resume();
    };
    const events = ["pointerdown", "pointerup", "keydown", "touchend"] as const;
    events.forEach((e) => window.addEventListener(e, release, { passive: true }));
    return () => events.forEach((e) => window.removeEventListener(e, release));
  }, []);

  useEffect(() => {
    const playing = inView && !hidden ? SEASONS[idx].id : null;
    wanted.current = playing !== null;
    if (playing) ctx.current ??= new AudioContext();
    const ac = ctx.current;
    if (!ac) return;
    if (playing) {
      void ac.resume();
      if (!channels.current.has(playing)) {
        const gain = ac.createGain();
        gain.gain.value = 0;
        gain.connect(ac.destination);
        channels.current.set(playing, gain);
        fetch(`/audio/seasons/${playing}.mp3`)
          .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`${r.status}`))))
          .then((data) => ac.decodeAudioData(data))
          .then((buffer) => {
            const src = ac.createBufferSource();
            src.buffer = buffer;
            src.loop = true;
            src.connect(gain);
            src.start();
          })
          .catch(() => channels.current.delete(playing)); // tried again the next time this season shows
      }
    }
    channels.current.forEach((gain, id) => gain.gain.setTargetAtTime(id === playing ? 1 : 0, ac.currentTime, FADE));
    if (playing) return;
    const t = setTimeout(() => void ac.suspend(), FADE * 4000);
    return () => clearTimeout(t);
  }, [idx, inView, hidden]);

  return null;
}
