# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

- **Couples and honeymooners:** looking for privacy, a private plunge pool and a view from the bed.
- **Families with children:** need the common pool, kids' play area, treehouse and room to run.
- **Friends and groups:** book several cottages together; tennis, common pool, campfire evenings.
- **Foreign tourists exploring Kerala:** need to understand where Wayanad is, how to get there and what to see nearby.

All of them arrive mostly on a phone, are comparing stays in Wayanad, and decide by how beautiful and real the place looks.

## Product Purpose

A marketing site for a five-cottage resort at Kenichira, Wayanad, Kerala (working name "Tropical Retreat", not final). It persuades visitors that the place and the region are worth the trip, lets them walk through a cottage in 3D before booking, and converts them to a WhatsApp enquiry.

## Positioning

- Five cottages only, on a quiet plot in Wayanad: two with a private walled plunge pool (Cottages 01, 03), three with a private walled garden (02, 04, 05).
- Every cottage has an open kitchen, a sit-out, a bedroom where the bed faces the glass door (pool or garden view from the bed) and an accessible bathroom.
- Layout: cottages and reception on one side of the internal road; common pool, tennis court, treehouse, kids' play area and a small parking on the other.
- Visitors can walk through a cottage in a photoreal, scroll-controlled 3D tour before they enquire.

## Operating Context

- Enquiries go to WhatsApp (number set by the client later via `NEXT_PUBLIC_WHATSAPP_NUMBER`; never hard-coded or invented). An enquiry is not a confirmed booking.
- Food: Kerala meals served at the resort on request, plus each cottage's open kitchen for self-cooking.
- Services the site may promise: sightseeing trips and taxi arrangements; plantation walks (coffee, pepper); campfire and barbecue evenings.
- Day/night modes of the walk-through; day shows misty morning, sunshine and monsoon in turn.

## Capabilities and Constraints

- Next.js 16 (App Router, cacheComponents), Tailwind 4, GSAP + ScrollTrigger, Lenis; static output intended for free hosting (Cloudflare Pages + R2).
- No paid services. Development laptop: 8 GB RAM, GTX 1650, renders run in the background.
- Undecided: final resort name, logo, phone number, prices, policies (check-in times, cancellation, children, pets). Distances to attractions are not measured yet: do not print kilometres or drive times.

## Brand Commitments

- Palette from the client's reference mock: brand #00843F, heading #1A6B3C, leaf #6CBA42, sage #4E9672, forest #183C1E, deep #1E3C30, mist #96A28A, white and #F7F9F6.
- Fonts: Oswald (headings), Montserrat (UI and body).
- Reference: a green/white nature-travel homepage (transparent header over a full-bleed landscape, brush-edged image masks, faded ghost words behind section titles, misty forest footer). The client wants the site to look better than that reference.
- Wayanad storytelling is required: mist, monsoon, crops and farming, traditions, places to explore.

## Evidence on Hand

- Cottage plans (refference assets/*.pdf), the cut-away render reference, and Blender renders of Cottage 01 (3d/renders, web/public/img/renders, web/public/journey).
- Licensed Wikimedia Commons photographs of Wayanad places and crops (web/public/img/wayanad, credits.json) used as stand-ins.
- No construction photos, no guest reviews, no awards, no prices: none may be fabricated. Cottage images are labelled artist's impressions.

## Product Principles

1. Show the real place: renders of the actual cottages and real photographs of Wayanad, never generic stock passed off as the resort.
2. Sell the region as much as the room: Wayanad's seasons and places are the reason to come.
3. Every screen leads toward one action: enquire on WhatsApp.
4. Promise only what is confirmed.

## Accessibility & Inclusion

Accessible bathroom in every cottage (a ramp only on the pool type). Site: WCAG AA contrast, keyboard use, reduced-motion support; phone-first.
