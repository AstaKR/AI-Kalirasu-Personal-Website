# Stage 4: Advanced motion engine — design

Status: draft for approval · Branch: `redesign/digital-identity-3` · Builds on Stage 2 (design system) and Stage 3 (hero).

## Intent

Give the whole site one reusable motion system, so it feels cinematic and alive without being busy:
- GSAP + ScrollTrigger handle work tied to scrolling.
- Motion for React (framer-motion) handles component interactions.

Stage 4 also proves the scroll engine on one real section: a pinned, scroll-driven Experience scene. Stage 5 will reuse the engine when it rebuilds About, Career and Projects with new content.

## Goals

1. **One scroll clock.** Lenis smooth scroll, GSAP and ScrollTrigger run on the same ticker, so pinned scenes and smooth scroll never drift apart.
2. **Reusable utilities, each with one job:**
   - section entrance
   - staggered text reveal
   - scroll depth
   - pinned scene
   - floating panel
   - pointer hover glow
   - scroll lock
3. **A pinned Experience scene on capable desktops** (option A, chosen by Kalirasu):
   - The section pins. Scrolling steps through the 5 roles one at a time, and the role's period and glass card change in turn.
   - A progress rail fills, with 5 markers.
4. **The brief's effect list, all covered** (see the table below), reusing the Stage 2/3 parts that already work.
5. **The four Stage 2 leftovers fixed:**
   - Lenis keeps scrolling behind the open mobile menu and the chat panel.
   - Hover lift and glow stick after a tap on touch screens.
   - MagneticButton remounts its button after hydration.
   - RevealText uses framer during render, which causes a hydration mismatch. It is replaced.

## Non-goals

- New section content, copy or layout changes beyond Experience (Stage 5).
- AI chat changes (Stage 6).
- Device-tier tuning beyond the rules below (Stage 7).
- GSAP SplitText. The site has its own word splitter, so there is no extra plugin.

## Anti-goals (a failure even if it works)

- **Scroll-jacking that fights the user.** The pinned scene must never trap the wheel, keyboard or anchor links. Snapping, if used, is short and gentle.
- **Excessive movement.** No effect travels more than 24 px, no loop is faster than 5 s, and nothing flashes.
- **Any content hidden from people who get no motion.** That means no-JS, reduced-motion and failed-script visitors.
- **Any content hidden from crawlers.** All 5 roles stay in the server HTML exactly once.
- **Slower phones.** ScrollTrigger must not load on phones or tablets.
- **Accessibility below 100, or any new console error,** with motion on or off.

## Constraints (carried from earlier stages)

- **Hydration-safe.**
  - Never branch on motion preferences during render.
  - Hidden states live in CSS under `prefers-reduced-motion: no-preference`.
  - Client code only adds attributes after mount.
- Server components stay server components. Client islands stay small.
- **Performance budgets on the local production build:**
  - mobile Performance ≥ 82
  - mobile LCP ≤ 1.8 s
  - mobile TBT ≤ 670 ms
  - CLS 0
  - desktop LCP ≤ 0.5 s
- Nothing merges to `main` or deploys before Stage 8.

## Approaches considered (for the Experience scene)

| | What it is | Trade-off |
|---|---|---|
| **A. Pinned stage (chosen)** | The section pins. Each step crossfades the role card and changes the large period label, and the rail fills. | The most "cinematic scene change", and the same DOM for every device. It needs careful pin-length and resize handling. |
| B. Horizontal track | Cards slide sideways while you scroll down. | Disorienting, and the hardest to make accessible. Rejected. |
| C. Sticky heading | The heading sticks while today's cards scroll past with depth. | Cheap, but barely storytelling. Rejected. |

**Engine approach:**
- GSAP for scroll-linked work and framer-motion for components, as the brief specifies.
- Moving everything to one library was rejected: the brief asks for both, and framer already powers the menu, chat panel and magnetic button well.
- Pure-CSS scroll-driven animations were rejected: support for pinning is incomplete.

## Design

### 1. Engine core (`components/motion/engine/`)

- **`scroll.ts`** (client module):
  - Owns the single Lenis instance.
  - Exports `getLenis()`, `lockScroll()` and `unlockScroll()`. The lock is counted, so two locks need two unlocks. It stops and starts Lenis, and keeps the existing `body overflow: hidden`.
  - Exports `onScrollEngineReady(cb)`.
- **`SmoothScroll.tsx`** (existing, moved here):
  - Creates Lenis as today: skipped under reduced motion, anchors offset −70.
  - Drives it from `gsap.ticker` instead of its own `requestAnimationFrame` loop, with `gsap.ticker.lagSmoothing(0)`.
  - GSAP core is already in the bundle from Stage 3.
- **`loadScrollTrigger()`:**
  - Dynamically imports `gsap/ScrollTrigger` and registers it once.
  - Wires `lenis.on("scroll", ScrollTrigger.update)`.
  - Resolves to `ScrollTrigger`, or to `null` when it shouldn't load.
- **When ScrollTrigger loads:** only when all of these hold (see Resolved #2 and #8 for the final gate):
  - viewport ≥ 1024 px
  - `pointer: fine`
  - motion allowed
  - not `lite` (from `useMotionPrefs`)
  - It loads after `load` + idle, the same pattern as HeroParticles.
- **Pure helpers in `lib/motion.ts`** (unit-tested):
  - `sceneIndex(progress, count)`: the active step for a 0–1 progress, clamped.
  - `pinLength(count, viewportH)`: (count − 1) × 0.9 × viewportH.
  - `canPin(prefs, width)`: the gate above.
  - `wordDelays(count, step, max)`: per-word stagger delays, capped so a long heading never takes over 0.8 s.

### 2. Utilities (all in `components/motion/`, exported from its index)

**Effects that already existed:**

| Brief item | Utility | How | Devices |
|---|---|---|---|
| Section entrances | `Reveal` (exists) | CSS + IntersectionObserver, unchanged. | All with motion. |
| Magnetic CTA buttons | `MagneticButton` (exists, fixed) | Always renders the same wrapper `span`, so the markup is identical on server and client. Pointer handlers are attached only when `rich`. | Fine pointer. |
| Cursor-following light | `CursorLight` (exists) | Unchanged. | Fine pointer. |
| Animated background particles | Hero particles + starfield (Stage 3) | No new particle system. The brief item is already met. | As Stage 3. |
| Animated statistics | `Counter` (exists) | Unchanged. The real value is in the HTML. | All. |

**New in Stage 4:**

| Brief item | Utility | How | Devices |
|---|---|---|---|
| Staggered text reveals | `RevealWords` (replaces `RevealText`) | A server-renderable component that splits text into word spans **inside** the element, so the text appears once with no sr-only copy. CSS hides the words only under `no-preference` until `data-shown`. Delay comes from a CSS var `--d` set by `wordDelays`. | All with motion. |
| Floating glass panels | `.float-soft` CSS utility | A 7 s ease-in-out loop, ±6 px, only under `no-preference` and `(hover: hover) and (pointer: fine)`. Applied to the three home panels and the hero badges, with staggered delays. | Desktop. |
| Interactive hover glow | `HoverGlow` (client, one per page) | One delegated `pointermove` listener sets `--mx/--my` on the hovered `.glass-tile` or `[data-glow]` element. CSS draws a radial highlight at that point. All `:hover` lift/glow rules move under `@media (hover: hover)`, which fixes the sticky tap. | Fine pointer for the glow; hover rules on hover devices only. |
| Scroll-based depth | `useScrollDepth` / `data-depth="1–3"` | A ScrollTrigger scrub moves decorative layers 8/16/24 px over their section's scroll. Never applied to text. | Desktop (ScrollTrigger tier). |
| Smooth section transitions | `SectionHeading` upgrade + `.section-seam` | Section titles use `RevealWords`. A thin glowing seam at each section's top edge draws in (scaleX 0→1, CSS, via Reveal). | All with motion. |
| Pinned storytelling / scene changes / timeline progress | `PinnedScene` (client) | See §3. | Desktop (ScrollTrigger tier). |
| Buttons, menus, cards, modals, component transitions | framer-motion (exists) | Menu, chat panel and magnetic button stay on framer. Menu and chat now call `lockScroll()` / `unlockScroll()`. | All. |

### 3. Pinned Experience scene

**Markup:** one list for every device.
- `Experience` stays a server component and renders today's timeline: all 5 roles, in order.
- It is wrapped by a client `PinnedScene steps={5}`.

**Upgrade:** happens only when `canPin` is true and `loadScrollTrigger()` resolves.
- `PinnedScene` sets `data-pinned` on its root.
- CSS under `[data-pinned]` (lg only) turns the list into a stage. The five `li` share one grid cell. Non-active cards get `opacity: 0` and a small translate; the active one gets `data-active`.
- A left column shows the active role's period in display type, and a 5-marker rail. Both are `aria-hidden`, because the cards already contain the period.

**ScrollTrigger:**
- pin the section, `start: "top top"`, `end: "+=" + pinLength(5, innerHeight)`
- `scrub: 0.6`
- no snap (see Resolved #7)
- `onUpdate`: `sceneIndex` → set `data-active` and fill the rail (scaleY = progress)

**Transitions:**
- The card swap is a CSS transition: 450 ms opacity, plus a translateY of 16 px.
- The period label crossfades.
- At most two cards are visible at once.

**Accessibility:**
- Inactive cards stay in the accessibility tree, so screen readers read all five in order.
- There are no focusable elements inside the cards.
- Keyboard scrolling (Space, PageDown, arrows) moves through the steps like the wheel does.

**Anchor links:** nav "Experience" lands at the scene start. Links to later sections land correctly because ScrollTrigger's pin spacer is real height that Lenis measures at click time.

**Teardown:**
- On resize below lg, or when the prefs change: kill the trigger, remove `data-pinned`, and the vertical timeline returns.
- If the import fails, nothing changes.
- The existing framer `TimelineProgress` line keeps running for the vertical timeline. It is hidden under `[data-pinned]`.

### 4. Device and preference rules

| | Desktop, fine pointer, motion on | Tablet / phone | Reduced motion | No JS |
|---|---|---|---|---|
| Lenis | yes | yes (as today) | no | no |
| ScrollTrigger: pin, depth | yes | not loaded | not loaded | — |
| Reveal / RevealWords / seams | yes | yes | shown at rest | shown (noscript rule) |
| Float, hover glow, magnetic, cursor light | yes | no | no | no |
| Experience | pinned stage | vertical timeline | vertical timeline | vertical timeline |

## Testing

- **Unit tests** (vitest) for:
  - the pure helpers: `sceneIndex` bounds, `pinLength`, `canPin` truth table, `wordDelays` cap
  - `RevealWords` server markup: text appears once, no `aria-hidden` copy, no inline `opacity:0`
  - `MagneticButton` markup is identical for rich and non-rich
  - CSS: hover rules sit under `(hover: hover)`; float and word-hiding sit under `no-preference`
  - the scroll lock counter
- **Browser checks** on the production build:
  - **Desktop:** the pin steps through all 5 roles, the anchor links work, and resizing to tablet restores the list.
  - **Phone:** no ScrollTrigger request is made, and there's no overflow.
  - The menu and chat lock the scroll.
- **Lighthouse** on mobile ×2 and desktop, with errors-in-console checked with motion on and off. The results are recorded in `docs/SKILLS_ANALYSIS.md` §9.

## Left to the builder

- Exact easing curves, within the limits above.
- Whether `useScrollDepth` is a hook or a small component.
- Rail styling.
- Snap tuning, as long as it stays gentle.

## Resolved after the builder check (Claude's calls)

1. **What pins.** Only the stage pins: the rail, the period label and the card stack.
   - The section heading scrolls normally above it.
   - The pin starts at `top 88px`, which clears the 72 px navbar plus 16 px.
   - The nav "Experience" link still lands on the heading, as today.
2. **Height gate.** The pure helper becomes `canPin(prefs, width, height)`. It needs width ≥ 1024 and height ≥ 720.
   - At setup, and on every ScrollTrigger refresh, `fitsPin(tallestCardPx, viewportH)` must also hold: tallest card + 88 + 48 ≤ viewport height.
   - Otherwise there is no pin, and the vertical timeline stays.
   - Cards are never clipped or scrolled internally.
3. **Scroll lock.**
   - The mobile menu (full-screen) locks the page everywhere.
   - The chat panel locks only below `sm` (640 px), where it covers the screen.
   - On larger screens the floating chat keeps `data-lenis-prevent` and the page still scrolls. This is unchanged.
4. **Floating panels.**
   - `.float-soft` replaces the old `.floaty`, which is removed. `RobotStatic` and the hero badges are migrated, so phones no longer float.
   - The float runs on an inner wrapper, so its transform never meets the GSAP intro's or the parallax transforms.
   - "Home panels" means the glass panels in `Panels.tsx`.
5. **Headings and seams.**
   - `RevealWords` accepts plain strings only. `SectionHeading` uses it when `title` is a string, and falls back to today's `Reveal` for rich titles.
   - `RevealWords` and `Reveal` share one small `useRevealOnce` observer hook. Each heading is one tiny client island.
   - Seams are added inside `Section`, so they appear on About, Experience, Services and Products. Hero, Panels and the footer are unchanged.
6. **Depth targets in Stage 4:**
   - the radial glow behind the Ask AI robot in `Panels.tsx`
   - a new soft glow behind the Experience stage
   - Text is never moved. The browser check verifies that their transform changes while scrolling.
7. **Snap.** Snap is dropped. ScrollTrigger snap scrolls natively and jitters against Lenis. Steps still land clearly because the card swap has a threshold.
8. **`lite` and the pin.** `canPin` ignores `deviceMemory`; the pin and depth are cheap with no WebGL. It respects Save-Data, reduced motion, fine pointer and the size gate.
9. **Reveal inside the stage.**
   - Before `data-pinned` is set, `PinnedScene` marks every `[data-reveal]` inside it as shown.
   - CSS `[data-pinned] [data-reveal]` forces opacity 1, no transform and no transition, so only the stage's own active/inactive rules apply.
10. **Mounting.** The engine, `HoverGlow` and `CursorLight` stay mounted from `app/page.tsx`, since the site has one route.
