---
name: SMC Operations Assistant
description: Game-day answers from the four SMC manuals, read like a credential.
colors:
  lanyard-navy: "#0B1F3A"
  lanyard-navy-raised: "#13294A"
  lanyard-navy-hover: "#1C355C"
  lanyard-navy-edge: "#2A4570"
  shield-gold: "#E0B75E"
  shield-gold-bright: "#F0CD82"
  gold-ink: "#7A5A10"
  gold-wash: "#FBF4E2"
  shell-text: "#FFFFFF"
  shell-soft: "#C3CEDF"
  shell-mute: "#93A3BC"
  cool-ground: "#EDF0F4"
  laminate: "#FFFFFF"
  tint: "#F5F7FA"
  rule: "#D6DCE5"
  rule-soft: "#E7EBF0"
  rule-strong: "#B9C3D1"
  ink: "#0F1B2D"
  ink-2: "#36465F"
  ink-3: "#56667F"
  zone-ops: "#B8860B"
  zone-wx: "#2569B8"
  zone-crd: "#BF4420"
  zone-fan: "#1E9A88"
  zone-on-dark: "#0B1F3A"
  zone-on-light: "#FFFFFF"
  conf-high: "#1F7A4D"
  conf-medium: "#7A5A10"
  conf-low: "#9A4A07"
  conf-escalate: "#B42318"
  conf-low-wash: "#FDF0E1"
  conf-escalate-wash: "#FDECEA"
  chart-high: "#1F7A4D"
  chart-medium: "#E5AE00"
  chart-low: "#D9730D"
  chart-escalate: "#B42318"
  focus-ring: "#2569B8"
  rail-active-fill: "rgba(224, 183, 94, 0.16)"
typography:
  display:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "30px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.01em"
  headline:
    fontFamily: "Barlow, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "21px"
    fontWeight: 600
    lineHeight: 1.25
  title:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "0.03em"
  zone-code:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "19px"
    fontWeight: 700
    lineHeight: 1
    letterSpacing: "0.02em"
  body-action:
    fontFamily: "Barlow, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "16.5px"
    fontWeight: 500
    lineHeight: 1.45
  body:
    fontFamily: "Barlow, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "15.5px"
    fontWeight: 400
    lineHeight: 1.625
    fontFeature: "tnum"
  label:
    fontFamily: "Barlow Condensed, Barlow, ui-sans-serif, system-ui, sans-serif"
    fontSize: "14px"
    fontWeight: 600
    lineHeight: 1.2
    letterSpacing: "0.06em"
  meta:
    fontFamily: "Barlow, ui-sans-serif, system-ui, -apple-system, Segoe UI, sans-serif"
    fontSize: "13.5px"
    fontWeight: 500
    lineHeight: 1.3
rounded:
  swatch: "3px"
  zone-box: "5px"
  md: "6px"
  lg: "8px"
  xl: "12px"
  full: "9999px"
spacing:
  access-gap: "4px"
  xs: "8px"
  sm: "10px"
  md: "16px"
  lg: "24px"
  gutter-wide: "40px"
  container: "1120px"
  touch-min: "44px"
  field-height: "50px"
components:
  button-primary:
    backgroundColor: "{colors.lanyard-navy}"
    textColor: "{colors.shell-text}"
    typography: "{typography.body-action}"
    rounded: "{rounded.lg}"
    padding: "0 24px"
    height: "50px"
  button-primary-hover:
    backgroundColor: "{colors.lanyard-navy-hover}"
  button-secondary:
    backgroundColor: "{colors.laminate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.lg}"
    padding: "0 16px"
    height: "50px"
  query-field:
    backgroundColor: "{colors.laminate}"
    textColor: "{colors.ink}"
    typography: "{typography.body}"
    rounded: "{rounded.lg}"
    padding: "12px 14px 12px 44px"
    height: "50px"
  chip-situation:
    backgroundColor: "{colors.laminate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.full}"
    padding: "0 14px 0 12px"
    height: "38px"
  chip-situation-active:
    backgroundColor: "{colors.lanyard-navy}"
    textColor: "{colors.shell-text}"
  card:
    backgroundColor: "{colors.laminate}"
    textColor: "{colors.ink}"
    rounded: "{rounded.xl}"
    padding: "16px 24px"
  zone-box:
    typography: "{typography.zone-code}"
    rounded: "{rounded.zone-box}"
    width: "52px"
    height: "34px"
  zone-box-ops:
    backgroundColor: "{colors.zone-ops}"
    textColor: "{colors.zone-on-dark}"
  zone-box-wx:
    backgroundColor: "{colors.zone-wx}"
    textColor: "{colors.zone-on-light}"
  zone-box-crd:
    backgroundColor: "{colors.zone-crd}"
    textColor: "{colors.zone-on-light}"
  zone-box-fan:
    backgroundColor: "{colors.zone-fan}"
    textColor: "{colors.zone-on-dark}"
  zone-box-off:
    backgroundColor: "{colors.laminate}"
    textColor: "{colors.ink-3}"
  confidence-stamp-high:
    backgroundColor: "{colors.conf-high}"
    textColor: "{colors.shell-text}"
    typography: "{typography.label}"
    rounded: "{rounded.md}"
    padding: "4px 10px"
  confidence-stamp-medium:
    backgroundColor: "{colors.conf-medium}"
    textColor: "{colors.shell-text}"
  confidence-stamp-low:
    backgroundColor: "{colors.conf-low}"
    textColor: "{colors.shell-text}"
  confidence-stamp-escalate:
    backgroundColor: "{colors.conf-escalate}"
    textColor: "{colors.shell-text}"
  nav-rail:
    backgroundColor: "{colors.lanyard-navy}"
    textColor: "{colors.shell-soft}"
    width: "264px"
  nav-rail-item-active:
    backgroundColor: "{colors.rail-active-fill}"
    textColor: "{colors.shield-gold-bright}"
    rounded: "{rounded.lg}"
    height: "44px"
  text-action:
    textColor: "{colors.lanyard-navy-hover}"
    height: "40px"
  text-action-hover:
    backgroundColor: "{colors.tint}"
  nav-tabbar:
    backgroundColor: "{colors.laminate}"
    textColor: "{colors.ink-3}"
    height: "64px"
---

# Design System: SMC Operations Assistant

## Overview

**Creative North Star: "The Credential Zones"**

The four SMC manuals are four access zones, and every answer is read the way event staff read a credential: which zones does it open, and how sure is it. A navy lanyard shell (rail, top bar, shield) holds laminate-white working panels on a cool gray ground. Inside the panels everything is flat: 1px rules, solid fills, printed codes. Color is spent almost entirely on meaning: four zone colors that mark which manual backs a line, and four confidence stamps that say how much to trust it.

The system is dense but built for arm's length on a phone in the sun. Barlow Condensed caps carry codes, numerals and headings; Barlow carries reading text. Touch targets sit at 44px and up, numerals are tabular, and every state that color signals is also printed as a word, a code or a bar count.

Confirmed rejections from the direction: the dark-navy SaaS dashboard with glowing cards, and the chat transcript. No gradients, no glow.

**Key Characteristics:**
- Navy lanyard shell around laminate-white panels on a cool gray ground.
- Four zone colors, always printed beside their code (OPS, WX, CRD, FAN).
- Solid confidence stamps with a bar-count glyph and a word.
- Barlow Condensed caps for codes, numerals and headings; Barlow for reading.
- Flat fields, 1px rules, soft navy-tinted shadows only on cards and floating layers.

## Colors

A navy-and-gold brand shell, cool neutral working surfaces, and two small, strictly semantic palettes: zones and confidence.

### Primary
- **Lanyard Navy** (lanyard-navy): the shell. Desktop rail, phone top bar, primary buttons, the active situation chip, Q numbers and display headings. The raised step (lanyard-navy-raised) lives inside the shell. The hover step (lanyard-navy-hover) is the primary-button hover and the one text-action color on light surfaces: inline actions and the retrieving spinner. lanyard-navy-edge is the count badge on the rail.

### Secondary
- **Shield Gold** (shield-gold): the brand's second voice, used as marks on navy: the "SMC" lettering in the rail and top bar, the active rail icon, the gold bar over the active phone tab, the streaming status dot, the focus ring on navy. Shield Gold Bright (shield-gold-bright) is the active rail label.
- **The SMC shield** is a fixed brand asset with its own gold (#C9A23E) and Georgia lettering. Neither is a system color or a system face; reuse the shield whole, never its parts.
- **Gold Ink** (gold-ink) on **Gold Wash** (gold-wash): the only way gold appears as text on light surfaces (the manual tier tag). Gold Wash is also the citation-jump flash.

### Tertiary: Zones
- **OPS Goldenrod** (zone-ops), **WX Signal Blue** (zone-wx), **CRD Brick** (zone-crd), **FAN Teal** (zone-fan). Validated colorblind-safe as a set. They fill zone boxes, swatches, chart bars, and the 8px band on top of an open manual. Text on a zone fill uses the zone's `on` color: Lanyard Navy on OPS and FAN, white on WX and CRD.

### Tertiary: Confidence
- **Stamps** (conf-high, conf-medium, conf-low, conf-escalate): solid fills under white text, each with its bar-count glyph (3, 2, 1 bars; alert icon for Escalate). conf-low and conf-escalate also serve as text colors on their washes (conf-low-wash for Open Questions, conf-escalate-wash for request errors).
- **Chart marks** (chart-high, chart-medium, chart-low, chart-escalate): brighter Medium and Low used only for the session confidence bar and its legend glyphs, where they are marks, not text grounds.

### Neutral
- **Cool Ground** (cool-ground): the page behind every panel.
- **Laminate** (laminate): cards, the query bar, the phone tab bar, fields and secondary buttons.
- **Tint** (tint): quiet fills: citation rows, procedural quotes, hover on list rows, empty chart track.
- **Rules** (rule, rule-soft, rule-strong): rule for card borders, rule-soft for internal dividers, rule-strong for field, chip and empty-zone outlines.
- **Ink** (ink, ink-2, ink-3): primary text, secondary text, metadata. ink-3 holds 5.1:1 even on Cool Ground.
- **Shell text** (shell-text, shell-soft, shell-mute): white, soft and muted text on navy.

### Named Rules
**The Marks-Not-Text Rule.** Zone colors are marks only: fills, swatches, bars, bands. They are never a text color. A zone is named in ink beside its swatch, or in the zone's `on` color printed on its own fill.

**The Never-Color-Alone Rule.** Every zone appears with its printed code; every confidence level appears with its bar count or alert glyph and its word.

**The Gold-on-Navy Rule.** Shield Gold is a mark on the navy shell. On light surfaces, gold text is Gold Ink on Gold Wash and nothing brighter.

## Typography

**Display Font:** Barlow Condensed (with Barlow, ui-sans-serif, system-ui)
**Body Font:** Barlow (with ui-sans-serif, system-ui, -apple-system, Segoe UI)

**Character:** Condensed caps read like the printing on a credential or a stadium sign; plain Barlow reads easily in sentences. Tabular numerals are on globally.

### Hierarchy
- **Display** (Barlow Condensed 700, 30px at every width, line-height 1, uppercase): view titles (Workspace empty state, Sources, Session) and, at the same scale with line-height 0.85, the Q01/Q02 number on each answer.
- **Headline** (Barlow 600, 21px at every width, line-height 1.25): the open manual's title in Sources. Section titles inside a manual use Barlow 600 at 17px.
- **Title** (Barlow Condensed 700, 19px, uppercase, 0.03em): panel titles such as "This session", "Manuals cited". The same 19px condensed bold sets the numerals of "Do this" actions, Q numbers in the phone session log, the phone "SMC" wordmark (in Shield Gold) and the Sources zone-tile codes. Zone-list headers drop to 17px. The desktop rail wordmark is the one larger step at 21px.
- **Zone Code** (Barlow Condensed 700, 19px in the full access row, 13px in the compact row, 0.02em): zone boxes and the zone selector tiles.
- **Body Action** (Barlow 500, 16.5px, line-height 1.45): numbered "Do this" actions, the first thing read on an answer. Query text in the card header is Barlow 600 at 16 to 17px.
- **Body** (Barlow 400, 15 to 15.5px, line-height 1.625, max 68ch): reading prose, manual sections, takeaways.
- **Label** (Barlow Condensed 600, 14px, uppercase, 0.06em): section labels inside an answer ("Do this", "Sources"), confidence stamps (15px, 0.04em), the rail's zone-list heading (0.08em).
- **Meta** (Barlow 500, 13 to 13.5px): timestamps, latency, counts, chip prefix, tier tags, badges, keyboard hints, tab labels and table headers. Nothing in the interface is set below 13px.

### Named Rules
**The Condensed-for-Codes Rule.** Barlow Condensed is for codes, numerals, stamps and short headings. Sentences, questions and actions are always in Barlow.

## Layout

Phone first. A navy top bar (shield, wordmark, status) sits above a laminate query bar holding the field and full-width Ask and Reset, with the common-situation chips in a horizontally scrolling row. Answer cards stack below on the cool ground. A fixed laminate tab bar (64px, three tabs, safe-area padding) carries Workspace, Sources and Session.

From lg (1024px) the top bar and tab bar give way to a sticky full-height 264px navy left rail with the same three destinations plus the zone legend and status footer; the query bar becomes sticky at the top of the main column. From xl (1280px) a 300px session panel sits to the right of the answer column.

Content is capped at a 1120px container with gutters of 16px, 24px from sm, and 40px from lg. Vertical rhythm runs on 16px between cards and 24px between page regions; inside cards, padding is 16px on phones and 24px from sm. The access row uses a tight 4px gap so the four boxes read as one strip.

## Elevation & Depth

Mostly flat. Depth comes from the tonal step between cool ground and laminate plus 1px rules; one soft, navy-tinted shadow lifts cards off the ground, and a stronger one is reserved for floating layers. Nothing glows.

### Shadow Vocabulary
- **Card** (`box-shadow: 0 1px 2px rgba(11,31,58,0.06), 0 6px 18px -10px rgba(11,31,58,0.22)`): answer cards, session panels, the sources library.
- **Lift** (`box-shadow: 0 2px 4px rgba(11,31,58,0.08), 0 14px 32px -14px rgba(11,31,58,0.32)`): floating layers only, such as the chart tooltip.
- **Bar** (`box-shadow: 0 -1px 0 rgba(11,31,58,0.06), 0 -8px 20px -14px rgba(11,31,58,0.3)`): the fixed phone tab bar, casting upward.

### Named Rules
**The Flat-Field Rule.** Inside a card, separation is a 1px rule or a Tint fill, never a nested shadow.

## Shapes

Small, consistent radii that feel like a laminated badge: 3px on zone swatches, 5px on zone boxes, 6px on stamps and tags, 8px on fields, buttons and inner rows, 12px on cards and panels. Situation chips are the only full pills. An open manual carries an 8px zone-colored band across its top edge, the one place a zone color runs edge to edge.

Icons are one authored set on a 20px grid, 1.75px stroke, round caps and joins, inheriting currentColor.

## Components

### Buttons
- **Shape:** gently rounded (8px), 50px tall in the query bar, never below 44px elsewhere.
- **Primary (Ask):** Lanyard Navy with white Barlow 600 at 16px, 24px side padding; hover steps to lanyard-navy-hover. Disabled flips to a laminate button with a faint navy outline and 55% navy text. Shows a spinner while streaming and a keyboard hint on desktop.
- **Secondary (Reset):** laminate with a 2px rule-strong border and ink text; hover darkens the border to Lanyard Navy.
- **Focus:** one focus language everywhere: 2px focus-ring outline, 2px offset; on the navy shell the ring turns Shield Gold.
- **Motion:** color transitions at 200ms on the house ease-out.

- **Text actions:** 40px-tall inline actions ("Open" on a citation, "Open session view", "Ask about this section") in Barlow 600 at 13 to 14px, printed in lanyard-navy-hover, with a Tint hover fill and a leading or trailing arrow icon. The retrieving spinner shares the same navy.

### Chips
- **Style:** common-situation chips are 38px laminate pills with a rule-strong border, ink Barlow 600 at 14px, led by their zone swatch.
- **State:** hover darkens the border to navy; the active chip is solid Lanyard Navy with white text. Disabled while an answer streams.

### Cards / Containers
- **Corner Style:** 12px.
- **Background:** Laminate on Cool Ground.
- **Shadow Strategy:** Card shadow (see Elevation & Depth).
- **Border:** 1px rule; internal dividers in rule-soft. An answer flagged unsafe takes a 40% Escalate border.
- **Internal Padding:** 16px on phones, 24px from sm.

### Inputs / Fields
- **Style:** the query field is a 50px laminate textarea with a 2px rule-strong border, 8px radius, a search icon inset left, Barlow 16px ink text with ink-3 placeholder and a navy caret.
- **Focus:** the border turns Lanyard Navy; no extra ring on the field itself.
- **Disabled:** Tint fill with ink-2 text.

### Navigation
- **Desktop rail:** Lanyard Navy, 44px rows in Barlow 600 at 15.5px, shell-soft at rest, white with a lanyard-navy-raised fill on hover. The active row takes the rail-active-fill (Shield Gold at 16%), Shield Gold Bright label and a Shield Gold icon. A query count rides as a navy-edge badge on Session. Below the nav, the zone legend (swatch, code, name) jumps to each manual.
- **Phone tab bar:** fixed laminate bar, three 64px tabs with 22px icons over 13.5px labels; ink-3 at rest, Lanyard Navy when active with a 3px Shield Gold bar across the top of the tab.

### Access Row (signature)
Four 52 by 34px zone boxes in OPS, WX, CRD, FAN order, 4px apart, on every answer. A cited zone is filled with its zone color and prints its code in the zone's `on` color; an uncited zone is a laminate box with a rule-strong outline and ink-3 code. While retrieving, the empty boxes scan zone by zone (1.6s loop, 160ms stagger, a 20% zone tint). As the answer streams, each newly cited zone fills upward with a 420ms clip reveal; the fill never replays on remount. A compact 36 by 24px variant appears in the session log. The row is one labeled image to assistive tech ("Sources used: ...").

### Confidence Stamp (signature)
A solid 6px-radius stamp in its confidence color, white Barlow Condensed 600 caps at 15px, led by a three-bar glyph (3, 2, 1 filled bars at 35% for the empty ones) or the alert icon for Escalate. An unparsed rating falls back to a Tint tag in ink-2.

### Answer Card
Header: display-scale Q number, the query in Barlow 600, time and latency in meta, then the access row and stamp. Body order puts numbered actions first ("Do this", navy 19px condensed numerals on a 28px column, rule-soft dividers), then source citations as Tint rows (zone code label, document and section, an "Open" affordance), Open Questions on conf-low-wash, procedural language on Tint, and takeaways with a High-green check. A streaming caret is a blinking 7px navy block.

### Session Charts
Built from session data only. "Manuals cited" is a horizontal bar per zone in its zone color on a Tint track. "Confidence" is one 16px segmented bar in the chart-* marks with a legend that repeats each glyph and word. Section coverage prints each section as a small tag with a zone-filled or outlined 8px square.

## Do's and Don'ts

### Do:
- **Do** print every zone with its code, and put zone color only on marks (boxes, swatches, bars, the manual band).
- **Do** set text on a zone fill in that zone's `on` color: Lanyard Navy on OPS and FAN, white on WX and CRD.
- **Do** print inline text actions and the retrieving spinner in lanyard-navy-hover, never in a zone color.
- **Do** show confidence as a solid stamp with white text plus its bar-count or alert glyph and its word.
- **Do** keep the navy shell around laminate panels on Cool Ground, with 1px rules and the Card shadow as the only depth inside the workspace.
- **Do** keep touch targets at 44px or more (50px in the query bar) and use the single focus ring: 2px focus-ring blue, 2px offset, gold on navy.
- **Do** animate with the house ease-out (cubic-bezier(0.16, 1, 0.3, 1)) from a visible default, and switch every animation off under reduced motion.

### Don't:
- **Don't** use a zone color as a text color.
- **Don't** signal zone or confidence by color alone.
- **Don't** use gradients or glow, or turn the workspace back into a dark-navy dashboard of glowing cards or a chat transcript.
- **Don't** set Shield Gold as text on a light surface; use Gold Ink on Gold Wash.
- **Don't** use the chart-* Medium and Low colors as stamp or text grounds; they fail white text.
- **Don't** put synthetic operational metrics in charts; session data only.
