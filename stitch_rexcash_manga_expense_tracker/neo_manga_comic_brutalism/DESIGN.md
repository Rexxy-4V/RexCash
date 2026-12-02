---
name: Neo-Manga Comic Brutalism
colors:
  surface: '#fcf9ef'
  surface-dim: '#dddad0'
  surface-bright: '#fcf9ef'
  surface-container-lowest: '#ffffff'
  surface-container-low: '#f7f4ea'
  surface-container: '#f1eee4'
  surface-container-high: '#ebe8de'
  surface-container-highest: '#e5e2d9'
  on-surface: '#1c1c16'
  on-surface-variant: '#5b403f'
  inverse-surface: '#31312a'
  inverse-on-surface: '#f4f1e7'
  outline: '#8f6f6e'
  outline-variant: '#e4bebc'
  surface-tint: '#bb152c'
  primary: '#b7102a'
  on-primary: '#ffffff'
  primary-container: '#db313f'
  on-primary-container: '#fffbff'
  inverse-primary: '#ffb3b1'
  secondary: '#5f5e5e'
  on-secondary: '#ffffff'
  secondary-container: '#e5e2e1'
  on-secondary-container: '#656464'
  tertiary: '#5a5c5c'
  on-tertiary: '#ffffff'
  tertiary-container: '#737575'
  on-tertiary-container: '#fcfcfc'
  error: '#ba1a1a'
  on-error: '#ffffff'
  error-container: '#ffdad6'
  on-error-container: '#93000a'
  primary-fixed: '#ffdad8'
  primary-fixed-dim: '#ffb3b1'
  on-primary-fixed: '#410007'
  on-primary-fixed-variant: '#92001c'
  secondary-fixed: '#e5e2e1'
  secondary-fixed-dim: '#c8c6c5'
  on-secondary-fixed: '#1c1b1b'
  on-secondary-fixed-variant: '#474646'
  tertiary-fixed: '#e2e2e2'
  tertiary-fixed-dim: '#c6c6c7'
  on-tertiary-fixed: '#1a1c1c'
  on-tertiary-fixed-variant: '#454747'
  background: '#fcf9ef'
  on-background: '#1c1c16'
  surface-variant: '#e5e2d9'
typography:
  display-hero:
    fontFamily: Anybody
    fontSize: 44px
    fontWeight: '900'
    lineHeight: 48px
    letterSpacing: -0.04em
  display-hero-mobile:
    fontFamily: Anybody
    fontSize: 34px
    fontWeight: '900'
    lineHeight: 38px
    letterSpacing: -0.03em
  headline-lg:
    fontFamily: Anybody
    fontSize: 26px
    fontWeight: '800'
    lineHeight: 32px
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Anybody
    fontSize: 20px
    fontWeight: '800'
    lineHeight: 26px
    letterSpacing: -0.01em
  headline-sm:
    fontFamily: Anybody
    fontSize: 16px
    fontWeight: '700'
    lineHeight: 22px
    letterSpacing: 0em
  body-lg:
    fontFamily: Space Grotesk
    fontSize: 16px
    fontWeight: '600'
    lineHeight: 24px
  body-md:
    fontFamily: Space Grotesk
    fontSize: 14px
    fontWeight: '500'
    lineHeight: 20px
  body-sm:
    fontFamily: Space Grotesk
    fontSize: 12px
    fontWeight: '500'
    lineHeight: 16px
  label-badge:
    fontFamily: Anybody
    fontSize: 11px
    fontWeight: '900'
    lineHeight: 14px
    letterSpacing: 0.06em
  label-caption:
    fontFamily: Space Grotesk
    fontSize: 11px
    fontWeight: '600'
    lineHeight: 14px
rounded:
  sm: 0.125rem
  DEFAULT: 0.25rem
  md: 0.375rem
  lg: 0.5rem
  xl: 0.75rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.75rem
  margin: 1.25rem
  margin-mobile: 1rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 1rem
  space-lg: 1.25rem
  space-xl: 1.75rem
---

## Brand & Style

This design system blends **Neo-Brutalism** with the kinetic energy of **Shonen manga and graphic novels**. Designed for an active personal finance tracker, it rejects corporate, sterile fintech conventions in favor of dynamic punchlines, dramatic tension, and high-impact gamification.

The interface channels:
- **Kinetic Manga Storytelling:** Subtle radial speedlines, screen-tone halftone screens, onomatopoeic exclamation bubbles (*"DON!"*, *"HEMAT!"*), and heavy comic framing.
- **Neo-Brutalist Precision:** Solid 2.5px jet-black structural borders, stark 0-blur hard offset shadows, high-contrast monochrome framing, and sharp categorical color pops.
- **Gamified Financial Control:** Tracking expenses feels punchy, clear, and actionable. Financial milestones are treated as graphic victories, while spending limits use sharp comic warnings.

## Colors

The palette reproduces classic manga print on newsprint paper stock:
- **Canvas Neutral (`#F7F4EA`):** Warm, off-white newsprint tone that grounds the app, preventing stark digital glare while mimicking physical pulp comic pages.
- **Ink Black (`#111111`):** Heavy, rich carbon linework used for all boundaries, 2.5px keylines, hard offset shadows, typography, and screentone fills.
- **Impact Crimson (`#E63946`):** The singular high-voltage focal color, used exclusively for primary action triggers (QR Bayar, urgent alerts, key spending meters, dynamic shoutouts).
- **Pure Paper White (`#FFFFFF`):** High-contrast surface fill for interactive cards, comic panels, and input fields.
- **Screentone Pattern / Halftone Grays (`#71717A` / `#D4D4D8`):** Utilized strictly for diagonal hatching patterns, secondary subtitles, and comic shade textures.

## Typography

The type system pairs condensed, hyper-expressive comic display energy with technical grotesque readability:
- **Headlines & Monetary Figures (`Anybody`):** Rendered in extra-bold and black weights with slight italic tilts on balance totals, comic badges, and category labels (`KANTONG`, `HEMAT!`). Hero amounts incorporate solid hard offset drops or inline stroke outlines.
- **Structural Text & Interface Data (`Space Grotesk`):** Delivers clean geometry with quirky, technical character for budget counters, transactional line items, dates, and navigation labels.

## Layout & Spacing

The layout is built around dense comic book panel sequencing:
- **Mobile First Focus:** Single vertical panel column with a fixed `16px` (`margin-mobile`) frame cushion.
- **Rhythmic Gaps:** Panels and spending pods stack with `space-md` (16px) separation, creating breathing room for bold offset dropshadows without overlap collisions.
- **Card Internals:** Strict 16px internal padding (`space-md`) ensures high-contrast borders never crowd balance amounts or progress bars.

## Elevation & Depth

Visual hierarchy bypasses diffused blurs, skeuomorphic gradients, and subtle elevation tiers in favor of hard-edged graphic punch:
- **Offset Drop Shadows:** All active surfaces, panel boxes, and interactive elements feature hard, crisp ink shadows: `4px 4px 0px #111111`.
- **Pressed Interaction State:** On active tap or hover, elements translate `+2px +2px` while shadow reduces to `2px 2px 0px #111111` or snaps flush (`0px 0px`), creating tactile click feedback.
- **Comic Framing Lines:** Heavy outer strokes fixed at `2.5px solid #111111` encapsulate all cards, circular action chips, and meters.
- **Halftone and Speedline Overlays:** Hero summary containers feature background CSS repeating radial speedlines or 20% opacity monochrome halftone dot patterns.

## Shapes

The design system maintains disciplined, nearly-square architectural framing punctuated by circular action badges:
- **Panels & Containers:** Crisp `roundedness: 1` (4px border-radius) ensures cards maintain the sharp, rectangular presence of comic strip frames.
- **Action Tokens & Avatars:** Fully circular pill shapes for quick-action hubs (`TOP UP`, `BAYAR`, `KIRIM`), surrounded by heavy `2.5px` ink contours.
- **Speech Bubbles & Callouts:** Angled corner notches and asymmetrical tail pointers for comic dialogue shouts (`HEMAT!`, `DON!`).

## Components

### Action Hub Buttons
- Circular quick-action buttons featuring a `2.5px solid #111111` stroke, pure white or crimson fill, and hard offset drop shadow (`3px 3px 0px #111111`).
- Center action trigger (`BAYAR`) scales larger, filled with `#E63946` and inverted white iconography.

### Manga Spending Panels & Cards
- Built on pure white (`#FFFFFF`) background panels with `2.5px solid #111111` border and `4px 4px 0px #111111` shadow.
- Category circular icons flanked by category titles in `Anybody` Bold and numeric progress remaining.

### Comic Progress Bars
- Inset bar container bounded by `2px solid #111111`.
- Track fills utilize either pure `#E63946`, stark black `#111111`, or retro comic cross-hatch diagonal strokes (`repeating-linear-gradient(45deg, #111, #111 2px, transparent 2px, transparent 6px)`).

### Comic Dialogue Badges & Shout-outs
- Speech-bubble badges tilted at `-4deg` to `+6deg` containing high-impact all-caps text (`HEMAT!`, `AWAS!`).
- Sharp triangular pointer tail anchoring directly to expense meters or balances.

### Bottom Navigation Bar
- Anchored at viewport base with `2.5px solid #111111` top border.
- Center action button breaks out above the navigation line, framed with comic action rays or onomatopoeic characters (`ドン!`).