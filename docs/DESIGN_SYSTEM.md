# Design system: Kalirasu K, Portfolio 2.0

Date: 2026-12-12 · Status: **plan, not yet implemented**. Based on
[WEBSITE_AUDIT.md](WEBSITE_AUDIT.md), [UI_UX_AUDIT.md](UI_UX_AUDIT.md) and
[PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md).

**Brand:** IT Manager · Technology Leader · Technology Architect · Founder, LEVELUP SYSTEMS.
**Feel:** a calm, confident technology headquarters with cinematic moments, not a game UI.
**Principle:** *one hero moment per screen.* Light, glow and motion are spent where the eye should
go: the headline, the primary button, the active item. Everything else is quiet.

This system **evolves** the current site. It keeps its colours (already within a few shades of the
brief's), fonts and components, and fixes what the audit found: glow overload, too much glass,
mixed motion systems, and a cramped chat on short screens.

> **Update, 2026-12-12: sunset palette.** The site now follows the owner’s sunset reference design
> (branch `redesign/sunset`). Token names are unchanged; their values are:
>
> | Token | Hex | Role | Contrast on `bg` |
> |---|---|---|---|
> | `bg` | `#0B0820` | Deep purple-navy page | — |
> | `navy` | `#16112E` | Cards | — |
> | `raised` | `#241A45` | Hover, inputs, tiles | — |
> | `snow` | `#F7F4FF` | Text | 18.1 |
> | `mist` | `#B7AED6` | Secondary text | 9.4 |
> | `cyan` (accent) | `#FF9A4D` | Sunset orange: links, eyebrows, icons | 9.3 |
> | `pink` | `#FF6FA8` | Second accent | 7.6 |
> | `violet` | `#A78BFA` | "In development" badges | 7.2 |
> | `blue` (fill) | `#7C3AED` | Violet primary button; white text 5.7 | never as text |
>
> New: `.btn-sunset` (orange→pink gradient, deep plum text, ≥ 4.5:1), `.text-sunset` gradient
> headings, static SVG mountain silhouettes. The header has 7 links, as in the reference. Rules on
> glow, motion, mobile and 3D below are unchanged. Where a hex below differs, this table wins.

---

## 1. Color tokens

Defined once in `app/globals.css` (`@theme`). Components use token names, never raw hex.

### Surfaces (dark navy, three depths)

| Token | Hex | Use |
|---|---|---|
| `bg` | `#050B18` | Page background |
| `navy` (surface-1) | `#0A142E` | Cards, panels, chat window |
| `raised` (surface-2) **new** | `#102C50` | Hover state, selected tab, input fields, popovers |
| `line` **new** | `rgba(25,182,255,0.15)` | Card borders, dividers |
| `line-strong` **new** | `rgba(25,182,255,0.40)` | Focused inputs, active card border |

Page atmosphere: the current three soft radial blue gradients on `body` stay. They are the
"cinematic lighting" and cost nothing after first paint.

### Text

Contrast was measured against all three surfaces. Minimums are WCAG AA: 4.5:1 for body text, 3:1
for large text.

| Token | Hex | On `bg` | On `navy` | On `raised` | Use |
|---|---|---|---|---|---|
| `snow` | `#F5F8FF` | 18.5 | 17.1 | 13.2 | Headings, body text |
| `mist` | `#9DB0D3` | 9.0 | 8.3 | 6.4 | Secondary text, captions |
| `muted` **new** | `#8296BB` | 6.6 | 6.1 | 4.7 | Metadata, timestamps (smallest text) |
| `cyan` | `#19B6FF` | 8.6 | 8.0 | 6.1 | Links, eyebrow labels, active nav, key numbers |

### Accent

| Token | Hex | Use | Rule |
|---|---|---|---|
| `blue` | `#1565FF` | Primary button fill, progress lines, focus glow | **Never as text** (4.1:1 on `bg`, fails). White on blue is 4.8:1 ✅ |
| `cyan` | `#19B6FF` | Highlights, icons, links | One cyan focal point per card |
| Gradient `brand` | `#2B8CFF → #1260D6` | Primary button and user chat bubbles only | White text 5.7:1 on the darker stop ✅ |

### Status

| Token | Hex | On `navy` | Use |
|---|---|---|---|
| `ok` | `#34D399` | 9.5 | "Live", "Protected", availability dot |
| `warn` **new** | `#FBBF24` | 10.9 | "In development" badges |
| `danger` **new** | `#F87171` | 6.6 | Errors in chat or forms |

### Glow (rationed)

| Token | Value | Allowed on |
|---|---|---|
| `glow-sm` | `0 0 12px -2px rgba(25,182,255,.55)` | Active nav item, focused input, status dot |
| `glow-lg` | `0 10px 40px -6px rgba(25,182,255,.65)` | **Primary button only** |
| `text-glow` | `0 0 24px rgba(25,182,255,.55)` | The hero headline only |

**Rule:** at most **one glowing element per section** in its resting state. Today there are 39
glow utilities; the target is fewer than 12.

---

## 2. Typography system

| Role | Font | Why |
|---|---|---|
| Display and headings | **Sora** (600/700/800) | Geometric, technical, confident |
| Body and UI | **Manrope** (400/500/600) | Very readable at small sizes, friendly |

Both are already loaded with `next/font` (self-hosted, no layout shift). No new fonts.

| Token | Size (mobile → desktop) | Weight | Line height | Tracking | Use |
|---|---|---|---|---|---|
| `text-display` | 44 → 96 px (`clamp(2.75rem, 5vw+1rem, 6rem)`) | 800 | 1.02 | −0.02em | Hero name only |
| `text-h1` **new** | 32 → 56 px | 800 | 1.08 | −0.02em | Case-study and service page titles |
| `text-h2` | 32 → 56 px (`clamp(2rem, 2.5vw+1rem, 3.5rem)`) | 700 | 1.1 | −0.01em | Section titles |
| `text-h3` | 20 → 24 px | 600 | 1.3 | 0 | Card titles |
| `eyebrow` | 13 px, UPPERCASE | 600 | 1.4 | +0.18em | Section labels, in `cyan` |
| `body` | 16 → 17 px | 400 | 1.65 | 0 | Paragraphs (max 68 characters per line) |
| `small` | 14 px | 500 | 1.5 | 0 | Card text, chips, metadata |
| `micro` | 12 px | 600 | 1.4 | +0.04em | Badges only; **never** for sentences |
| `stat` | 36 → 48 px, tabular numbers | 700 | 1 | −0.01em | Count-up numbers |

**Rules**
- **One uppercase line per screen** (the hero headline or an eyebrow, not both stacked). The hero
  subtitle becomes sentence case.
- Never go below 12 px. Body text is never smaller than 16 px on phones.
- Headings use `text-wrap: balance`; paragraphs use `text-wrap: pretty`.
- Numbers in stats and tables use `font-variant-numeric: tabular-nums`, so counters don't jitter.

---

## 3. Spacing system

A 4 px base grid. Use Tailwind's default scale; these are the agreed steps.

| Token | px | Use |
|---|---|---|
| `space-1` | 4 | Icon to label |
| `space-2` | 8 | Chip gaps, tight stacks |
| `space-3` | 12 | Inside small cards |
| `space-4` | 16 | Default gap; mobile page gutter (20 px on ≥ 390 px) |
| `space-6` | 24 | Card padding (desktop); gap between cards |
| `space-8` | 32 | Heading to content |
| `space-12` | 48 | Between blocks inside a section |
| `space-24` | 96 | Between sections, desktop (64 on mobile) |

| Layout token | Value |
|---|---|
| Container | `max-width: 1280px`, gutters 20 px (mobile) / 24 px (tablet) / 32 px (desktop) |
| Wide container | 1500 px (hero and operations panels only) |
| Reading width | 68 characters |
| Radii | `radius-sm` 12 px (chips, inputs) · `radius-md` 16 px (tiles) · `radius-lg` 24 px (cards, panels, chat) · `radius-full` (buttons, pills) |
| Section anchor offset | `scroll-margin-top: 72px` (header height), already in place |

---

## 4. Button styles

All buttons: Manrope 600, pill shape (`radius-full`), icon on the left (20 px), **minimum height
44 px** (`md`) or 52 px (`lg`), visible focus ring (2 px `cyan`, 3 px offset).

| Variant | Look | Use | Limit |
|---|---|---|---|
| **Primary** | `brand` gradient, white text, `glow-lg` on hover, lifts 1 px | The one main action: "Work with me", "Start a project", "Open in WhatsApp" | **One per section** |
| **Secondary** | Transparent, 1 px `line-strong` border, `snow` text; hover: border and text `cyan` | Resume, email, "See my work" | Up to two next to a primary |
| **Ghost** | Text only in `cyan`; hover: `raised` background | Tertiary links inside cards ("Learn more") | — |
| **Icon** | 44 × 44 circle, `navy` fill, `line` border | Close, send, social profiles | Must have an `aria-label` |

**States:**
- **hover:** colour or border change, and at most a 1 px lift
- **active:** scale 0.98
- **focus-visible:** cyan ring
- **disabled:** 50% opacity, `not-allowed` cursor, no glow
- **loading:** the label stays visible, with a spinner on the left

Magnetic hover (lean up to 8 px) stays for the hero primary button only, and only for mouse users.

---

## 5. Card styles

**Glass is reserved for things that float above the page.** Everything inside the page flow is a
solid card. This fixes both the visual noise and the paint cost.

| Card | Surface | Border | Radius | Padding | Hover (mouse only) | Use |
|---|---|---|---|---|---|---|
| **Solid card** (default) | `navy` at 85% | `line` | 24 | 24 (desktop) / 20 (mobile) | Border → `line-strong`; pointer-following soft light (existing HoverGlow) | Services, products, projects, expertise |
| **Tile** | `raised` at 60% | `line` | 16 | 12–16 | Background → `raised` | Stats, small facts, status tiles |
| **Feature card** | `navy` + a 1 px top highlight gradient | `line-strong` | 24 | 32 | — | The single highlighted item (e.g. the current role) |
| **Overlay (glass)** | `navy` at 95% + backdrop blur, **only on desktop** | `line` | 24 | — | — | Header when scrolled, chat window, popovers |

**Card anatomy:** optional icon (40 px, `cyan`) → `text-h3` title → `small` text in `mist` → tags
(chips) → actions (one ghost or secondary). Status badge in the top-right corner (`ok` Live,
`warn` In development).

**Case-study card (new, for `/work/*`):**
- a 16:9 image area on top: real screenshot or anonymised diagram, with a solid `raised` fallback
  when there is no image
- a label chip: Employment, Client project or LevelUp product
- title, one-line outcome, stack chips, and a "Read case study" ghost link

---

## 6. Navigation system

| Element | Desktop (≥ 1280 px) | Tablet and phone (< 1280 px) |
|---|---|---|
| Header | 72 px; logo left, section links centre (Home, About, Experience, Projects, Services, Contact), primary "Ask AI Kalirasu" right | 64 px; logo left, "Ask AI" (≥ 640 px only) and menu button right |
| Header background | Transparent at top; `bg` at 75% + blur after 24 px of scroll | Solid `bg` at 90% after scroll (no blur) |
| Active section | `cyan` text + `glow-sm` underline, driven by the existing section observer | Highlighted row in the menu |
| Scroll progress | 1 px brand line under the header | Same |
| Side rail | Icon rail on the left (≥ 1280 px), tooltips on hover | Hidden |
| Menu | — | Full-screen sheet; large 56 px rows with icons; Ask AI + Resume buttons at the bottom; focus trapped; Escape closes |
| Chat launcher | Header button | Floating 56 px button, bottom right (phones only) |
| Sub-pages | Header shows "← Home" and the page title; breadcrumb under the title | Same |

**Rules:**
- No more than 6 top-level links.
- Every section has a stable `#id` for deep links.
- The browser Back button always returns to the previous scroll position.
- Never hide navigation behind hover alone.

---

## 7. Animation guidelines

**One engine:** GSAP (+ ScrollTrigger) for timelines and scroll-linked effects, and **CSS** for
entrances, hovers and loops. No framer-motion (removed on the `perf/phase-2` branch).

### Durations and easing

| Token | Duration | Easing | Use |
|---|---|---|---|
| `instant` | 120 ms | `ease-out` | Hover colour, press |
| `quick` | 200 ms | `ease-out` | Menus, tooltips, button lift |
| `base` | 320 ms | `cubic-bezier(.22,1,.36,1)` | Panels, chat, cards entering |
| `slow` | 700 ms | `cubic-bezier(.22,1,.36,1)` | Section reveals |
| `cinematic` | 1.2–1.8 s | `power3.out` (GSAP) | Hero intro, count-ups only |

Exits are faster than entrances (about 60% of the duration).

### What may move

| Allowed | Not allowed |
|---|---|
| Hero intro (once per visit, ≤ 2 s, skippable by scrolling) | Page-loading screens that delay content |
| Section content fading up 24 px on first view | Animating every element; staggering more than 6 items |
| Count-up numbers on first view | Width, height, top or left animations (use transform and opacity only) |
| Timeline progress line tied to scroll | Scroll-jacking or pinned sections longer than one screen |
| Subtle parallax (≤ 28 px) for mouse users | Parallax or tilt on touch devices |
| Looping ambient motion in the hero only, mouse users only, paused off-screen | Looping animations anywhere else |

### Reduced motion (mandatory)

With `prefers-reduced-motion: reduce`:
- Everything is visible immediately.
- No intro, parallax, loops, count-ups, smooth scrolling or 3D animation.
- Colour and opacity hovers remain.

The global CSS rule and `useMotionPrefs()` already enforce this. Every new effect must be tested with
it switched on.

---

## 8. Mobile design rules

1. **Equal priority, different design.** Design the 390 px layout first, then enhance for 1440 px.
   Check at 360, 390, 768, 1024 and 1440 px.
2. **Touch targets ≥ 44 × 44 px**, with at least 8 px between them.
3. **No hover-only features.** Anything revealed on hover must also be reachable by tap or be
   visible by default.
4. **Single column below 768 px**; two columns from 768 px; three from 1024 px.
5. **No sideways scrolling** except intentional carousels (project tabs), which snap and hide the
   scrollbar.
6. **Hero on phones:** portrait first, then name, headline, one primary and one secondary button.
   The 3D particles and looping effects are off; the CSS star field is still.
7. **Thumb zone:** primary actions sit in the lower half (floating chat button, menu sheet
   buttons at the bottom).
8. **Chat on phones:** full width with 12 px side margins and at most 86% of the screen height.
   The compact fox is used automatically when the screen is under 800 px tall.
9. **Performance budget on phones:**
   - JavaScript ≤ 200 KB compressed at first load
   - no WebGL until the first interaction
   - images served as WebP/AVIF by `next/image` with `sizes`
   - Lighthouse mobile target **85+**
10. **Safe areas:** fixed bottom elements respect `env(safe-area-inset-bottom)`.

---

## 9. 3D visual guidelines

**3D is atmosphere and personality, never content.** Everything important must be readable
with WebGL off.

| Scene | Where | Who sees it | Loads when |
|---|---|---|---|
| Hero particle field | Behind the hero | Capable devices (enough memory, motion allowed) | After first interaction or 4 s, when the browser is idle |
| Page robot | Bottom-right companion | Screens ≥ 1280 px with a mouse | After the page is idle |
| Talking fox | Inside the chat | Anyone who opens the chat (poster image first) | When the chat opens |
| ~~Panel globe and robot~~ | ~~Operations panels~~ | — | **Replaced by SVG** (`GlobeSvg`, `RobotStatic`) on the `perf/phase-2` branch |

**Visual rules:**
- **Palette:** emissive `cyan` and `blue` on near-black; no other hues except `ok` green for
  "healthy" status.
- **Lighting:** one key light (cool blue, upper right, matching the page gradient) plus a soft rim
  light. No harsh shadows.
- **Materials:** matte dark bodies with glowing edges and points. Avoid chrome and reflections
  (costly, and they look "gamey").
- **Camera:** slow and fixed. Drift ≤ 2° and parallax ≤ 28 px with the mouse. **No fly-throughs.**
- **Never** place 3D behind body text. Keep contrast-critical areas on solid surfaces.
- **No hospital building imagery** and no AI-generated people. The real portrait is the identity.

**Technical rules:**
- At most **one active WebGL canvas in view** at a time; pause render loops off-screen
  (`frameloop="demand"` or `active` prop).
- Models ≤ 250 KB (glTF, Draco/Meshopt compressed); textures ≤ 1024 px; pixel ratio capped at 1.5.
- Load three.js only through `next/dynamic` with `ssr: false`. Never in the first bundle.
- Every scene has a static fallback (image or SVG): for no WebGL, low memory, save-data and reduced
  motion.
- New 3D needs a measured before/after on a Vercel preview. If mobile TBT rises by more than
  100 ms, it doesn't ship.

---

## 10. Implementation order (after approval)

1. Tokens in `app/globals.css`: add `raised`, `line`, `line-strong`, `muted`, `warn`, `danger` and
   the glow tokens.
2. Cards: switch in-flow `glass` uses to *solid card* / *tile*; keep glass for header and chat.
3. Glow pass: remove resting glow except one per section.
4. Type pass: sentence-case hero subtitle, `text-h1`, tabular numbers, balanced headings.
5. Hero CTAs: "Work with me" (primary) and "See my work" (secondary).
6. Compact chat fox on short screens.
7. Screenshots at 360 / 390 / 768 / 1024 / 1440 px, before and after, for your approval.

Each step keeps all existing content, links and features, and passes the existing 306 tests plus
new ones for each rule (contrast, glow count, button limits).
