---
name: "Andijon atlasi — Design System"
description: "Warm archival photo-atlas design system for Andijon viloyati's 14 districts, pairing muted plum and terracotta tones with Noto Serif and Lato typography."
---

## Overview

**Andijon atlasi** is a mobile-first regional photo archive and university independent project documenting the 14 districts (*tumanlar*) of Andijan region, Uzbekistan. The interface evokes a curated museum catalog and field atlas: warm archival paper surfaces, muted plum ink, and crisp hairline framing keep photography as the hero while supporting both public browsing and administrator curation (adding, replacing, and deleting up to 10 photos per district).

## Colors

The palette pairs a deep muted plum primary (`#5F2D3F`) with a warm coral-terracotta secondary (`#AC303E`) and an olive-moss tertiary (`#3D401C`) over warm archival paper surfaces. Color roles adapt cleanly between light and dark modes while maintaining WCAG AA contrast.

- **Primary:** Anchors primary actions, active district indicators, and archival headers.
- **Secondary:** Highlights photo upload CTAs, curated badges, and replacement actions.
- **Tertiary:** Marks district metadata, archival tags, and verified slot counters.

```yaml
colors:
  light:
    primary: "#5F2D3F"
    on-primary: "#FFFFFF"
    primary-container: "#7A4456"
    on-primary-container: "#FDB6CB"
    secondary: "#AC303E"
    on-secondary: "#FFFFFF"
    secondary-container: "#FD6C76"
    on-secondary-container: "#6D0018"
    tertiary: "#3D401C"
    on-tertiary: "#FFFFFF"
    tertiary-container: "#545731"
    on-tertiary-container: "#CACC9D"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FFDAD6"
    on-error-container: "#93000A"
    background: "#FFF8F8"
    on-background: "#201A1B"
    surface: "#FFF8F8"
    surface-dim: "#E3D7D9"
    surface-bright: "#FFF8F8"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#FDF1F2"
    surface-container: "#F7EBEC"
    surface-container-high: "#F1E5E7"
    surface-container-highest: "#EBE0E1"
    on-surface: "#201A1B"
    surface-variant: "#F2DEE1"
    on-surface-variant: "#514347"
    outline: "#837377"
    outline-variant: "#D5C2C6"
    inverse-surface: "#352F30"
    inverse-on-surface: "#FAEEEF"
    inverse-primary: "#FAB3C8"
    shadow: "#000000"
    scrim: "#000000"
  dark:
    primary: "#FAB3C8"
    on-primary: "#502132"
    primary-container: "#7A4456"
    on-primary-container: "#FDB6CB"
    secondary: "#FFB3B4"
    on-secondary: "#680017"
    secondary-container: "#8E192B"
    on-secondary-container: "#FF9DA0"
    tertiary: "#C7CA9A"
    on-tertiary: "#303310"
    tertiary-container: "#545731"
    on-tertiary-container: "#CACC9D"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
    background: "#171213"
    on-background: "#EBE0E1"
    surface: "#171213"
    surface-dim: "#171213"
    surface-bright: "#3E3839"
    surface-container-lowest: "#120D0E"
    surface-container-low: "#201A1B"
    surface-container: "#241E1F"
    surface-container-high: "#2E282A"
    surface-container-highest: "#393334"
    on-surface: "#EBE0E1"
    surface-variant: "#514347"
    on-surface-variant: "#D5C2C6"
    outline: "#9E8C90"
    outline-variant: "#514347"
    inverse-surface: "#EBE0E1"
    inverse-on-surface: "#352F30"
    inverse-primary: "#854E60"
    shadow: "#000000"
    scrim: "#000000"
```

## Typography

**Noto Serif** brings editorial archival authority to screen titles and district headings. **Lato** handles all UI navigation, descriptions, and form controls with crisp legibility on 390px mobile screens. **Source Code Pro** renders tabular photo counters (`08/10`), archive dates, and district codes.

```yaml
typography:
  display-lg:
    fontFamily: "Noto Serif"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 44px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Noto Serif"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Noto Serif"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 40px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Noto Serif"
    fontSize: 22px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0px
  title-lg:
    fontFamily: "Lato"
    fontSize: 18px
    fontWeight: 700
    lineHeight: 24px
    letterSpacing: 0px
  title-md:
    fontFamily: "Lato"
    fontSize: 16px
    fontWeight: 700
    lineHeight: 22px
    letterSpacing: 0.1px
  body-md:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0.15px
  body-sm:
    fontFamily: "Lato"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.2px
  label-lg:
    fontFamily: "Lato"
    fontSize: 14px
    fontWeight: 700
    lineHeight: 20px
    letterSpacing: 0.1px
  label-sm:
    fontFamily: "Lato"
    fontSize: 11px
    fontWeight: 700
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

Mobile screens use a **Fluid Grid** inside a 390px viewport with 16px horizontal page margins (`page-margin`) and 12px gutters (`gutter-sm` / `gutter-md`) for compact 2-column photo galleries and full-width district rows. All spacing adheres to a 4px/8px base rhythm.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 12px
  gutter-lg: 16px
  gutter-xl: 24px
  section: 32px
  page-margin: 16px
```

## Elevation & Depth

Hierarchy relies on **tonal surface layering** (`surface` → `surface-container-low` → `surface-container`) paired with crisp `1px` `outline-variant` hairline borders rather than drop shadows. Floating action bars or contextual menus use `surface-container-lowest` with a subtle `outline-variant` border so photographs remain unencumbered.

## Shapes

Cards and photo plates use a crisp `12px` (`md`) radius with inner photo thumbnails stepped down to `8px` (`DEFAULT`). Filter chips, photo-count badges (`08/10`), and primary action buttons use `full` (`9999px`) pill geometry.

```yaml
rounded:
  sm: 4px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 24px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp and tactile. Button presses and filter chip selections respond within `100ms`, while contextual admin menus and upload sheets decelerate smoothly over `220ms`. Only `transform`, `opacity`, and color properties animate.

```yaml
motion:
  state-change:
    duration: 100ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 220ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

All UI copy is written in **Uzbek (Latin script)** using clear, respectful, academic-yet-accessible phrasing:

- **Tone:** Informative, archival, and welcoming. Avoid slang or overly bureaucratic phrasing.
- **Capitalisation:** Sentence case across headings, tabs, and buttons (e.g., *Barcha tumanlar*, *Yangi rasm qo'shish*).
- **Terminology:** Always use *tuman* (district), *shahar* (city), *arxiv* (archive), *rasm* (photo), and *admin rejimi* (admin mode).
- **Action labels:** Verb-first phrases naming the outcome: *Rasm yuklash*, *Almashtirish*, *O'chirish*, *Batafsil ko'rish*.
- **Counters & capacity:** Show district capacity as `X / 10 rasm` in tabular monospace so users and admins immediately see remaining slots.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Chip** → `@components/chip.html` — `chip-action`, `chip-input`, `chip-with-icon`
- **Searchbar** → `@components/searchbar.html` — `searchbar-standard`, `searchbar-with-suggestions`
- **Typography** → `@components/typography.html` — `typography-display`, `typography-body`, `typography-label`
