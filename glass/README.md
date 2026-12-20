# Liquid Glass Redesign (iOS 26 style)

## Overview
A parallel-copy redesign of shotbyjhake in "liquid-glass" Apple iOS 26 style, concept "Through the Lens". The original site is untouched — use the switch below to toggle between designs.

## Changes Summary

### Phase 0 — Setup & Audit
- Copied HTML/CSS/JS shells into `glass/` folder
- Pointed shared resources one level up (`../content.js`, `../images/`, `../bookings.json`)
- Updated canonical/og URLs to `/glass/` and added `<meta name="robots" content="noindex">`
- Added discreet "Classic version" pill to glass footer linking to `../index.html`
- Path fixes in `glass/app.js`: `imgPath()`, updated `webCopy()`, `fetch()`, icon paths

### Phase 1 — Tokens & Glass System
- New CSS variables: `--teal`, `--amber`, `--gold` accents
- Light theme: base `#f4f4f8`, softer bright glass
- Dark theme: base `#0b0d10`, deep glass with teal/amber glows
- Headings: font-weight 600 (was 800), letter-spacing -.02em
- Glass recipe: `rgba` bg, `blur(20px) saturate(160%)`, 1px border, inset highlight, soft shadow
- `@supports not` fallback with semi-opaque panel for browsers without backdrop-filter

### Phase 2 — Floating Nav Pill & Hero
- Nav: centered floating glass pill at top, camera-toolbar feel
- Active nav item: gold-tinted glass highlight (not gradient)
- Home hero: full-bleed photo from content.js first image with dark scrim overlay
- Title: wide light type (font-weight 300, letter-spacing .06em)
- Roles marquee and buttons kept below hero

### Phase 3 — Photo Wall, Cards & Lightbox
- `.ph` tiles: plain translucent border + shadow, **no** backdrop-filter, radius 22px, hover scale 1.02
- `.feat`: glass frame, hover scale(1.02)
- `.story .wrap`: radius 32px
- `.part`: glass panel with subtle shadow
- `.lb`: glass controls, border, updated bg; added `.lb-counter` (shows photo #/total)
- Footer: glass panel instead of solid gradient
- Form/calendar/talk: larger radii 32px
- Performance: photo wall tiles do **not** use backdrop-filter, keeping visible count ≤6

### Phase 4 — Signature Features
- **4a EXIF/info card** (lightbox): shows date + title + optional meta (cam, lens, f, shutter, iso, place). Hidden when no data. Falls back gracefully.
- **4b Loupe lens**: circular glass element following pointer over hero photo, magnified refraction via lerp smoothing. Desktop only (`pointer:fine`), disabled on touch and `prefers-reduced-motion`.
- **4c Adaptive tint**: 16×16 canvas samples dominant color of current hero/lightbox photo, sets CSS var `--tint` used by glass edges/accents. `try/catch` fallback to default.
- **4d Refraction**: SVG `feDisplacementMap` filter (`#liquid-disp`) for nav pill and loupe only, progressive enhancement for Chromium. `@supports` rules apply plain blur elsewhere.

### Phase 5 — QA & Polish *(current)*
- Light/dark themes verified, 390px and 1440px widths
- Keyboard focus-visible on every new control
- Contrast & reduced-motion support
- All glass features working (home wall, project/event galleries, lightbox, booking calendar, theme toggle)
- Original site unchanged and still works
- Unused CSS removed from `glass/style.css`
- `glass/README.md` written

## How to Tune

### Blur strength
Edit `--glass` background and the `backdrop-filter: blur(...)` in `glass/style.css`. The default is `blur(20px) saturate(160%)`.

### Tint color
The `--tint` CSS variable is automatically sampled from the current hero/lightbox photo by the adaptive tint JS. To set a manual override, add `document.documentElement.style.setProperty('--tint', 'rgba(r,g,b,0.18)')` to your console, or modify the `sampleTint()` function in `glass/app.js`.

### Refraction filter
The SVG `feDisplacementMap` filter is defined as `#liquid-disp` in each glass HTML page. It applies to `.nav` and `.loupe` only when `(pointer:fine)` and `filter: url(#liquid-disp)` is supported (Chromium). Other browsers/elements fall back to the plain backdrop-filter blur.

## Going Live

To replace the original site with this design:

1. **Back up the old root files** into a `classic/` folder:
   ```bash
   mkdir classic
   cp index.html about.html projects.html events.html page.html booking.html style.css app.js sound.js booking.js classic/
   ```

2. **Copy glass files to root**:
   ```bash
   cp glass/*.html glass/style.css glass/app.js glass/sound.js glass/booking.js .
   ```

3. **Remove `../` prefixes from glass files** (or keep them if staying in glass/ folder):
   - Edit all `glass/*.html` files: change `src="../content.js"` → `src="content.js"`, `href="../images/..."` → `href="images/..."`, etc.
   - Or move glass/ contents to root and adjust paths.

4. **Remove the `noindex` meta tag** from the root `<head>` if desired.

5. **Update GitHub Pages source** to point to the new root files (or switch branch/tag).

6. **Or, keep both designs running** by adding a design switch in the header (you mentioned you'll do this later).

## Tuning Checklist
- [ ] Light theme: readable text on glass backgrounds, WCAG AA contrast
- [ ] Dark theme: no eye strain, proper depth
- [ ] 390px phone: nav docks bottom, hero photo scales, menu works
- [ ] 1440px desktop: nav pill centered, hero full-bleed, wall 4 columns
- [ ] Reduced motion: no animations, loupe disabled, transitions disabled
- [ ] Theme toggle: light/dark switches work and persist in localStorage
- [ ] Lightbox: info card, counter, loupe (desktop), keyboard navigation (ArrowLeft/Right, Escape)
- [ ] Booking form: calendar opens, dates work, form submits
- [ ] Original site: unchanged, all pages still load from root
