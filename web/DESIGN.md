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

<!-- impeccable:design-map -->
Name: Tropical Retreat
Colors: primary: brand #00843f; secondary: leaf #6cba42; tertiary: heading #1a6b3c; neutral: forest #183c1e; error: error #b42318; primary: brand-dark #006a32; tertiary: sage #4e9672 (+10 more in the sidecar)
Fonts: Oswald (display, headline, headline-section, title, ghost); Montserrat (lead, body, label, button)
Spacing: gutter clamp(20px, 4vw, 56px), wrap 1280px, header 84px, band clamp(96px, 13vh, 168px), tear clamp(40px, 6vw, 110px)
Radius: field 12px, tile 20px, panel 28px, pill 999px
North Star: "The Torn Landscape"
Rules:
- The One Bright Leaf Rule. Leaf is the only bright colour in the world.
- The Action Green Rule. Brand green means "go toward the enquiry".
- The Two Grounds Rule. A section is paper, paper-alt, forest or deep.
- The Shout and Speak Rule. Oswald is always uppercase and always large enough to read as a shape; Montserrat is never set in Oswald's roles.
- The Ghost Word Rule. A ghost word is one or two words in Oswald 700 behind a section title, around 6% ink, drifting slightly against the scroll.
- The Torn Seam Rule. Bands meet at an authored torn edge, never at a straight line.
- The Real Depth Rule. Depth comes from planes moving at different speeds and weather drifting between them.
- The Still Weather Rule. Under reduced motion every layer rests: no parallax, no paint-in, fog and rain stop, and photographs are simply shown.
- The Brush for Places, Pill for Actions Rule. Anything that shows the place is cut by a brush mask; anything a visitor presses is a pill.
Elevation:
- Floating bar: 0 24px 60px -20px rgba(10,30,15,.55)
- Floating panel: 0 30px 80px -30px rgba(10,40,20,.35)
- Overlap tile: 0 30px 60px -28px rgba(10,40,20,.6)
- Field focus: 0 0 0 4px rgba(0,132,63,.14)
Don't:
- Don't separate sections with straight hard edges or a fifth background colour.
- Don't put a featured photograph in a plain rounded rectangle or a brush mask on a control.
- Don't add a second bright accent or use leaf as a large fill.
- Don't set reading text in Oswald, or Oswald in sentence case.
- Don't lift ordinary content with shadows; depth comes from layers, fog and parallax.
- Don't build a split hero over a row of equal cards.
Map: scripts/gen_brush.py
Map: public/img/brush
Full: .impeccable/design-full.md (read a section when you need its detail)
