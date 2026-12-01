---
name: Tropical Retreat
description: Private pool cottages in the hills of Wayanad; white paper and forest green torn into each other with brush edges.
colors:
  brand: "#00843f"
  brand-dark: "#006a32"
  heading: "#1a6b3c"
  leaf: "#6cba42"
  sage: "#4e9672"
  forest: "#183c1e"
  deep: "#1e3c30"
  mist: "#96a28a"
  paper: "#ffffff"
  paper-alt: "#f4f7f2"
  ink: "#13241a"
  muted: "#4b5d51"
  line: "#d9e3d6"
  on-dark: "#eef4ec"
  on-dark-muted: "#b9cbbd"
  error: "#b42318"
  error-on-dark: "#ffb4a8"
typography:
  display:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(48px, 6.5vw, 104px)"
    fontWeight: 600
    lineHeight: 0.95
    letterSpacing: "0.005em"
  headline:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(44px, 6.2vw, 96px)"
    fontWeight: 600
    lineHeight: 0.98
    letterSpacing: "0.005em"
  headline-section:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(38px, 5vw, 76px)"
    fontWeight: 600
    lineHeight: 1
  title:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(24px, 2.2vw, 32px)"
    fontWeight: 500
    lineHeight: 1.1
    letterSpacing: "0.01em"
  ghost:
    fontFamily: "Oswald, Arial Narrow, sans-serif"
    fontSize: "clamp(84px, 16vw, 250px)"
    fontWeight: 700
    lineHeight: 0.8
    letterSpacing: "-0.01em"
  lead:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "clamp(17px, 1.35vw, 20px)"
    fontWeight: 400
    lineHeight: 1.7
  body:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "16px"
    fontWeight: 400
    lineHeight: 1.65
  label:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.08em"
  button:
    fontFamily: "Montserrat, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    letterSpacing: "0.1em"
rounded:
  field: "12px"
  tile: "20px"
  panel: "28px"
  pill: "999px"
spacing:
  gutter: "clamp(20px, 4vw, 56px)"
  wrap: "1280px"
  header: "84px"
  band: "clamp(96px, 13vh, 168px)"
  tear: "clamp(40px, 6vw, 110px)"
components:
  button-primary:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "52px"
  button-primary-hover:
    backgroundColor: "{colors.forest}"
    textColor: "{colors.paper}"
  button-ghost:
    backgroundColor: "transparent"
    textColor: "{colors.brand}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "52px"
  button-ghost-hover:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
  button-light:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.forest}"
    typography: "{typography.button}"
    rounded: "{rounded.pill}"
    padding: "0 28px"
    height: "52px"
  button-light-hover:
    backgroundColor: "{colors.leaf}"
    textColor: "{colors.forest}"
  input-field:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.field}"
    padding: "0 16px"
    height: "52px"
  chip-filter:
    backgroundColor: "transparent"
    textColor: "{colors.forest}"
    typography: "{typography.label}"
    rounded: "{rounded.pill}"
    padding: "0 20px"
    height: "44px"
  chip-filter-active:
    backgroundColor: "{colors.brand}"
    textColor: "{colors.paper}"
  enquiry-panel:
    backgroundColor: "{colors.paper}"
    textColor: "{colors.ink}"
    rounded: "{rounded.panel}"
    padding: "40px"
  fact-tile:
    backgroundColor: "{colors.heading}"
    textColor: "{colors.paper}"
    rounded: "{rounded.tile}"
    padding: "20px"
---

# Design System: Tropical Retreat

## Overview

**Creative North Star: "The Torn Landscape"**

The site is a walk from Wayanad's misty hills to a cottage door and back out into the region, built from layers of white paper and deep forest green that tear into each other along brush edges. Every surface is either paper (white, or the faintly green paper-alt) or forest (forest and deep), and the seam between them is never a straight line: an authored torn-edge mask carries one section's colour into the next. Photographs do not sit in rectangles; they are cut by dry-brush masks and paint themselves in as they arrive.

Type is loud and condensed against quiet, generous paper. Oswald uppercase does the shouting at very large sizes, often with a ghost word (the same face, oversized, at about 6% ink) drifting behind the section title; Montserrat carries everything a visitor actually reads. Depth is real and layered rather than shadowed: parallax planes, fog drifting across hero and footer, rain over the monsoon scene, the peak of Chembra standing in front of the word WAYANAD.

The palette, the Oswald/Montserrat pairing and the reference's furniture (transparent header over a full-bleed landscape, brush-edged image masks, ghost words, misty forest footer) are brand commitments from the client's reference and are not open for substitution.

**Key Characteristics:**
- Two grounds only: paper and forest, joined by torn brush edges.
- Oswald uppercase at display scale; ghost words behind section titles.
- Photographs cut and painted in by authored brush masks.
- Layered parallax, fog and rain for depth; almost no shadow.
- One bright accent (leaf) and one action colour (brand).
- Transparent header that takes the tone of the section beneath it.

## Colors

A forest-and-paper palette of greens, with one bright leaf accent and one saturated action green.

### Primary
- **Action Green** (brand): every call to action that sends the visitor toward an enquiry: primary buttons, the active cottage tab and filter pill, links on paper, `h2` section titles on paper, the final step of the route line. Brand-dark exists as a token for darker action states.

### Secondary
- **Leaf** (leaf): the only bright accent. Focus rings, text selection, the light-button hover fill, `h3` titles and links on forest, the active seasons indicator, the resort pin on the map, the logo's leaf. Used sparingly so it stays the brightest thing on screen.

### Tertiary
- **Heading Green** (heading): `h3` titles, labels and meta lines on paper, the fact tiles.
- **Sage** (sage): the dashed route line, the ring around route stops, the scrollbar thumb.
- **Mist** (mist): hover border on form fields.

### Neutral
- **Forest** (forest): the main dark ground (hero underlay, walk band, seasons, map), the primary button's hover fill, ink for headings set on paper outside the `h2` role. Also the browser theme colour.
- **Deep Forest** (deep): the second dark ground, for the closing enquiry section, the traditions band and the footer.
- **Paper** (paper): the default ground and the text colour on photographs.
- **Paper Alt** (paper-alt): alternate paper bands, the photo placeholder behind every image, the tab track.
- **Ink** (ink): body text on paper.
- **Muted Ink** (muted): lead paragraphs and supporting copy on paper.
- **Line** (line): hairline rules, dividers inside the enquiry bar, field borders, chip rings.
- **On Dark / On Dark Muted** (on-dark, on-dark-muted): text and secondary text on forest grounds.
- **Error / Error on Dark** (error, error-on-dark): inline field errors only, on paper and on forest respectively.

### Named Rules
**The One Bright Leaf Rule.** Leaf is the only bright colour in the world. It marks focus, selection, the current state and accents on forest; it never fills a large area and never becomes a second action colour.

**The Action Green Rule.** Brand green means "go toward the enquiry". On paper, primary actions are brand; on forest they invert to the light button, whose hover fills with leaf.

**The Two Grounds Rule.** A section is paper, paper-alt, forest or deep. There is no fifth ground; images and fog supply the rest of the tone.

## Typography

**Display Font:** Oswald (with Arial Narrow, sans-serif)
**Body Font:** Montserrat (with system-ui, sans-serif)

**Character:** A tall condensed uppercase poster face set against a wide, friendly geometric sans. Oswald carries the landscape's scale; Montserrat carries the facts.

### Hierarchy
- **Display** (600, up to clamp(48px, 6.5vw, 104px) and larger for single words, 0.95): the hero word WAYANAD, season names, the closing call, the place name on the getting-here section. Always uppercase, balanced.
- **Headline** (600, clamp(44px, 6.2vw, 96px), 0.98): page `h1`, white on photographs, capped near 13 to 14 characters per line.
- **Section headline** (600, clamp(38px, 5vw, 76px), 1): section `h2`, brand green on paper, on-dark on forest. Uppercase.
- **Title** (500, clamp(24px, 2.2vw, 32px), 1.1, 0.01em): `h3`, card and place names; heading green on paper, leaf on forest. Card titles drop to 18 to 26px in the same face.
- **Ghost** (700, clamp(84px, 16vw, 250px), 0.8): decorative word behind a section title, forest at about 5.5% opacity on paper and white at 6% on forest. Always `aria-hidden`.
- **Lead** (400, clamp(17px, 1.35vw, 20px), 1.7): opening paragraphs, muted ink, max 60ch.
- **Body** (400, 16px, 1.65): everything else.
- **Label** (600, 14px, 0.08 to 0.14em, uppercase): nav links, field labels in the enquiry bar (12px), meta lines under a title, link CTAs, chips. Buttons use the same label at 0.1em.

### Named Rules
**The Shout and Speak Rule.** Oswald is always uppercase and always large enough to read as a shape; Montserrat is never set in Oswald's roles. Nothing a visitor must read at length is in Oswald.

**The Ghost Word Rule.** A ghost word is one or two words in Oswald 700 behind a section title, around 6% ink, drifting slightly against the scroll. It echoes the section; it never carries information.

## Layout

Content sits in one centred wrap (max 1280px) with a fluid gutter (clamp(20px, 4vw, 56px)). Sections are full-bleed bands with tall vertical padding (clamp(96px, 13vh, 168px)) on a 12-column grid at the large breakpoint, usually split 5/7 or 7/5 and frequently asymmetric: photographs overlap each other's corners, fact panels overlap photographs, a column steps sideways. Equal-card rows are avoided; editorial spreads (one large lead, smaller items stepping down beside it) take their place.

The first screen of every page is a full-bleed photograph (100svh on home, 78svh on inner pages) under the transparent 84px header, with the `h1` low on the image and a torn edge closing it. Phones get single columns, a full-screen white menu, and a fixed bottom Enquire bar that appears after the first screen and hides wherever an enquiry form is already visible. Sticky scenes (seasons at 320vh, the 3D walk) hold the viewport while scroll drives them.

**The Torn Seam Rule.** Bands meet at an authored torn edge, never at a straight line. The section that owns the edge draws the neighbouring band's colour into itself with a torn-edge strip (height clamp(40px, 6vw, 110px)), flipped or swapped between edge-a and edge-b so no two seams repeat.

## Elevation & Depth

Depth is layered, not lifted. The system uses parallax planes (the hero is three planes cut from one photograph: sky, the word, then the ridge and trees in front of it), drifting fog tiles, rain tiles, scroll-scrubbed ghost words and darkening gradients over photographs. Shadows are rare, soft and green-tinted, and only lift the few objects that float over a photograph or overlap another image.

### Shadow Vocabulary
- **Floating bar** (`box-shadow: 0 24px 60px -20px rgba(10,30,15,.55)`): the hero enquiry bar over the landscape.
- **Floating panel** (`box-shadow: 0 30px 80px -30px rgba(10,40,20,.35)`): the enquiry panel on paper.
- **Overlap tile** (`box-shadow: 0 30px 60px -28px rgba(10,40,20,.6)`): the fact panel overlapping a photograph.
- **Field focus** (`box-shadow: 0 0 0 4px rgba(0,132,63,.14)`): a soft brand halo on a focused field.

### Named Rules
**The Real Depth Rule.** Depth comes from planes moving at different speeds and weather drifting between them. A shadow appears only when a floating control or tile sits over an image.

**The Still Weather Rule.** Under reduced motion every layer rests: no parallax, no paint-in, fog and rain stop, and photographs are simply shown.

## Shapes

Two shape languages meet. The organic one belongs to the world: torn paper edges between sections, dry-brush rectangles with ragged edges and splatters around photographs, the dry-brush wipe that paints them in. These are authored alpha masks, generated procedurally and deterministically by `scripts/gen_brush.py` into `public/img/brush`: `edge-a`, `edge-b` (torn strips), `blob-a` to `blob-d` (photo frames, rotated through so neighbours differ), `wipe` (the paint-in strip), `fog` (tileable mist) and `rain` (tileable slanted streaks). The geometric one belongs to controls: full pills for buttons, tabs, chips and the enquiry bar (999px), softened panels (28px) and tiles (20px), and fields at 12px. Hairline rules (1px line) divide lists; nothing else gets a border.

**The Brush for Places, Pill for Actions Rule.** Anything that shows the place is cut by a brush mask; anything a visitor presses is a pill. Never put a brush edge on a control or a hard rectangle on a featured photograph.

## Components

### Buttons
Confident pills that fill from the left.
- **Shape:** full pill (999px), 52px tall, 28px side padding, uppercase 14px label at 0.1em, trailing arrow icon.
- **Primary:** brand ground, white text. Hover sweeps a forest fill in from the left (0.45s expo-out), lifts 2px and nudges the arrow 3px right; active presses to scale 0.97.
- **Ghost:** transparent with a 1.5px brand border and brand text; hover sweeps brand in and turns the text white.
- **Light:** for forest grounds and the transparent header over a photograph; white with forest text, hover sweeps leaf in.
- **Text link:** brand (leaf on forest), 600 weight, often uppercase tracked; an underline grows from the left on hover and the arrow moves 4px.

### Chips
- **Style:** pill, 44px tall, uppercase 14px label at 0.08em, 1px line ring, forest text.
- **State:** the active chip or tab gets a brand pill that slides between options (shared layout animation, 0.45 to 0.5s expo-out); text turns white. The cottage-type switch uses the same pill on a paper-alt track.
- **Step chips (on forest):** pill with a white 25% border, numbered with leaf.

### Cards / Containers
- **Corner Style:** photographs are brush-masked rather than rounded; panels 28px, tiles 20px.
- **Background:** photographs sit on paper-alt while loading; fact tiles are heading green with white text and line icons; the dark enquiry panel is translucent forest with a 15% white ring and a light blur.
- **Shadow Strategy:** see Elevation; only floating or overlapping objects.
- **Hover:** place cards lift 4px and their photograph scales to 1.04 over 1.1s.

### Inputs / Fields
- **Style:** 52px tall, white, 1.5px line border, 12px radius, 16px padding, labels above in 600 weight.
- **Focus:** border turns brand with a 4px soft brand halo; every other focusable element gets a 3px leaf outline at 3px offset.
- **Error:** a short sentence directly under its field in the error colour (error-on-dark on forest), tied by `aria-describedby`.

### Navigation
- **Header:** fixed and transparent. It reads the `data-tone` of the section beneath it and turns white text over dark sections, forest over light. It hides while scrolling down past 320px and returns on scroll up with a veil of that tone (forest at 70% or white at 80%, with backdrop blur). Nav links are uppercase 14px at 0.12em with an underline that grows from the left; the Enquire button switches between light and primary with the tone.
- **Phone:** a round outlined menu button opens a full-screen white menu of 34px Oswald uppercase links on hairline rules, each arriving in a short stagger, closed by Escape.

### Enquiry Bar (signature)
The working enquiry on the hero's lower edge: a white pill (28px corners when stacked on phones) holding arrival, departure, guests and cottage cells, each with a 12px uppercase heading-green label and a line icon, divided by hairlines, ending in the primary button. It opens WhatsApp with the message written.

### Brush Photo (signature)
Every featured photograph is cut by one of the blob masks and, when it scrolls into view, paints in: the wipe mask slides across it (1.6s expo-out) while the image settles from scale 1.14 to 1 (2.2s). Photographs already on screen at load stay painted.

### Layered Hero (signature)
Home opens on three planes from one Chembra photograph: the sky, the word WAYANAD in display type, then the ridge and trees cut from the same image (a sky matte traced along the ridge and snapped to image edges) so the peak stands in front of the letters. Each plane moves at its own parallax speed; fog drifts between; letters rise one by one on load. Inner pages use the simpler page hero: one full-bleed photograph, a darkening gradient, fog, the `h1` and a torn edge.

### Seasons Scene
A sticky full-screen scene where scroll cross-fades mist, sun and monsoon photographs with a slow settle in scale, fog strong in winter and two rain layers at different speeds in the monsoon, a display-size season name, and a pill progress indicator in leaf.

## Do's and Don'ts

### Do:
- **Do** close every full-bleed hero and join every band to the next with a torn edge (edge-a or edge-b, flipped to vary).
- **Do** set section titles in Oswald uppercase, brand on paper and on-dark on forest, with a ghost word at about 6% behind them where the section has room.
- **Do** cut featured photographs with a blob mask and let them paint in with the wipe; rotate blob-a to blob-d so neighbours differ.
- **Do** mark each section with `data-tone="light"` or `data-tone="dark"` so the transparent header can match it.
- **Do** use brand green for actions and leaf only for accents, focus and the current state.
- **Do** ease motion with expo-out (cubic-bezier(0.16, 1, 0.3, 1)) and leave every layer still under reduced motion.
- **Do** use line icons at one stroke width beside labels and facts.
- **Do** label cottage images as artist's impressions and credit the Wikimedia Commons photographs.

### Don't:
- **Don't** separate sections with straight hard edges or a fifth background colour.
- **Don't** put a featured photograph in a plain rounded rectangle or a brush mask on a control.
- **Don't** add a second bright accent or use leaf as a large fill.
- **Don't** set reading text in Oswald, or Oswald in sentence case.
- **Don't** lift ordinary content with shadows; depth comes from layers, fog and parallax.
- **Don't** build a split hero over a row of equal cards.
