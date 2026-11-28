# GeoTerra Press — "Editorial press" design system

Adopted 2026-11-28, replacing "Skylight UI". The site should read like an
independent publisher's catalogue: paper, ink, real books, real fieldwork.
Tokens live in `src/app/globals.css`; this file explains how to use them.

## Principles

1. **Books are objects.** Every title is shown as a book (`<BookCover>`): an
   uploaded cover when there is one, otherwise a typeset cover generated from
   the title (category colour + contour lines from `src/lib/contours.ts`).
   Never a grey "No cover" box.
2. **Flat paper, hairlines, one accent.** No gradients, glass, glows, orbs,
   dot grids or gradient text. Sections are separated by a ground change
   (paper → surface → ink) or space, lists by 1px rules.
3. **Real photographs, credited.** Fieldwork photographs (`src/lib/photos.ts`),
   each listed on `/credits`. Replace the Wikimedia stand-ins with GeoTerra's
   own photographs when they exist.
4. **Plain words.** Headings name the thing ("Books by subject", "How buying a
   book works"); buttons are a verb and an object ("Buy the ebook", "Browse the
   books"); labels are sentence case, never all caps. No guaranteed-results
   claims (see CLAUDE.md, Compliance).
5. **Motion is small.** Hover: links draw an underline, buttons lift 1px and
   press on click, books lift 4px, photos zoom 1.025 inside their frame. The
   hero enters once on load. Nothing fades in on scroll. Everything rests
   under `prefers-reduced-motion`.

## Colour (warm-paper-walnut)

| Token | Value | Use |
|---|---|---|
| `paper` | `#f7f3ec` | page ground |
| `surface` | `#ede6da` | alternate section ground, chips |
| `ink` | `#2a2622` | headings, dark band, footer |
| `body` | `#3d3832` | running text |
| `muted` | `#665e55` | secondary text (4.5:1 on paper) |
| `line` | ink at 14% | rules and borders |
| `accent` | `#7a4a2c` | walnut: primary buttons, numerals, links |

Cover colours per subject are in `src/components/book-cover.tsx`
(moss, walnut, ink, clay, bone). A new subject falls back to slate or ochre.

## Type

- **Display:** Newsreader 400, tight tracking (−1.8% to −2.5%). `display-xl`
  for page h1s, `display-lg` for section h2s.
- **Text:** Hanken Grotesk 400/500, 16px/26px. `lead` for intro paragraphs.
- Never bold-and-big headings; size and the serif carry them.

## Layout

- One container, `.wrap`: 1280px max, 80px side margins from 1024px, 24px on
  phones. Content aligns to a 12-column grid; splits are text left, picture
  right.
- Section rhythm: `py-24 lg:py-28`. One idea per section, h2 first.

## Components

- Buttons: `.btn-primary` (walnut fill) and `.btn-secondary` (hairline
  outline). Min height 44px. Arrow icons use `.btn-arrow`.
- Fields: `.input-field` (paper-white, hairline, walnut focus ring).
- Cards: `.skylight-card` / `.glass-panel` are legacy class names kept for the
  admin and auth screens; both now render the one flat card style.
- Chips: `.pill`, `.pill-active` for subject filters.
- Links: `.link` (underline draws on hover), `.link-accent` (walnut,
  underlined).
- Books: `.book` (2:3 board with spine band and light fall-off), drawn by
  `BookCover`; `.shelf` is the ledge the hero books stand on.
- Purchase: `.buy-box` (paper-white panel holding price, buy button and the
  `.check-list` of what the buyer gets); `.buy-bar` keeps price and buy
  button fixed to the foot of the screen below 1024px on book pages.
- Sorting: `.segmented` (one-row pill switch, `aria-current="true"` marks the
  active option) on the shop page.
- Walnut fill is kept for buying actions; Sign in is the outline button.
