---
name: Benjamin Minko Portfolio
description: 1900 Du Bois Data Portraits visual system uniting actuarial rigor, interactive web tools, readings, and faith.
world: "dubois-data-portraits"
colors:
  crimson: "#a82022"
  crimson-hover: "#87191b"
  crimson-tint: "#f4dfdc"
  emerald: "#1f543d"
  emerald-hover: "#173f2e"
  emerald-tint: "#dbe9e0"
  gold: "#c5932c"
  gold-ink: "#6d4c08"
  gold-tint: "#f7ebd0"
  cotton-board: "#efe6d5"
  plate-surface: "#f7f1e4"
  cotton-soft: "#e5d9c3"
  carbon-ink: "#161513"
  body-ink: "#2d2b27"
  smoke-umber: "#5d5549"
  hairline-soft: "#c7b99f"
  dark-board: "#141311"
  dark-surface: "#1d1b18"
  dark-band-surface: "#211f1b"
  dark-ink: "#f1e8d8"
  dark-copy: "#d5cbb8"
  dark-crimson: "#d94440"
  dark-gold: "#e0ae46"
  dark-emerald: "#3a8d67"
typography:
  display:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "5.9rem"
    fontWeight: 700
    lineHeight: 0.9
    letterSpacing: "-0.015em"
  headline:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "3.6rem"
    fontWeight: 700
    lineHeight: 0.96
    letterSpacing: "0.01em"
  title:
    fontFamily: "Barlow Condensed, Arial Narrow, sans-serif"
    fontSize: "2.05rem"
    fontWeight: 700
    lineHeight: 1.04
    letterSpacing: "0.01em"
  body:
    fontFamily: "Public Sans, system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 400
    lineHeight: 1.62
    letterSpacing: "0em"
  label:
    fontFamily: "JetBrains Mono, ui-monospace, monospace"
    fontSize: "0.78rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "0.06em"
rounded:
  plate: "2px"
  control: "2px"
  app-card: "3px"
spacing:
  xs: "8px"
  sm: "12px"
  md: "20px"
  lg: "32px"
  xl: "56px"
components:
  button-primary:
    backgroundColor: "{colors.crimson}"
    textColor: "{colors.plate-surface}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  button-primary-hover:
    backgroundColor: "{colors.crimson-hover}"
    textColor: "{colors.plate-surface}"
  button-secondary:
    backgroundColor: "{colors.plate-surface}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.control}"
    padding: "10px 20px"
  plate-card:
    backgroundColor: "{colors.plate-surface}"
    textColor: "{colors.carbon-ink}"
    rounded: "{rounded.plate}"
    padding: "24px"
  paused-notice:
    backgroundColor: "{colors.gold-tint}"
    textColor: "{colors.gold-ink}"
    rounded: "{rounded.plate}"
    padding: "10px 14px"
---

# Design System: Benjamin Minko Portfolio

## Overview

**Creative North Star: "The 1900 Statistical Data Plate"**

Inspired by W.E.B. Du Bois's 1900 Paris Exposition data portraits, this design system treats every portfolio surface—homepage, thematic rubrics, interactive Forex workspace (PipStudio), paused holding pages, and the Admin Studio—as a crisp hand-inked statistical plate on aged cotton board. Instead of soft SaaS cards, gradients, or glassmorphism, visual authority comes from flat mineral pigments, sharp ink framing, monumental condensed display typography, and honest structural geometry.

The system adapts cleanly across surface modes: expressive full-viewport plate compositions and stepped discipline bars lead on the portfolio homepage and rubrics, while PipStudio and L'Atelier Admin dial down spectacle in favor of scanability, tabular numerals, and calm operating precision using the exact same tokens. Both light mode (default aged cotton board) and dark mode (nocturnal carbon ink plate) are synchronized via `bm_theme`.

**Key Characteristics:**
- Aged cotton rag board paired with hand-inked carbon black rules and four flat pigments (Crimson, Mineral Gold, Emerald, Ink Black).
- Zero gradients, zero glass blur, zero violet/lavender, and zero captions beneath photographs or charts.
- Self-hosted WOFF2 typography combining uppercase `Barlow Condensed` display plates, `Public Sans` body copy, and `JetBrains Mono` for data and measurements.
- Explicit state grammar: solid `2px` ink borders for active tools, dashed Mineral Gold borders for paused "En chantier" works.

## Colors

Flat hand-inked mineral pigments laid down cleanly over warm aged cotton board (or carbon plate in dark mode), with zero gradients or glowing halos.

### Primary
- **Du Bois Crimson** (`crimson`): Primary interactive actions (`Découvrir mes projets`, `Essayer l'application`, `Commencer le parcours`, `Déverrouiller l'Atelier`), active navigation underline, hero display rule, and the flagship highlight band.

### Secondary
- **Botanical Emerald** (`emerald`): Actuarial science and data discipline identity, active stepped discipline bar, positive/bullish indicators in PipStudio, and dark-mode structural contrast band for About.

### Tertiary
- **Mineral Gold** (`gold`): Threshold states, active button hover border framing, the `::selection` highlight, and dashed "En chantier" paused-project plates and notices.

### Neutral
- **Aged Cotton Board** (`cotton-board`): Default page ground across all light-mode views.
- **Plate Surface** (`plate-surface`): Elevated flat cotton card and modal surface.
- **Carbon Ink** (`carbon-ink`): Primary text, `2px` architectural plate rules, solid dark About/Contact bands, and active filter tabs.
- **Body Ink** (`body-ink`) & **Smoke Umber** (`smoke-umber`): Long-form prose and secondary metadata tinted warm to harmonize with cotton board rather than cool gray.

### Named Rules
**The Flat Pigment Rule.** Every accent color is laid down flat—never as a CSS gradient, neon glow, or backdrop-blurred glass tint.
**The Dashed Threshold Rule.** Solid `2px` Carbon Ink borders denote active, accessible works; dashed `2px` Mineral Gold borders denote paused ("En chantier") works across cards and holding pages.

## Typography

**Display Font:** `Barlow Condensed` (self-hosted WOFF2, weights 600–700, fallback `Arial Narrow, sans-serif`)
**Body Font:** `Public Sans` (self-hosted variable WOFF2, weights 400–700 normal & italic, fallback `system-ui, sans-serif`)
**Label/Mono Font:** `JetBrains Mono` (self-hosted variable WOFF2, weights 400–600, fallback `ui-monospace, monospace`)

**Character:** Authoritative uppercase engraved-plate display lettering paired with calm geometric-humanist French prose and strict `tabular-nums` for counts, coordinates, and Forex prices.

### Hierarchy
- **Display** (700, `clamp(3.4rem, 6.2vw, 5.9rem)`, line-height `0.9`, uppercase): Hero title (`BENJAMIN MINKO.`, `LE FOREX, PAS À PAS.`).
- **Headline** (700, `clamp(2.25rem, 4.4vw, 3.6rem)`, line-height `0.96`, uppercase): Section and rubric titles (`PROJETS ET RÉALISATIONS`, `SCIENCES ACTUARIELLES`).
- **Title** (700, `clamp(1.6rem, 2.4vw, 2.05rem)`, line-height `1.04`, uppercase): Project plate headings and notebook rows.
- **Body** (400–500, `1rem`, line-height `1.62`, max-width `62–66ch`): Descriptions, about prose, lesson explanations, and reading quotes.
- **Label** (600, `0.78rem`, tracking `0.06em`, uppercase): Category chips, tabular counts, keyboard hints, and technical metadata.

### Named Rules
**The No-Kicker Rule.** Never place an eyebrow or kicker label above a heading; headings stand on their own typographic weight.
**The Floor Legibility Rule.** Functional UI labels and metadata never drop below `0.78rem` (`12.5px`).

## Layout

Equal left and right content edges locked to a centered `1320px` max-width wrapper (`clamp(16px, 3.6vw, 56px)` fluid gutters). On desktop (`>= 1025px`), the homepage hero fills the first viewport (`calc(100svh - 72px)`) as a two-column architectural plate split (`1.12fr / 0.88fr`) divided by a vertical `2px` ink rule; projects arrange in a 2-column equal-height grid (with odd trailing items spanning full width), rubrics sit in a 5-column horizontal hairline-ruled Du Bois strip with zero orphan gaps, and About/Contact span full-width Carbon Ink bands capped by a 6-segment horizontal Du Bois pigment frieze. Below `1024px`, splits collapse cleanly to 2-column or single-column plates with zero horizontal overflow down to `320px`, and every interactive control maintains a `44px` minimum tap height.

## Elevation & Depth

Surfaces are flat by default; depth and hierarchy are communicated through full-width tonal band shifts (Aged Cotton Board vs. Carbon Ink) and crisp `1.5px`–`2px` solid ink rules rather than drop shadows. Hovering linked plates produces a restrained `2px` upward step (`translateY(-2px)`), while photographs zoom subtly (`scale(1.025)`) inside their clipped frames.

### Named Rules
**The Zero-Shadow Plate Rule.** Static cards, inputs, and headers never carry ambient drop shadows or zero-offset colored halos; borders and pigment contrast carry all structure.

## Shapes

Architectural sharpness defines the silhouette: `2px` corners on portfolio plates, buttons, filters, and inputs (`3px–4px` inside PipStudio/Admin app controls), full uniform borders (never one-sided thick accent bars on rounded boxes), and drawn geometric SVG emblems (concentric spiral, stepped bars, 4×4 waffle grid, vertical columns, segmented ring) replacing unicode icons or emojis.

## Components

### Buttons
- **Shape:** Sharp architectural rectangle (`2px` radius), `44px` minimum height, uppercase `0.82rem` bold label (`0.06em` tracking).
- **Primary:** Solid Crimson fill with warm cream text and `2px` Crimson border; padding `10px 20px`.
- **Hover / Focus:** Steps up `1px`, shifts to deeper Crimson with a Mineral Gold `2px` border frame; `:active` presses `1px` down; keyboard focus shows a crisp `2px` Crimson outline with `3px` offset.
- **Secondary:** Plate Surface fill with Carbon Ink text and `2px` Carbon Ink border; inverts to solid Carbon Ink with cream text on hover.

### Chips & Filters
- **Style:** Sharp rectangular `2px` buttons (`1.5px` ink border, `44px` min-height, uppercase `0.78rem` bold).
- **State:** Active filters and current rubric links invert to solid Carbon Ink fill with Aged Cotton text; paused status pills use Gold Tint fill with dashed Mineral Gold borders.

### Project Plates (Cards)
- **Corner Style:** `2px` radius.
- **Background:** Plate Surface (`#f7f1e4` light / `#1d1b18` dark).
- **Shadow Strategy:** Flat at rest, `translateY(-2px)` lift on hover.
- **Border:** `2px solid` Carbon Ink for active works; `2px dashed` Mineral Gold for paused ("En chantier") works.
- **Internal Padding:** Full-bleed edge-to-edge top visual stage (zero caption beneath) above `24–28px` copy body.

### Navigation
- Sticky `72px` header on Aged Cotton ground with `2px` bottom rule, left 3-bar Du Bois SVG brand mark + condensed uppercase wordmark, centered uppercase links with left-origin Crimson underline reveal, and right `Ctrl+K` search + theme toggle controls (collapsing into a 2-column bordered grid menu under `760px`).

### Signature Components
- **Stepped Discipline Bars:** Proportional horizontal pigment bars (`100%` Emerald Actuariat & Data, `86%` Gold Web & IA En chantier, `72%` Carbon Ink Lectures & Foi) anchored at the hero foot, sliding `4px` right on hover.
- **Du Bois Pigment Frieze:** Full-bleed `14px` horizontal band of six flat vertical pigment blocks capping the unified Contact & Footer closing section and the top of paused holding pages.

## Do's and Don'ts

### Do:
- **Do** keep all four pigments flat and deliberate: Crimson for primary actions, Emerald for actuarial/positive signals, Mineral Gold for thresholds/paused states, Carbon Ink for structural frames and dark bands.
- **Do** render every photograph and Canvas chart border-to-border inside its plate with zero captions or explanatory bars underneath.
- **Do** use self-hosted `Barlow Condensed`, `Public Sans`, and `JetBrains Mono` with `tabular-nums` on counts, dates, and financial figures.
- **Do** keep paused applications (`Verbum`, `Lectio`, `Rythme`) visibly documented with dashed Mineral Gold plates and non-clickable status notices.

### Don't:
- **Don't** introduce gradients, `backdrop-filter` glass blur, soft ambient card shadows, or hard offset drop shadows (`4px 4px 0`).
- **Don't** use violet or lavender anywhere in UI chrome, accents, or chart series.
- **Don't** add eyebrow kickers above headings, decorative `01 / 02 / 03` section numbers, emoji icons, or scroll-hiding opacity reveals.
- **Don't** place one-sided thick accent borders on rounded boxes; use full uniform borders or flat geometric emblems.
