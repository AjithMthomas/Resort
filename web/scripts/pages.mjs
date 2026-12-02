// Screenshot each section of the pages at desktop and phone width (installed Chrome, headless, one browser).
// Usage: node scripts/pages.mjs [baseUrl] [outDir] [--quick]
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const args = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const quick = process.argv.includes("--quick");
const [base = "http://localhost:3100", out = ".taste-skill/shots"] = args;
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];
const S = (id) => `section[aria-labelledby="${id}"]`;
const PAGES = {
  "/": ["top", S("intro-title"), S("walk-title"), "walk:0.1", "walk:0.85", S("cottages-title"), S("road-title"), S("exp-title"), "seasons:0.1", "seasons:0.9", S("land-title"), S("explore-title"), S("arrive-title"), S("close-title"), "footer"],
  "/cottages": quick ? [] : ["top", "#pool", "#garden"],
  "/wayanad": quick ? [] : ["top", S("trad-title")],
  "/contact": quick ? [] : ["top"],
};

for (const [label, viewport] of [["d", { width: 1440, height: 900 }], ["m", { width: 390, height: 844 }]]) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1, reducedMotion: "no-preference" });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`[${label}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${label}] pageerror: ${e.message}`));
  for (const [path, stops] of Object.entries(PAGES)) {
    if (!stops.length || (label === "m" && path !== "/")) continue;
    await page.goto(base + path, { waitUntil: "domcontentloaded", timeout: 180000 });
    await page.waitForTimeout(4000); // hero entrance (the live map and the walk keep loading in the background)
    for (const s of stops) {
      await page.evaluate(async (s) => {
        const go = (y) => (window.__lenis ? window.__lenis.scrollTo(y, { immediate: true }) : window.scrollTo(0, y));
        const sec = (q) => document.querySelector(q);
        if (s === "top") go(0);
        else if (s === "footer") go(document.body.scrollHeight);
        else if (s.includes(":")) {
          const [name, f] = s.split(":");
          const el = name === "walk" ? sec('section[aria-label="Virtual walk-through"]') : sec("#seasons");
          go(el.offsetTop + (el.offsetHeight - innerHeight) * Number(f));
        } else go(sec(s).getBoundingClientRect().top + scrollY);
      }, s);
      await page.waitForTimeout(s.includes(":") ? 2200 : 1900);
      const name = `${out}/${label}${path.replace(/\//g, "_")}_${s.replace(/[^a-z0-9.]/gi, "").slice(0, 28)}.png`;
      await page.screenshot({ path: name });
    }
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - innerWidth);
    if (overflow > 0) errors.push(`[${label}] ${path}: page scrolls sideways by ${overflow}px`);
  }
  await ctx.close();
}
await browser.close();
console.log(errors.length ? "ISSUES:\n" + [...new Set(errors)].join("\n") : "no console errors, no sideways scroll");
