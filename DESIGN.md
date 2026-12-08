---
name: Nextloop Technologies
description: Black-and-white bands lit by a single orange signal, for an AI-native software firm.
colors:
  signal-orange: '#f97316'
  signal-orange-deep: '#ea580c'
  signal-orange-text: '#c2410c'
  ember: '#fb923c'
  ember-wash: '#fff7ed'
  void-black: '#000000'
  graphite: '#1d1d1d'
  paper-white: '#ffffff'
  mist: '#f0f0f0'
  ink: '#111827'
  ink-body: '#374151'
  ink-muted: '#4b5563'
  rule-gray: '#d1d5db'
  alert-red: '#ef4444'
  ai-orange: '#f26a10'
  ai-orange-deep: '#c9540a'
  ai-navy: '#0f1b2d'
  ai-navy-raised: '#18283f'
  ai-paper: '#faf8f5'
  ai-ink: '#1c2430'
  ai-muted: '#5d6675'
  ai-rule: '#e4dfd7'
typography:
  display:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '3rem'
    fontWeight: 700
    lineHeight: 1
    letterSpacing: '-0.025em'
  headline:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '2.25rem'
    fontWeight: 700
    lineHeight: 1.11
  title:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.5rem'
    fontWeight: 600
    lineHeight: 1.33
  body:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '1.125rem'
    fontWeight: 400
    lineHeight: 1.625
    letterSpacing: '0.025em'
  body-small:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 400
    lineHeight: 1.43
  label:
    fontFamily: 'ui-sans-serif, system-ui, sans-serif'
    fontSize: '0.875rem'
    fontWeight: 600
    lineHeight: 1.43
    letterSpacing: '0.1em'
  ai-heading:
    fontFamily: 'Manrope, system-ui, sans-serif'
    fontWeight: 800
    lineHeight: 1.2
  ai-body:
    fontFamily: 'Source Sans 3, system-ui, sans-serif'
    fontSize: '16.5px'
    fontWeight: 400
    lineHeight: 1.65
  hms-body:
    fontFamily: 'Noto Sans, Noto Sans Devanagari, system-ui, sans-serif'
    fontSize: '1rem'
    fontWeight: 400
rounded:
  sm: '6px'
  md: '8px'
  lg: '12px'
  xl: '16px'
  tile: '24px'
  pill: '9999px'
spacing:
  xs: '8px'
  sm: '12px'
  md: '24px'
  lg: '32px'
  section: '80px'
  section-lg: '96px'
components:
  button-primary:
    backgroundColor: '{colors.signal-orange}'
    textColor: '{colors.paper-white}'
    rounded: '{rounded.pill}'
    padding: '12px 20px'
  button-primary-hover:
    backgroundColor: '{colors.signal-orange-deep}'
  button-submit:
    backgroundColor: '{colors.signal-orange}'
    textColor: '{colors.paper-white}'
    rounded: '{rounded.lg}'
    padding: '16px'
    width: '100%'
  input-field:
    backgroundColor: '{colors.paper-white}'
    textColor: '{colors.ink-body}'
    rounded: '{rounded.lg}'
    padding: '12px 16px'
    typography: '{typography.body-small}'
  card-testimonial:
    backgroundColor: '{colors.paper-white}'
    textColor: '{colors.ink}'
    rounded: '{rounded.md}'
    padding: '24px 20px'
  tile-client-logo:
    backgroundColor: '{colors.paper-white}'
    rounded: '{rounded.tile}'
    size: '110px'
    padding: '8px'
  tile-service:
    backgroundColor: '{colors.void-black}'
    textColor: '{colors.paper-white}'
    rounded: '{rounded.xl}'
    width: '360px'
    height: '210px'
  nav-dropdown:
    backgroundColor: '{colors.void-black}'
    textColor: '{colors.paper-white}'
    rounded: '{rounded.xl}'
  ai-button:
    backgroundColor: '{colors.ai-orange}'
    textColor: '{colors.paper-white}'
    rounded: '{rounded.sm}'
    padding: '12px 24px'
  ai-button-hover:
    backgroundColor: '{colors.ai-orange-deep}'
---

# Design System: Nextloop Technologies

## Overview

**Creative North Star: "The Signal on Black"**

The site is a dark field with one bright signal. Full-width bands alternate between near-black and white. The hero is a black video with white type. Orange marks only the things that matter: a key word in each heading, the one call to action, a stat, an icon. The orange works because it is rare and set against black or white, so a single accent word reads as a direction rather than decoration.

Density is generous and marketing-paced. Each band is a single idea: a centred heading with one orange phrase, a short centred lede, then a grid, slider or row of proof. Type is the system sans, set heavy and tight for headings and slightly airy for body. Surfaces are confident and tactile: pill buttons, lifted white cards with soft large shadows, and dark photographic tiles that rise and zoom on hover. The page should feel clickable and alive without becoming loud.

The main site is the core of the system. Two page families run their own scoped versions of it and are sanctioned variants, not drift. The **AI service pages** (`.nl-ai`) use Manrope and Source Sans on deep navy and warm paper, with a slightly redder orange. The **Hospital Management Software page** (`.nl-hms`) uses Noto Sans for Hindi and English, with the core orange and accessible text tones. Both keep the invariants below: an orange signal on dark or white fields, alternating banding, and rounded, obviously pressable actions.

**Key Characteristics:**

- Alternating full-width black (#000 / #1d1d1d) and white or mist bands; never a mid-tone page.
- One orange phrase per heading, written as a `<span>` inside the H1/H2, sometimes italic in the hero.
- Pill-shaped orange primary actions; white cards lifted by soft, large shadows.
- Dark photographic service tiles with a black gradient scrim and centred white titles.
- System sans throughout the core; the variant families bring their own webfonts via `next/font`.

## Colors

One saturated orange against pure black and pure white, with Tailwind's cool grays doing all the quiet work.

### Primary

- **Signal Orange** (#f97316): The brand signal. Used for the accent words in headings, the primary call-to-action fill, active nav links, icons, input focus rings, the custom scrollbar thumb, and the process-line gradient start. On black it reads at 7.5:1. On white it is only 2.8:1, so on light backgrounds it is reserved for large heading words and fills that carry dark or large text.
- **Signal Orange Deep** (#ea580c): Hover and pressed state for orange fills, and dropdown hovers in the nav.
- **Signal Orange Text** (#c2410c): Orange for small text, links and icons on light backgrounds (5.2:1 on white). Introduced on the HMS page and the correct choice wherever small orange text sits on white.
- **Ember** (#fb923c): Lighter orange for figures and accents on dark grounds, such as the stat counters ("40+", "98%+") and orange on #1d1d1d.
- **Ember Wash** (#fff7ed): A barely-there orange tint for highlighted rows, soft badges and form-state backgrounds.

### Neutral

- **Void Black** (#000000): Hero, footer, nav dropdowns and dark bands. The layout canvas uses #010103, which is visually the same.
- **Graphite** (#1d1d1d): Raised dark surfaces such as the testimonial band, dark cards, and product-screen bars on the HMS page.
- **Paper White** (#ffffff): Light bands, cards, logo tiles and form fields.
- **Mist** (#f0f0f0): Alternate light band, to separate two consecutive light sections.
- **Ink** (#111827): Card titles and dark headings on white.
- **Ink Body** (#374151): Default paragraph text on white (10.3:1).
- **Ink Muted** (#4b5563): Secondary copy, captions, form helper text (7.6:1).
- **Rule Gray** (#d1d5db): Input borders and hairline dividers.
- **Alert Red** (#ef4444): Form validation messages only.

### AI service family (`.nl-ai` only)

- **AI Orange** (#f26a10) / **AI Orange Deep** (#c9540a): The AI pages' signal and its hover. Slightly redder than Signal Orange; keep the two families apart rather than mixing them on one page.
- **AI Navy** (#0f1b2d) / **AI Navy Raised** (#18283f): Hero and dark bands, used in place of pure black.
- **AI Paper** (#faf8f5): Warm off-white band background.
- **AI Ink** (#1c2430), **AI Muted** (#5d6675), **AI Rule** (#e4dfd7): Body text, secondary text and borders.

### Named Rules

**The One Signal Rule.** Each band carries one orange idea: an accent phrase, a primary button, or a figure. If two oranges compete in one viewport, one of them becomes ink.

**The Small Orange Rule.** Orange text under 24px on a light background uses Signal Orange Text (#c2410c), never #f97316.

## Typography

**Display Font:** System sans (`ui-sans-serif, system-ui, sans-serif`, which is SF Pro on Apple devices and Segoe UI on Windows)
**Body Font:** Same system stack
**Variant fonts:** Manrope (headings) + Source Sans 3 (body) on the AI service pages; Noto Sans + Noto Sans Devanagari on the HMS page. All are loaded with `next/font/google` and scoped to their page family.

**Character:** Neutral, native and fast. Headings get their personality from weight, tight tracking and the orange accent phrase, not from the typeface.

### Hierarchy

The core sizes live in `src/styles/pallette.tsx` as mobile/desktop Tailwind pairs.

- **Display** (700, 48px desktop / 24px mobile, line-height 1, -0.025em): The one H1 per page, usually white on the hero with one or two orange words (italic in the homepage hero).
- **Headline** (700, 36px desktop / 20px mobile, 1.11): Band headings (H2), centred, with an orange trailing phrase ("Our **Delivery Pipeline**").
- **Title** (600, 24px desktop / 18px mobile, 1.33): Card and step headings, and subsections.
- **Body** (400, 18px desktop / 16px mobile, 1.625, +0.025em): Ledes and paragraph copy in Ink Body. Centred ledes stay within about 65–75 characters (`lg:w-4/6`).
- **Body Small** (400, 14px): Card copy, footer links, form fields.
- **Label** (600, 14px, 0.1em tracking, uppercase or title case): Process-step names and small section labels.

### Named Rules

**The Accent Phrase Rule.** Every H1 and H2 splits into a plain ink or white part and one orange phrase. The orange phrase is the noun the visitor came for ("Custom Software", "Case Studies", "Clients Say").

**The One H1 Rule.** Exactly one H1 per page, carried by the hero. This is an SEO commitment as well as a visual one.

## Layout

- **Container:** Tailwind `container mx-auto`, so its maximum width tracks the breakpoints (1024px at `lg`, 1280px at `xl`, 1536px at `2xl`), with 16–24px side padding (`px-4 sm:px-6`). Process and long rows go wider (`max-w-7xl`, 1280px).
- **Bands:** Each section is a full-width band with 80px (`my-20` / `py-20`) or 96px (`py-24`) of vertical padding on desktop, and about 40px on mobile. Bands alternate dark and light. Consecutive light bands switch between white and Mist.
- **Band anatomy:** A centred heading, a centred lede, a gap of 40px, then content. The content is a 3-column grid (`sm:grid-cols-2 lg:grid-cols-3`, gaps 24–32px), a two-up slider with orange arrow controls, a row of logo tiles, or a 4-column step row.
- **Hero:** Full viewport height (`sm:min-h-screen`, `min-h-[50vh]` on mobile), with a background video or dark image and centred white type.
- **Breakpoints:** Tailwind defaults (sm 640, md 768, lg 1024, xl 1280, 2xl 1536) plus a custom `olg` at 1100px for the nav.
- **Scroll:** `scroll-snap-type: y proximity` on `html`. On the homepage, a round orange scroll button advances one band at a time.

## Elevation & Depth

The system is lifted rather than flat. White cards and tiles sit on soft, large, neutral shadows. Dark tiles create depth with photography and a black gradient scrim. Elevation also responds to state: on hover, cards rise slightly (`-translate-y-1`) and the shadow grows.

### Shadow Vocabulary

- **Card lift** (`box-shadow: 0 10px 15px -3px rgb(0 0 0 / 0.1), 0 4px 6px -4px rgb(0 0 0 / 0.1)`, Tailwind `shadow-lg`): The default for testimonial cards, logo tiles and service tiles at rest.
- **Control float** (`box-shadow: 0 4px 6px -1px rgb(0 0 0 / 0.1), 0 2px 4px -2px rgb(0 0 0 / 0.1)`, Tailwind `shadow-md`): Round white slider arrows.
- **Hover rise** (`box-shadow: 0 25px 50px -12px rgb(0 0 0 / 0.25)`, Tailwind `shadow-2xl`): A service tile on hover.
- **AI warm glow** (`box-shadow: 0 16px 36px rgba(242, 106, 16, 0.14)`): AI-family featured cards only; an orange-tinted lift.
- **Focus halo** (`box-shadow: 0 0 0 3px rgba(249, 115, 22, 0.25)`): HMS focus treatment. The core uses a 2px Signal Orange ring.

### Named Rules

**The Lift-on-Intent Rule.** Shadows grow only in response to hover or focus. A resting card never wears `shadow-2xl`.

## Shapes

Generous rounding everywhere, and squared corners nowhere. Primary actions are full pills (9999px). Forms and form buttons use 12px. Testimonial cards use 8px. Service tiles and nav dropdowns use 16px. Client-logo tiles are soft squircles at 24px. Round controls (slider arrows, scroll button, social icons) are full circles. Nav dropdowns cut one corner square (`rounded-2xl rounded-tl-none`), so the panel looks as if it hangs from its trigger. In the process row, the icons sit in rotated rounded squares with a 2px orange or yellow outline. Variant families round less: AI buttons use 6px and AI cards 10–14px; HMS buttons and cards use 8–12px.

## Components

### Buttons

Confident and tactile: obviously pressable, never ghostly.

- **Shape:** Full pill (9999px) for the primary action in the nav and hero. Form submits are 12px.
- **Primary:** Signal Orange fill with white text, 12px 20px padding, 16px, optionally followed by an arrow icon ("Contact Us →").
- **Form submit:** Full width, Signal Orange, 16px vertical padding, white bold 16px, 12px radius. Dims to 90% opacity on hover and 70% when disabled.
- **Hover / Focus:** Darken to Signal Orange Deep, as the AI and HMS families already do. The header CTA currently has no hover change; new work adds it.
- **AI variant:** AI Orange, 6px radius, 12px 24px, 600 weight at 15px. The outline variant has a transparent fill and a `currentColor` border.
- **HMS variant:** Signal Orange with **black** text (7.5:1), 8px radius, 48px minimum height.

### Cards / Containers

- **Testimonial card:** White, 8px radius, card-lift shadow, 24px 20px padding. Client name, title and company on the left, quote on the right with large orange quote marks. It sits on a dark band.
- **Client logo tile:** A 110px (150px at `2xl`) white square with a 24px radius, card-lift shadow and 8px padding. Logos sit centred.
- **Feature card (service pages):** White with a light border or shadow, a centred orange line icon, a title, then centred muted copy.

### Inputs / Fields

- **Style:** White fill, 1px Rule Gray border, 12px radius, 12px 16px padding, 14px Ink Body text, gray-400 placeholder.
- **Focus:** The outline is removed and replaced by a 2px Signal Orange ring (`focus:ring-orange-500`).
- **Error:** 12px Alert Red message under the field. Labels are 14px Ink Muted, stacked above the field.

### Navigation

- **Desktop:** Transparent bar over the black hero, with the logo on the left and 14px white links on the right. The active link is Signal Orange. The Contact Us pill sits at the far right.
- **Dropdowns:** A black panel with a 1px Signal Orange border and a 16px radius with the top-left corner square. Links are white and turn orange on hover.
- **Mobile:** A hamburger opens a 95%-opaque black full-screen overlay with centred links.

### Service Tile (signature)

A dark photographic card, 360×210px at `xl` and smaller below, with a 16px radius and card-lift shadow. A blurred black gradient scrim (`from-black/90 via-black/50 to-black/20`) sits over the photo, and the title is centred in white semibold. On hover, the tile rises 4px and gains the hover-rise shadow over 300ms, while the photo scales to 110% over 500ms. This is the main way the site shows a list of services.

### Process Row (signature)

Four steps (Discover, Design, Build, Deliver), each with an orange line icon inside two slowly spinning rotated rounded squares (8s and 12s). A 3px orange-to-yellow gradient line (`#f97316 → #facc15 → #fde047`) runs behind them and ends in an orange arrowhead. Step labels use the Label style; copy is 14–16px Ink Muted, centred.

## Do's and Don'ts

### Do:

- **Do** alternate full-width black and white (or Mist) bands, and give every band a centred heading with one orange accent phrase.
- **Do** keep orange to one idea per band, following the One Signal Rule.
- **Do** use Signal Orange Text (#c2410c) for any small orange text, link or icon on a light background.
- **Do** use pill buttons (9999px) for primary actions and darken them to #ea580c on hover.
- **Do** lift white cards with `shadow-lg` and let them rise on hover; keep the dark photographic service tiles with their black scrim.
- **Do** keep AI-service work inside the `.nl-ai` family (Manrope + Source Sans, navy, AI Orange) and HMS work inside `.nl-hms`. Keep core pages on the system sans.
- **Do** keep exactly one H1 per page and render all band content on the server.

### Don't:

- **Don't** set body-size white text on a #f97316 fill (2.8:1). The existing Contact Us pill does this. New fills either use black text (as on the HMS page), deepen to #c2410c, or are large and bold.
- **Don't** mix the core orange (#f97316) and AI Orange (#f26a10) on the same page.
- **Don't** introduce mid-gray page backgrounds or a third accent hue. The only gradient besides the scrims is the process line's orange-to-yellow.
- **Don't** square off corners on actions or cards; the system has no 0px radius.
- **Don't** leave a resting card at hover depth (`shadow-2xl`).
