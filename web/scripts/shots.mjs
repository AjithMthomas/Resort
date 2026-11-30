// Drive the walk-through in installed Chrome and capture screenshots at scroll positions.
// Usage: node scripts/shots.mjs <url> <outDir>
import { chromium } from "playwright-core";
import { mkdirSync } from "node:fs";

const [url = "http://localhost:3100", out = "shots"] = process.argv.slice(2);
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({ channel: "chrome", headless: true });
const errors = [];

async function run(label, viewport, stops) {
  const ctx = await browser.newContext({ viewport, deviceScaleFactor: 1 });
  const page = await ctx.newPage();
  page.on("console", (m) => m.type() === "error" && errors.push(`[${label}] ${m.text()}`));
  page.on("pageerror", (e) => errors.push(`[${label}] pageerror: ${e.message}`));
  await page.goto(url, { waitUntil: "networkidle", timeout: 120000 });
  // wait until all frames are loaded (loading badge disappears)
  await page.waitForFunction(() => !document.body.innerText.includes("Loading"), null, { timeout: 120000 }).catch(() => errors.push(`[${label}] frames did not finish loading in 120s`));
  const span = await page.evaluate(() => {
    const s = document.querySelector('section[aria-label="Virtual walk-through"]');
    return { top: s.offsetTop, len: s.offsetHeight - innerHeight };
  });
  for (const p of stops) {
    await page.evaluate((y) => window.scrollTo(0, y), Math.round(span.top + span.len * p));
    await page.waitForTimeout(1800); // let the scrub settle + decode
    const name = `${out}/${label}_${String(Math.round(p * 100)).padStart(3, "0")}.png`;
    await page.screenshot({ path: name });
    console.log("shot", name);
  }
  await ctx.close();
}

await run("desktop", { width: 1366, height: 768 }, [0, 0.15, 0.3, 0.45, 0.6, 0.8, 1]);
await run("mobile", { width: 390, height: 844 }, [0, 0.6]);
await browser.close();
console.log(errors.length ? "CONSOLE ERRORS:\n" + errors.join("\n") : "no console errors");
