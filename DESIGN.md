# Skylight UI — Reusable Design System Prompt

> A reusable design language for a modern, premium light-theme SaaS aesthetic.
> Copy and adapt this for any project that needs it.

---

## One-Sentence Summary

> *"Bright, airy light UI with layered soft-white gradients, faint floating colour washes, a dot-grid texture, frosted-glass cards on white with hairline borders, cyan/violet/blue accent palette, gradient-text headlines, crisp shadow-lifted CTA buttons, and gently animated floating background elements — clean, professional SaaS / developer tool aesthetic."*

---

## Overall Aesthetic

Bright, airy light theme. Modern SaaS / developer tool. Clean, trustworthy, and premium without
feeling sterile. High clarity with restrained, confidently-saturated accent colours doing the
work that glow did in a dark theme.

---

## Backgrounds & Layers

Stack these in order (all `position: fixed`, covering the full viewport):

1. **Base gradient** — soft off-white, never flat pure white.
   ```css
   background: linear-gradient(160deg, #fbfcff, #f5f7fb, #f1f4f9);
   ```

2. **Ambient top glow** — wide, very faint cyan wash bleeding in from above the hero.
   ```css
   background: radial-gradient(ellipse 70% 50% at 50% -10%, rgba(0,153,204,0.06), transparent 70%);
   ```

3. **Ambient corner accent** — faint violet wash from the bottom-left corner.
   ```css
   background: radial-gradient(ellipse 60% 50% at -10% 110%, rgba(124,58,237,0.05), transparent 70%);
   ```

4. **Mouse-follow glow** — a radial that tracks cursor position at ~0.04 opacity. Transition
   smoothly with `transition: background 0.4s ease`. Gives the page a living, reactive quality
   without ever reading as neon.

5. **Dot grid** — tiled 1px dots, dark-on-light so it stays subtle.
   ```css
   background-image: radial-gradient(circle, rgba(15,23,42,0.06) 1px, transparent 1px);
   background-size: 40px 40px;
   ```

6. **Floating orbs** — 3–4 large blurred circles (300–500px diameter), positioned at corners and
   edges. Each is a radial gradient in a brand colour fading to transparent, blurred with
   `filter: blur(size * 0.55px)` and set to `opacity: 0.12` (roughly a third of what a dark theme
   needs — on white, colour reads much stronger at the same alpha). Animate with a slow translate
   + scale keyframe (16–22s loops, staggered delays). These read as soft pastel washes, not
   nebula glow — that's the correct light-theme effect.

---

## Colour Palette

| Role | Hex | Usage |
|---|---|---|
| Cyan primary | `#0ea5e9` | Main CTAs, active states, key icon accents |
| Cyan strong | `#22d3ee` | Gradient highlight stop, hover intensification |
| Violet secondary | `#8b5cf6` | Section accents, workflow steps, gradients |
| Blue tertiary | `#3b82f6` | Supporting cards, illustration strokes |
| Green success | `#10b981` | Checkmarks, trust signals |
| Amber warning | `#f59e0b` | Warning / info feature icons |
| Pink accent | `#ec4899` | Occasional 6th-card accent, tri-stop gradient text |
| Heading text | `#0f172a` | All headings |
| Body text | `#475569` | Descriptive copy |
| Muted text | `#64748b` | Sub-labels, secondary copy |
| Dim text | `#94a3b8` | Footer, metadata |
| Card surface | `rgba(255,255,255,0.72)` | All card backgrounds (over the base gradient, with blur) |
| Card border | `rgba(15,23,42,0.08)` | All card borders |

**Contrast note:** these accent hexes are deliberately darker/more saturated than a dark-theme
palette's neons (e.g. `#0099cc` not `#00d4ff`) — on a light background, pale/bright accents lose
contrast and glow effects read as washed-out rather than premium. Always check accent-on-white
text meets WCAG AA (4.5:1 for body text, 3:1 for large text) before shipping.

---

## Typography

- **Font:** Space Grotesk (with `system-ui` as fallback)

| Element | Size | Weight | Letter-spacing | Line-height |
|---|---|---|---|---|
| Hero headline | 60–66px | 800 | -2.5px | 1.03 |
| Section headlines | 40–44px | 800 | -1.2px | 1.1 |
| Card titles | 16–18px | 700 | — | — |
| Body copy | 14–16px | 400–500 | — | 1.65–1.75 |
| Eyebrow labels | 11px | 700 | 3px | — |

**Eyebrow labels** use `text-transform: uppercase` and are styled in the section's accent colour.

**Gradient text technique:**
```css
background: linear-gradient(130deg, #0099cc, #7c3aed);
-webkit-background-clip: text;
-webkit-text-fill-color: transparent;
```
Works the same as on dark — the gradient lives in the glyphs themselves, so it stays vivid
regardless of page background. Reserve it for a single keyword per headline; a whole gradient
headline on white can feel busy.

**Underline accent:** Absolutely-positioned SVG `<path>` drawn as a wavy curved stroke beneath a
key word. Use the primary cyan at ~55% opacity (slightly higher than a dark theme needs, since
light strokes recede more against white).

---

## Navigation Bar

A floating frosted-glass pill, fixed at the top, centred, `max-width: 1152px` (scales with
wider page content — widen further if the site's main content width changes).

```css
background: rgba(255,255,255,0.75);
backdrop-filter: blur(24px);
border: 1px solid rgba(15,23,42,0.06);
border-radius: 18px;
box-shadow: 0 4px 24px rgba(15,23,42,0.07), inset 0 1px 0 rgba(255,255,255,0.9);
```

- **Logo:** Small gradient icon square (brand colours) + bold dark wordmark (`#0f172a`)
- **Nav links:** Muted grey (`#64748b`), darken to `#0f172a` on hover
- **CTA button:** Gradient background with a soft, colour-tinted `box-shadow`; lift
  `translateY(-1px)` on hover

---

## Section Headers (reusable pattern)

Centre-aligned above every section:

1. **Eyebrow label** — accent-coloured text between two short horizontal gradient lines:
   ```html
   <span style="width:24px; height:1px; background: linear-gradient(90deg, transparent, [accent])"> </span>
   LABEL TEXT
   <span style="width:24px; height:1px; background: linear-gradient(90deg, [accent], transparent)"> </span>
   ```
2. **Headline** — in `#0f172a` with one gradient keyword
3. **Subheading** — one line in `#64748b`

---

## Cards

```css
background: rgba(255,255,255,0.72);
backdrop-filter: blur(12px);
border: 1px solid rgba(15,23,42,0.08);
border-radius: 18px;
padding: 28px;
box-shadow: 0 1px 2px rgba(15,23,42,0.04), 0 8px 24px rgba(15,23,42,0.04);
```

- **Top accent line:** Absolute-positioned 2px-tall element spanning most of the card width.
  ```css
  position: absolute; top: 0; left: 28px; right: 28px; height: 2px;
  background: linear-gradient(90deg, transparent, [card-accent-color]60, transparent);
  ```
- **Icon container:** 44×44px rounded square, `background: [color]12`, `border: 1px solid
  [color]25`, coloured icon inside
- **On hover:** `transform: translateY(-3px)`, border tints to the card's accent colour, ambient
  shadow deepens and tints with the accent (this is the light-theme equivalent of a dark theme's
  glow):
  ```css
  box-shadow: 0 16px 40px rgba(15,23,42,0.08), 0 0 0 1px [accent]20;
  ```
- Use `transition: 0.25s ease` on all hover properties

---

## Buttons

### Primary CTA
```css
background: linear-gradient(135deg, #00b8e6, #0099cc, #2563eb);
color: #ffffff;             /* white text on the saturated gradient */
font-weight: 700;
height: 54px;
padding-inline: 32px;
border-radius: 12px;
border: none;
box-shadow: 0 8px 24px rgba(0,153,204,0.28), 0 2px 8px rgba(15,23,42,0.08);
transition: box-shadow 0.2s, transform 0.15s;
```
On hover: shadow intensifies (opacity/spread increases) + `translateY(-2px)`.

### Ghost / Secondary
```css
background: rgba(15,23,42,0.03);
border: 1px solid rgba(15,23,42,0.1);
color: #334155;
```
On hover: lighten background to `rgba(15,23,42,0.05)` and border to `rgba(15,23,42,0.16)`.

---

## Glass Panels

For stats bars, CTA boxes, footers, and feature sections:

```css
background: rgba(255,255,255,0.6);
backdrop-filter: blur(16px);
border: 1px solid rgba(15,23,42,0.06);
border-radius: 20px–28px;
box-shadow: 0 8px 32px rgba(15,23,42,0.05);
```

**Top highlight stripe** (optional, adds premium feel):
```css
position: absolute; top: 0; left: 0; right: 0; height: 1px;
background: linear-gradient(90deg, transparent, rgba(0,153,204,0.5), rgba(124,58,237,0.35), transparent);
```

---

## Decorative SVG Illustrations

When a hero-section visual is needed, build an SVG diagram:

- **Backdrop:** Subtle dot/line grid using `rgba(15,23,42,0.05)` strokes
- **Shapes:** Polygon fills at `rgba([brand-color], 0.08–0.15)`, stroked with brand colour at
  1–1.5px weight
- **Error state shapes:** Red fill + red stroke + SVG `<filter>` Gaussian blur glow (kept vivid —
  error states should still read as urgent even on a soft light theme)
- **Badges:** `<rect>` + `<text>`, coloured by state (error = red, clean = cyan)
- **Corner frame brackets:** L-shaped `<path>` elements at all four corners in cyan at 35% opacity
- **Animated scan line:** A thin rect swept top-to-bottom using `<animateTransform>` to convey
  activity
- **Wrap** in a fake browser/window chrome panel: white chrome, 3 light-grey traffic-light dots
  (or brand-coloured), a filename label in `#64748b`

---

## Animations

```css
@keyframes orbFloat {
  0%, 100% { transform: translate(0, 0) scale(1); }
  33%       { transform: translate(3%, 4%) scale(1.04); }
  66%       { transform: translate(-2%, -3%) scale(0.97); }
}

@keyframes pulse {
  0%, 100% { opacity: 1; transform: scale(1); }
  50%       { opacity: 0.55; transform: scale(1.35); }
}
```

| Element | Animation | Duration | Notes |
|---|---|---|---|
| Background orbs | `orbFloat` | 16–22s | Staggered delays, `ease-in-out` |
| Badge live dot | `pulse` | 2s | Gives a "broadcasting" feel |
| Number counters | JS increment on scroll | ~1s | Use `IntersectionObserver` |
| All hover states | CSS transition | 0.2–0.25s | `ease` on transform, shadow, colour |

---

## Layout Principles

- **Max content width:** 960–1120px, `margin: 0 auto`
- **Section padding:** `80px 48px` desktop → `48px 16px` mobile
- **Breakpoints:** `< 768px` = mobile (single column) / `< 1100px` = tablet (2-column or stacked)
- **Hero layout:** 2-column (copy left, illustration right) on desktop → stacked on tablet/mobile
- **Feature grid:** 3 columns → 2 → 1
- **Workflow steps:** 3 equal columns with a gradient connector line between them (desktop only);
  each card has a numbered badge overlaid on the icon circle
- **Checklist rows:** Each item in its own subtle tinted box that brightens on hover, with a small
  coloured circle-check icon on the left

---

## Workflow Section Detail

Three numbered cards connected by a horizontal gradient line (desktop):

```css
/* Connector line — position absolute behind the cards */
top: 36px; left: 17%; right: 17%; height: 1px;
background: linear-gradient(90deg, [color1]35, [color2]35, [color3]35);
```

Each card has:
- A circle (56px) with the step icon inside, bordered in the step's accent colour, on a white fill
- A small filled circle (22px) overlaid at the top-right of the large circle, containing the step
  number (`01`, `02`, `03`) in white text on the accent colour

---

## Why / Checklist Section

Two-column layout: text + benefit list. Each benefit row:

```css
display: flex; align-items: flex-start; gap: 12px;
padding: 10px 14px; border-radius: 10px;
background: rgba(15,23,42,0.02);
border: 1px solid rgba(15,23,42,0.05);
transition: background 0.2s, border-color 0.2s;
```

On hover: `background` tints to `[rowAccentColor]08`, border tints to `[rowAccentColor]20`.

---

## Reuse Checklist

When applying this system to a new project:

- [ ] Replace `#0099cc` (cyan) with your project's primary brand colour
- [ ] Replace `#7c3aed` (violet) with your secondary brand colour
- [ ] Keep the background layer stack — it works for any colour scheme
- [ ] Keep card, glass panel, and button patterns unchanged
- [ ] Re-check accent-on-white contrast (WCAG AA) after swapping colours — light themes are far
      less forgiving of pale accents than dark themes
- [ ] Update the SVG illustration to reflect your product's domain
- [ ] Update section content, icons, and eyebrow labels
- [ ] Adjust `max-width` if your content is narrower or wider
