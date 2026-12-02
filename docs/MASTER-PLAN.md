# Tropical Retreat — Master Architectural & Build Plan

Version 1.0 · 30 Nov 2026 · Status: **draft, awaiting answers to §1**

Sources studied:
- `refference assets/plan cottage with pool.pdf` (Block-1, Plan A, scale 1:100)
- `refference assets/plan cottage without pool.pdf` (Block-2, Plan B, scale 1:100)
- `refference assets/overall properly look.jpeg` (aerial concept render)
- `refference assets/with pool image reference.jpeg` (cut-away render of the pool cottage)
- Readable crops of the drawings: `docs/plan-crops/`

This plan **supersedes** the original brief wherever the drawings say something different. The brief itself says the plans are non-negotiable, so the drawings win.

---

## 00. Client decisions (1 Dec 2026), which override everything below, §0 included

| # | Decision | Replaces |
|---|---|---|
| D1 | The resort is at **Kenichira**, Wayanad. All copy says Kenichira (the permit's "Poothadi Panchayath" is the local body, not the place name). | §2 wording |
| D2 | **Site layout:** the five cottages **and the reception** are on one side of the internal road. The common pool, tennis court, treehouse, kids' area and a small parking area are on the other side. | §3 diagram (reception, parking and treehouse positions) |
| D3 | **Walk-through modes are Day and Night only.** Day: morning mist that lifts into sunlight with sun rays. No monsoon rain in the walk (the seasons stay as a separate section of the website). Night: lights on, a natural sky with moon and stars. Rooms must stay bright and clearly visible in both. | §12.2 day thirds |
| D4 | **Blender frames appear only in the 3D scroll walk.** Other sections use Wayanad photographs and a floor plan drawn from the permit drawings. | — |
| D5 | Explore uses a **live Google map** (route from the resort to each place). Kurumbalakotta and tribal heritage (En Ooru) are included. | §11 explore list |
| D6 | Production is free and local: Cycles on the laptop, every 3rd frame + RIFE, run in the background under a memory/temperature guard. No paid render farm. | §6, §12.1 "rented cloud GPU" |
| D7 | **The walk stays inside the property:** it starts at the gate on the boundary, never on the public road. | §5 Screen 01 |
| D8 | **The cottage tour includes the dressing room and bathroom** (between the bed and the pool). | §5 quick-nav |
| D9 | **Reuse every frame that can be reused.** Cottage 02 (garden) copies every Cottage 01 frame that cannot see the rear yard; frames whose camera did not change are never rendered twice (`3d/scripts/reuse_frames.py`). | — |

## 0. Client decisions (30 Nov 2026), which override everything below

| # | Decision |
|---|---|
| C1 | Pools on **Cottage 01 and Cottage 03** only. Cottages 02, 04 and 05 have no pool. |
| C2 | The **cut-away pool render is the exact finished look.** The pool size and finish follow that image (about 4.5 × 2.2 m, spanning behind the bedroom glass), not the 2.50 × 1.50 m on the drawing. |
| C4 | The stone pyramid roof features from the aerial render **will be built**. The base is a flat roof with a charcoal fascia, and stone pyramids sit on top. |
| C5 | The road runs in **front** of the cottages and the pools are at the **back**. The aerial render's pool placement is wrong; its general mood and facilities are still a valid reference. |
| C6 | There is no land plan. **Claude designs the site layout** (indicative, sized realistically). |
| C7 | **Claude designs the treehouse.** |
| C8 | The resort name, WhatsApp number, address and policies come **last**. Use a configurable placeholder brand. |
| — | No construction photos exist. Every visual is a render. |

## 1. Conflicts found (original analysis; resolved in §0)

| # | Conflict | What the sources say | Default in this plan |
|---|---|---|---|
| C1 | **Which cottages have pools** | Brief: 01 and 03. Permit area table: Block-1 **and Block-5** are 42.80 m² (pool type) and Blocks 2–4 are 38.84 m². Aerial render: pools on the 1st and 2nd cottages. | Follow the **brief (01 and 03)**, but this has to be confirmed. If the permit is right, it should be **01 and 05**. |
| C2 | **Size of the private pool** | Plan A: **open pool 2.50 × 1.50 m**, a plunge pool. Both renders show a much larger pool (about 5–6 m wide). | Build it **2.50 × 1.50 m as drawn** and call it a *private plunge pool* in all copy. Showing a bigger pool would be misleading advertising. |
| C3 | **"Living hall and open kitchen" don't exist** | Both plans are a **studio cottage**: sit-out, an open pantry, one bedroom with a lounge corner, an accessible toilet and a dressing area. There is no separate hall. | Screen 04 is renamed **"Sit-out, Lounge Corner & Pantry"** (see §5). No hall is invented. |
| C4 | **Roof form** | The elevation and section show a **flat RCC slab roof** with a projecting sunshade (chajja). The aerial render adds stone-clad pyramid features on the roofs. The cut-away render shows a flat roof with a dark fascia. | **Flat roof with a dark grey fascia**, as in the elevation and cut-away. The pyramid features go in only if they are really being built. |
| C5 | **Pool side** | Brief: the pool is opposite the road. Plan A: the pool is at the **rear**, behind the bedroom's sliding door (SD1), and the entrance and sit-out are at the front. The aerial render puts pools on the **road side**. | **Pool at the rear, uphill and away from the road**, matching the brief and Plan A. The aerial render is wrong on this point and must not be copied. |
| C6 | **Plot size vs facilities** | The permit gives a plot of **0.1620 ha (1,620 m²)** with 12.47 % coverage. A tennis court alone needs about 23.8 × 11 m of play area (≈ 650 m² with run-off), and the site also holds reception, parking, a common pool, a kids' area and a treehouse. | Assume the facilities sit on **adjacent or contiguous land** under the same ownership. **A full site plan or survey sketch is needed.** |
| C7 | **Treehouse** | It isn't in any reference, and the brief says not to invent unsupported details. | A placeholder spot at the **far uphill end of the road**. Design it only once a reference or sketch arrives. |
| C8 | **Reception, gate, common pool, kids' area, tennis court** | There are no drawings, only the aerial render. | Use the aerial render as the layout reference, with plausible standard dimensions, marked *indicative*. |
| C9 | **Number of cottages in the render** | The aerial render shows only 4 cottages. | 5 cottages, per the permit and brief. |
| C10 | **Orientation** | The north arrow puts N to the left of the sheet, which means the pool/rear side faces roughly **east**. | Light the pool with morning sun ("sunrise plunge"). **Verify on site.** |

**Also needed from you:** the WhatsApp number (I won't use the owner's phone number from the permit sheet unless you confirm it), the resort address and Google Maps pin, the treehouse reference, any construction photos, and pricing and policies.

---

## 2. Site facts

- **Location:** Poothadi Panchayath, Ward 17, Survey No. 114, Wayanad, Kerala. Coordinates **11°42′36.9″N 76°08′46.6″E**.
- **Climate and look:** Wayanad highlands, so expect monsoon greens, mist, coconut and areca palms, coffee and pepper understorey, and laterite soil. Vegetation in the scene must be *Kerala*, not generic Bali or Caribbean.
- **Permit:** Special Residential A2 (resort cottages). Total built-up area 202.12 m², floor area 187.12 m², FSI 0.11.
- **Construction:** laterite masonry in CM 1:6, RCC M20 roof slab 10 cm, RCC lintel 15 cm, PCC flooring, R.R. masonry foundation.
- **Slope:** the site falls gently from the forest edge (cottages, uphill) down to the public road (gate, downhill). The facilities sit on a terrace held by a **random-rubble stone retaining wall**, as in the aerial render.

---

## 3. Site layout (indicative; Claude designs it per C6, arranged per D2)

Order along the internal road from the gate. The cottages **and the reception** are on the uphill side (D2). The common pool, kids' area, tennis court, treehouse and parking are on the lower side:

```
                 FOREST EDGE (uphill)
  ┌──────────────────────────────────────────────────────────────┐
  │            [pool]   (garden) [pool]   (garden) (garden)       │  ← private pools / gardens at the REAR
  │ RECEPTION   C01      C02      C03      C04      C05           │
  │  steps      steps    steps    steps    steps    steps         │  ← fronts + sit-outs face the road
  │ ═════════════ INTERNAL ROAD (rises gently) ══════════════════ │
  │ PARKING │ TENNIS COURT │ KIDS │ COMMON POOL + deck │ TREEHOUSE │  ← lower terrace
  │ GATE    └──────────── stone retaining wall ──────────────────┘
  └──── PUBLIC ROAD (downhill) ──────────────────────────────────
```

- **Gate:** stone-clad pillars with wall lights and a sliding metal gate (aerial render).
- **Reception:** single storey with a flat roof, a stone-clad wall carrying the "TROPICAL RETREAT RESORT" sign, glazed front and warm interior. It is the first building on the cottage side, facing the parking across the road (D2).
- **Parking:** 4–6 marked bays on interlocking pavers, right inside the gate.
- **Cottages:** five in one row on stepped plinths that follow the slope, with each plinth about 0.45 m above its own ground. Steps (and a 1:12 ramp for the accessible unit) lead up from the road to each sit-out.
- **Common pool:** a rectangular pool with a timber deck, umbrellas and loungers on the lower terrace. It must look **clearly bigger and more public** than the private plunge pools.
- **Kids' play area:** a play tower with a slide on a rubber safety surface, next to the common pool.
- **Tennis court:** a blue hard court with green surrounds, chain-link fencing and floodlights, next to the parking. The terrace runs parking → tennis → kids → common pool → treehouse, so the walk can come back down it from the treehouse (Screens 08 → 09 → 10).

---

## 4. Cottage architecture (from the drawings)

### Common shell, Plans A and B

| Item | Value |
|---|---|
| Overall footprint | **7.70 m × 5.20 m**. The sit-out bay is recessed 0.60 m (the left zone is 4.60 deep). |
| Zones, left to right | 2.00 m (sit-out at front, pantry behind) + 5.70 m (bedroom, then toilet and dressing) |
| Floor-to-ceiling | 3.00 m |
| Plinth above ground | 0.45 m |
| Building height | 3.55 m |
| Roof | Flat RCC slab, 10 cm, with a fascia band |
| Sunshade (chajja) | 0.60 m projection at lintel level |

| Room | Size (m) | Notes |
|---|---|---|
| Sit-out | 2.00 × 2.20 | Open, front-left. Two cane chairs and a round table. Stone-clad corner pillar (cut-away render). |
| Main door **MD** | 1.20 × 2.10 | From the sit-out into the bedroom |
| Pantry | 1.80 × 2.00 | Rear-left and **open to the bedroom**. Counter, small fridge and hob. Kitchen window **KW2** (1.20 × 1.00) in the rear wall. A study desk and chair sit at the pantry/bedroom edge. |
| Bedroom | 3.50 × 4.80 | Queen bed against the right partition with bedside tables on both sides. **Lounge corner** near the front window with two armchairs and a round table. |
| Front window **W4** | 2.00 × 1.50 | Bedroom, road side, with a planter bed outside |
| Side window **W1** | 0.60 × 1.50 | Beside the main door |
| Rear sliding door **SD1** | 3.30 × 2.50, glazed | Bedroom to the rear. In Plan A it opens to the pool verandah; in Plan B to a private rear garden strip. |
| Accessible toilet | 1.60 × 3.20 | Rear-right, with vent **V** (1.00 × 0.90). WC, wash basin and shower with grab rails. |
| Dressing | 1.50 × 1.50 | Front-right, door **D1** (0.90 × 2.10) |

### Plan A: with a private pool (Block-1 type, 42.80 m² built-up)
- **Rear verandah**, 1.20 m deep and about 3.3 m wide, directly outside SD1. This is the **pool-side sitting space**: two compact loungers or chairs and a side table.
- **Open plunge pool**, **2.50 × 1.50 m**, just beyond the verandah with its long side parallel to the cottage. Tiled in aqua mosaic, with an underwater light and a steel ladder.
- **Privacy:** a rendered compound wall (white, with wall washers) wraps the rear yard, and tropical planting runs along the wall base (cut-away render).
- **Access ramp:** 1.20 m wide at a 1:12 slope on the sit-out side, so this is a **step-free accessible cottage**.
- **Pool view from the bed:** the bed faces SD1 across the room, so the pool shows through the full-height glass. This shot is the key image for Screen 05.

### Plan B: no pool (Block-2 type, 38.84 m² built-up)
- The same rooms and shell. There is no verandah projection and no pool.
- SD1 opens to a planted rear garden strip with a privacy wall.

### Materials (cut-away render)
White lime-plaster walls, dark charcoal fascia and parapet, a grey split-stone feature pillar, beige large-format floor tiles, walnut-toned doors and bed frame, a jute rug, grey bedding accents, wicker lounge chairs, grey slate tiles in the toilet, gravel and stepping-stone approach paths, and warm 2700 K wall lights.

---

## 5. Revised 10-screen storyboard

The camera height is 1.6 m (eye level) for every walking shot. Each screen owns a scroll range, and the journey is one continuous camera path rendered in a single pass, so nothing teleports.

| # | Screen | Camera | Corrected content | Headline |
|---|---|---|---|---|
| 01 | Grand Entrance | Starts **just inside the gate**, at the property border (D7: no public road), and moves up the internal road | Gate pillars from inside, boundary wall and planting, the internal road rising beyond | Your Escape Begins Here |
| 02 | Reception & Parking | Through the gate, a pan left to reception, then aligns with the road | Reception, parking, the slope begins | Arrive. Unwind. Stay. |
| 03 | Five Cottages | Tracks up the road with a slight lift; the cottages light up one at a time | 5 cottages in a row. The pool cottages are marked by the *glow above their rear walls*; their pools stay hidden from the road, which is correct. Hotspots appear here. | Five Private Cottages. One Beautiful Escape. |
| 04 | C01: Sit-out, Lounge & Pantry | Up the steps (or ramp), across the sit-out, through MD; reveals the lounge corner, then pans to the open pantry | **No hall.** Honest studio layout. | Designed for Comfort. Made for Memories. |
| 05 | C01: Bedroom & Pool View | Turns to the bed and pushes toward SD1; the pool glows through the glass | The bed, warm lamps and the plunge pool beyond | Wake Up to Your Own Private Escape. |
| 06 | C01: Private Plunge Pool | SD1 slides open, the camera steps onto the verandah, then a slow pan across the pool to the sitting space | 2.5 × 1.5 m plunge pool, verandah chairs, privacy wall. CTA: Enquire about Cottage 01. | Your Own Private Waterside Escape. |
| 07 | C02: No Pool | Back out to the road, then a short travel to C02 and an exterior reveal with a glimpse through W4 | The rear garden is visible, with no pool. CTAs: View Cottage, Details, WhatsApp. | Comfort, Privacy and Calm. |
| 08 | Treehouse | Up the road past C03–C05 to the far end of the lower side, into the greenery, then a crane-up | Claude designs it (C7). | A Little Closer to Nature. |
| 09 | Common Pool & Kids | Descends to the lower terrace; reveals the pool, then pans to the play area | Clearly larger and public. Families. | Make Room for Play. |
| 10 | Tennis & Aerial | Reveals the court, then a long crane-up into the aerial hero shot and holds | Every facility on one property. | Your Escape Starts Here. CTAs: Explore Cottages / Book on WhatsApp |

**Lighting arc:** late golden hour on Screen 01 drifting to early blue hour on Screen 10, which matches the dusk mood of the references. The sun moves continuously, so the lighting never jumps between shots.

**Interior quick-nav (Screens 04–06):** Sit-out → Lounge → Pantry → Bedroom → Dressing & bath → Pool → Pool-side seating. These are buttons that jump the scroll. The dressing room and accessible toilet (D1 door, wardrobe, basin and mirror, shower, WC) are part of the walk (D8).

---

## 6. Rendering strategy (changed from the brief)

**The recommendation is to flip the hybrid.** The brief asks for real-time 3D with pre-rendered fallbacks. For photoreal Kerala vegetation, water and interiors on a mid-range phone, real-time WebGL can't reach the quality the brief asks for. The usual way to get there is a **pre-rendered camera path scrubbed by scroll**, the technique Apple uses on its product pages.

| Layer | Tech | Role |
|---|---|---|
| Cinematic journey | **Blender (Cycles)**, a single continuous camera path rendered to frame sequences: AVIF/WebP, desktop 16:9 and a **separate 9:16 mobile camera** | All 10 screens, photoreal, with perfectly consistent lighting and no clipping through walls |
| Playback | `<canvas>` frame scrubbing driven by **GSAP ScrollTrigger + Lenis**; frames streamed per chapter (the current chapter plus the next one) | Smooth on phones, works under fast scrolling, no WebGL needed |
| Hotspots | Camera matrices exported from Blender per frame, with 3D anchor points projected to screen coordinates in JS | Cottage hotspots that stick to the buildings as the camera moves, without a 3D engine |
| Optional v2 | React Three Fiber, or Gaussian splats via **Spark** once the real property is built | An interactive "explore the map" mode, or a real-capture walkthrough later |

**Budget:** about 60–90 frames per screen, so roughly 900 frames per aspect ratio. At 1600 × 900 AVIF (about 70 KB each) that is about 65 MB in total, and the first screen is about 5 MB. Mobile at 720 × 1280 is about 35 MB. Frames are streamed, never loaded all at once.

**Fallbacks:**
- For `prefers-reduced-motion` and slow networks, use one still per screen with crossfades.
- For no-JS, show a static still gallery.

**Production reality:**
- Blender isn't installed on this machine yet, and the GTX 1650 (4 GB) is too slow to path-trace dense foliage for about 1,800 frames. Use a **cloud GPU or render farm** for the final renders and the local machine for drafts.
- I can build the base model procedurally with Blender Python, using the exact dimensions in §4.
- Vegetation comes from CC0 and licensed libraries (Poly Haven, BlenderKit, Fab/Megascans) and is scattered with geometry nodes.
- A Blender artist pass on vegetation and interior dressing will noticeably raise realism.

**Honesty rule:** until real photos exist, every render is labelled **"Artist's impression, final property may vary."**

---

## 7. Technology stack

| Area | Choice | Change from the brief |
|---|---|---|
| Framework | Next.js 16 (App Router), React 19.2, TypeScript | Same |
| Styling | Tailwind CSS 4 with design tokens | Same |
| Scroll | GSAP 3 + ScrollTrigger (free for commercial use, all plugins included), Lenis | Same |
| UI motion | Motion (formerly Framer Motion) | Same. GSAP owns the scroll and camera; Motion only animates UI, so the two never drive the same property. |
| 3D runtime | **Not used in v1** | **Changed.** R3F/Drei/Three move to the optional v2 map. |
| 3D production | Blender 4.x/5.x, Cycles, bpy scripts, geometry nodes | Same tool, different output (frame sequences) |
| Forms | React Hook Form + Zod, Route Handler + Resend for email | Adds email delivery |
| Icons | lucide-react | Same |
| Tests | Vitest + RTL, Playwright (viewports 320–1920) | Same |
| Hosting | Vercel for the site, **Cloudflare R2 + CDN for frames** (no egress fees) | Adds R2 |
| Analytics | Plausible (cookieless, so no consent banner is needed) | Picks one option |
| Maps | Google Maps embed with a "Get directions" deep link | Specified |

---

## 8. Site map & content model

**Routes:**
- `/` (cinematic journey)
- `/cottages`
- `/cottages/[slug]` (×5)
- `/experiences`
- `/gallery`
- `/location`
- `/faq`
- `/contact`
- `/privacy`
- `/terms`

**Typed config (`content/cottages.ts`):** number, slug, plan (A or B), hasPrivatePool, built-up m², occupancy, amenities, gallery, FAQs, WhatsApp message.

**WhatsApp:**
- The number comes from `NEXT_PUBLIC_WHATSAPP_NUMBER` and is never hard-coded.
- The enquiry panel asks for check-in, check-out and guest count, then fills them into the message:
  > Hello, I would like to enquire about Cottage 01 at Tropical Retreat Resort. Preferred check-in: 12 Jan 2027 · Check-out: 14 Jan 2027 · Guests: 2. Please share availability and pricing.
- The UI says plainly that an enquiry is not a confirmed booking.

---

## 9. Things the brief missed (added)

1. **Accessibility as a selling point:** every cottage has an accessible toilet, and Plan A has a 1:12 ramp. Market a "step-free cottage".
2. **Honest pool language:** say "private plunge pool", and label renders "artist's impression".
3. **Sticky mobile WhatsApp button** and click-to-call.
4. **Skip tour / chapter navigation** for returning visitors, with the progress kept in the URL hash (`/#cottage-01`) so scenes can be shared.
5. **Reduced-motion and low-data mode.**
6. **SEO:** schema.org `Resort` / `LodgingBusiness` with an `Accommodation` per cottage, geo coordinates, OG images, sitemap, and a link to the Google Business Profile.
7. **Analytics events:** WhatsApp clicks per cottage and per screen, so you can see which scene converts.
8. **"How to reach":** nearest airports (Kozhikode, Kannur), rail and road. Nearby attractions only once you confirm them.
9. **Monsoon and season info**, plus a house-rules and policies page (check-in times, cancellation, children, pets, quiet hours).
10. **Guest reviews** (Google reviews embed) once they exist.
11. **Language:** English at launch, with the structure ready for Malayalam.
12. **Legal display:** any Kerala tourism or panchayat licence numbers, and GST if it applies.
13. **Performance budget:**
    - LCP under 2.5 s on 4G
    - first-scene payload under 6 MB
    - CLS under 0.05
14. **Client handover manual** (PDF skill): how to update prices, photos and the WhatsApp number.

---

## 10. Build phases

| Phase | Output | Skill / agent |
|---|---|---|
| 0 | Answers to §1, client assets | — |
| 1 | Art direction and design tokens | design-taste-frontend → ui-ux-pro-max |
| 2 | Next.js scaffold, conventional pages and the WhatsApp system, with **placeholder stills** in the journey | impeccable |
| 3 | Blender base model from §4 (procedural), camera path, draft renders | bpy scripts |
| 4 | Scroll engine: frame streamer, hotspot projection, chapter nav, mobile 9:16 | GSAP + Lenis |
| 5 | Final photoreal renders on a render farm, encoding, upload to R2 | Blender, render farm |
| 6 | Polish, screenshots at 320–1920 | impeccable, run, impeccable-finish-reviewer |
| 7 | Code review, deploy to Vercel, DESIGN.md, handover PDF | code-review, impeccable-documenter, pdf |

Phases 2 and 3 can run in parallel, so the site is usable with stills before the renders are finished.

---

## 11. Design direction and Wayanad content (client, 30 Nov 2026): parked until the 3D scroll is done and tested

**Visual reference:** a client-supplied green and white resort homepage mock. Its *style cues* are borrowed (palette, condensed headings, brush/torn-edge image masks, large faded "ghost" words behind section titles, misty-forest footer). Its logo and content are not copied.

**Fonts:**
- Headings: **Oswald** (condensed bold, uppercase), with ghost words in Oswald at about 8 % opacity.
- Nav, UI and body: **Montserrat**.
- The mock's body copy looks like Verdana. That's a desktop system font missing on Android and iPhone, so Montserrat is used for body text to keep phones consistent.

**Greens sampled from the reference:**

| Token | Hex | Use |
|---|---|---|
| brand | `#00843F` | Section titles, primary buttons |
| heading | `#1A6B3C` | Sub-headings |
| leaf | `#6CBA42` | Secondary buttons, highlights |
| sage | `#4E9672` | Translucent info panels |
| forest | `#183C1E` | Brush-masked dark bands |
| deep | `#1E3C30` | Footer |
| mist | `#96A28A` | Fog gradients, muted text on dark |

Plus white `#FFFFFF` and off-white `#F7F9F6`. These **replace** the brief's §9 palette.

**Wayanad sections to plan later:**
- Mornings in the mist
- Monsoon months
- Seasons strip (mist, coffee blossom, monsoon, paddy harvest)
- From the land: GI-tagged Wayanad Robusta coffee, pepper, GI-tagged Gandhakasala and Jeerakasala rice, cardamom, tea, areca
- Traditions: Adivasi communities (Paniya, Kurichiya, Kuruma, Kattunayakan), the Pazhassi Raja history, Pulpally Seetha Devi temple, Thirunelli, Jain heritage. These must be written respectfully, with no photos of people unless they consented.
- Explore Wayanad:
  - Near: Kuruva Island (Forest Dept. controlled entry), the Kabani river, Pulpally
  - Within reach: Muthanga, Edakkal Caves, Phantom Rock, Karapuzha
  - Day trips: Banasura Sagar, Chembra Peak, Soochipara, Meenmutty, Pookode Lake, Tholpetty, Lakkidi
- Getting here
- Distances to be measured from the final map pin before publishing.

**Journey idea:** open on a **misty Wayanad dawn** and end at **dusk with the lights on**, so the 10 screens read as "a day at the resort".

---

## 12. Final quality spec, day/night modes and the mobile experience (client, 30 Nov 2026)

**The client will not compromise on quality.** The current frames are low-resolution test renders used only to check the walking path.

### 12.1 Final render quality
| | Test (now) | Final |
|---|---|---|
| Renderer | EEVEE (fast preview) | **Cycles path tracing**, denoised |
| Desktop frames | 960×540, every 2nd frame | **1920×1080, every frame** |
| Mobile frames | none | **1080×1920, separate vertical camera** |
| Web format | WebP | AVIF (WebP fallback), about 100–150 KB per frame, streamed one chapter at a time |
| Assets | free CC0 plants and procedural palms | upgraded photoscanned tropical vegetation, scattered grass, refined materials |

**Render hardware.** The local GTX 1650 (4 GB) is too slow for final Cycles frames at this volume. Final renders go to a **rented cloud GPU** (RTX 4090 class). The laptop is used for previews only.

### 12.2 Two modes on the same camera path
The **Day / Night switch** keeps your place. Switching crossfades to the same frame in the other mode.

- **Day:** the journey is split into thirds, with gradual hand-overs of about 60 frames, never a hard cut.
  1. **Misty morning:** volumetric fog drifting in the palms, soft cool light, dew sheen.
  2. **Sunlight:** clear golden sun, crisp shadows, sparkling pools.
  3. **Monsoon rain:** overcast sky, wet reflective paving, puddles, rain streaks, rings on the pool surface, dripping eaves.
- **Night:** a blue-hour sky turning to night with stars and moon. Every light is on: interiors, wall washers, underwater pool lights, bollards, path lamps, reception glow, court floodlights and treehouse lanterns. Fireflies and crickets complete the mood.

### 12.3 Live layers on top of the frames
Rendered frames are still images, so the scene would freeze whenever the visitor stops scrolling. These layers keep it alive:
- **Water shimmer:** a WebGL ripple and caustic distortion applied only to pool pixels, using a per-frame water mask rendered from Blender.
- **Weather motion:** drifting mist (morning), falling rain plus drops sliding on the "glass" (rain), floating dust motes in sunbeams (sun), fireflies (night).
- **Ambient sound,** off by default with a clear toggle: birds and breeze, rain, crickets, pool trickle.
- **Subtle camera feel:** soft vignette and fine film grain. No fake shake.
- **Hotspots** that track the buildings, using camera data exported per frame.
- All layers switch off under `prefers-reduced-motion` and low-power mode.

### 12.4 Mobile
- A dedicated **9:16 render**, so it isn't a cropped desktop frame. The lens is slightly wider and the composition centred for portrait.
- Native touch scrolling, smoothed. Captions sit in the lower third, inside safe areas.
- A thumb-reachable bottom bar with chapter pills, the Day/Night switch and the WhatsApp button.
- Smaller frame sets (about 70 KB) streamed per chapter. The first screen loads in under 3 MB.

### 12.5 Render volume (approximate)
About 3,000 frames per pass across all 10 scenes.
- 2 modes (day, night) × 2 aspect ratios (desktop, mobile) ≈ **12,000 final frames**.
- At about 20–30 s per frame on a cloud RTX 4090, that is **about 70–100 GPU-hours**.

### 12.6 Zero-cost production path (client preference: no spending)
- **Render on the laptop over several nights.**
  - Use EEVEE tuned for quality: baked light-probe GI, ray tracing, volumetric mist. Cycles is too slow on the GTX 1650 at this volume.
  - Render **every 2nd frame**. Generate the frames in between with **RIFE** (free, open-source AI frame interpolation, runs on this GPU via Vulkan). Smooth camera moves interpolate cleanly.
  - Optional free speed-up: Kaggle free GPU notebooks (about 30 GPU-hours/week), if the client makes a free account.
- **Free assets only:** Poly Haven (CC0), BlenderKit free tier, and CC-BY models with credits, plus procedural palms and grass scattering.
- **Every screen:** two master frame sets (16:9 landscape, 9:16 portrait) encoded at several sizes. The player picks a set by screen shape, pixel density and connection (Save-Data), and cover-fits for in-between shapes (tablets, ultrawide).
- **Free hosting:** Vercel's free *Hobby* plan is for non-commercial use only, which rules it out for a resort. Use **Cloudflare Pages** for the site and **Cloudflare R2** for the frames (10 GB free, no bandwidth fees). Both allow commercial use on the free tier. Vercel Pro (paid) remains an option later.
- **Trade-off:** time instead of money (about 1–2 weeks of overnight renders), and EEVEE-level realism rather than full path tracing. Validate with a side-by-side EEVEE-tuned vs Cycles comparison frame before committing.

### 12.7 Reuse and the final property map (client, 30 Nov 2026)
- **Interior tours are rendered once per cottage type.** Tour A (pool) is used for Cottages 01 and 03. Tour B (no pool) is used for 02, 04 and 05. Shared tours start at the sit-out, because the road approach differs per cottage.
- **The final sky view must make the 5 cottages unmistakable.** Labelled markers track the buildings as the camera rises: Reception, Parking, Cottage 01 (pool), 02, 03 (pool), 04, 05, Common Pool, Kids' Area, Tennis Court and Treehouse. They are positioned from per-frame camera data. Tapping a cottage marker opens its tour or details.
- **No full low-quality sequences.** New moves are verified with a few spot frames, then rendered straight to final Cycles. To save time, render every 3rd frame and fill the rest with RIFE v4.6, with no loss of interaction or quality.
