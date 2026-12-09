# Stage 2 Design System Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Replace the one-off `holo`/`btn-*` styling with a tokenised design system (brief palette, fluid type, Button/Glass/Section components, motion pieces, new navigation) and move static sections to server components, without changing any content.

**Architecture:** Tailwind v4 `@theme` tokens and `@utility` classes in `app/globals.css`; server-safe presentational components in `components/design/`; client-only motion in `components/motion/`; sections become server components that use small client islands (`AskButton`, `Counter`, `TimelineProgress`, `Reveal`).

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind CSS 4, framer-motion 15, vitest 5 (+ `react-dom/server` for markup tests).

**Spec:** `docs/superpowers/specs/2026-12-09-stage2-design-system-design.md`

## Global Constraints
- Branch `redesign/digital-identity-3` only; never merge to `main` or deploy production in this stage.
- Tokens exactly: bg `#050B18`, navy `#0A142E`, blue `#1565FF`, cyan `#19B6FF`, snow `#F5F8FF`, mist `#9DB0D3`, ok `#34D399`.
- Old names `ink`, `panel`, `signal`, `ice` and hex `#22e1ff`, `#030a1a`, `#1d7cf2`, `#061428` must not remain in `app/` or `components/`.
- `backdrop-filter` only inside `@media (min-width: 768px) and (pointer: fine)`. No CSS `blur()` filter glows (`blur-3xl`, `blur-[70px]`); use radial gradients.
- No content/copy changes; no invented facts. No new runtime dependencies.
- Interactive targets ≥ 44 px; visible cyan focus ring; `prefers-reduced-motion` disables motion pieces.
- Magnetic buttons and cursor light only for fine pointer + no reduced motion.

## Review Focus
1. **Reduced-motion users** must get static, fully visible content (no element stuck at opacity 0). Test: `useMotionPrefs` returns `reducedMotion: true` path → `Reveal` renders children without `initial` (Task 4 test).
2. **Keyboard-only use of the mobile menu:** Esc closes, focus moves into the sheet on open, returns to the toggle on close, Tab stays inside. Covered by a manual check in Task 6 plus a code review against this list.
3. **360 px phones:** no horizontal overflow on any section (`scrollWidth === innerWidth`) (Task 7).
4. **Touch devices** never depend on hover: no hover-only labels or actions; magnetic/cursor light off (Task 4 test on `useMotionPrefs` → `finePointer: false`).
5. **External links** open safely (`rel="noopener noreferrer"`) and internal anchors don't (Task 3 test).

---

### Task 1: Tokens, utilities and contrast test

**Files:**
- Modify: `app/globals.css`
- Create: `lib/contrast.ts`
- Create: `tests/tokens.test.ts`

**Interfaces:**
- Produces: `contrastRatio(hexA: string, hexB: string): number` in `lib/contrast.ts`. Tailwind colours `bg navy blue cyan snow mist ok`. Utilities `text-display text-h2 text-h3 eyebrow container-x section-y glass glass-tile`. Button classes `btn btn-primary btn-secondary btn-ghost btn-md btn-lg`.

- [ ] **Step 1:** Write the test `tests/tokens.test.ts`. It reads `app/globals.css`, extracts `--color-*` values from `@theme`, and asserts:
  - `contrastRatio(snow,bg) >= 15`
  - `contrastRatio(mist,bg) >= 7`
  - `contrastRatio(cyan,bg) >= 7`
  - `contrastRatio(snow,blue) >= 4.5`
  - tokens equal the Global Constraints hex values
  - CSS has no `backdrop-filter` outside the desktop media query (regex over the file with the media block removed)
- [ ] **Step 2:** Run `npx vitest run tests/tokens.test.ts`. Expect FAIL (module/tokens missing).
- [ ] **Step 3:** Implement `contrastRatio` (WCAG relative luminance) and rewrite the globals.css tokens/utilities/glass/button classes per the spec.
- [ ] **Step 4:** Run the test. Expect PASS.
- [ ] **Step 5:** Commit `feat(design): brief palette tokens, type scale, glass and button utilities`.

### Task 2: Migrate token names across components

**Files:** Modify every `.tsx` in `components/` and `app/` that uses the old names/hex.

- [ ] **Step 1:** Replace class tokens:
  - `ink`→`bg`, `panel`→`navy`, `signal`→`blue`, `ice`→`snow`
  - hex: `#22e1ff`→`#19B6FF`, `#030a1a`→`#050B18`, `#1d7cf2`→`#1565FF`, `#061428`→`#0A142E`
  - `themeColor`→`#050B18`
  - `holo`→`glass`, `holo-tile`→`glass-tile`
  - `btn-glow`→`btn btn-primary`, `btn-ghost`→`btn btn-secondary`
- [ ] **Step 2:** `grep -rnE "\b(ink|panel|signal|ice)\b|#22e1ff|#030a1a|#1d7cf2|#061428|holo|btn-glow" app components` returns nothing (apart from the word "panel" in prose/identifiers that aren't colour classes).
- [ ] **Step 3:** `npx tsc --noEmit`, `npx eslint app components`, and `npm run build` pass.
- [ ] **Step 4:** Commit `refactor(design): migrate components to new tokens`.

### Task 3: Design components + vitest alias

**Files:**
- Create: `vitest.config.ts` (alias `@` → project root)
- Create: `components/design/Button.tsx`, `components/design/Glass.tsx`, `components/design/Section.tsx`, `components/design/index.ts`
- Test: `tests/design.test.tsx`

**Interfaces:**
- Produces:
  - `Button(props: { variant?: "primary"|"secondary"|"ghost"; size?: "md"|"lg"; href?: string; external?: boolean; download?: boolean; icon?: ReactNode; iconRight?: ReactNode; className?: string; children: ReactNode } & button/anchor attrs)`. Renders `<a>` when `href`; `external` adds `target="_blank" rel="noopener noreferrer"`.
  - `buttonClasses(variant, size, className?) : string`.
  - `GlassPanel({ as?: "div"|"section"|"article"|"li"; className?; children })`; `GlassTile` (same props, adds `glass-tile`).
  - `Section({ id, className?, children })`, `SectionHeading({ eyebrow, title, intro?, align?: "center"|"left" })`, `Eyebrow({ children })`.
- [ ] **Step 1:** Write the tests:
  - `Button` with `href="#x"` renders `<a href="#x"` without `rel`.
  - With `external` it has `rel="noopener noreferrer"` and `target="_blank"`.
  - Without `href` it renders `<button type="button"`.
  - `buttonClasses("primary","lg")` contains `btn-primary` and `btn-lg`.
  - `GlassPanel as="article"` renders `<article class="glass`.
  - `SectionHeading` renders an `h2` and the eyebrow text.
- [ ] **Step 2:** Run the tests and expect FAIL.
- [ ] **Step 3:** Implement the components (server-safe: no hooks, no `"use client"`).
- [ ] **Step 4:** Run the tests and expect PASS.
- [ ] **Step 5:** Commit `feat(design): Button, Glass and Section components`.

### Task 4: Motion pieces and client islands

**Files:**
- Create: `components/motion/useMotionPrefs.ts`, `components/motion/Reveal.tsx`, `components/motion/RevealText.tsx`, `components/motion/CursorLight.tsx`, `components/motion/PageIntro.tsx`, `components/design/MagneticButton.tsx`, `components/design/AskButton.tsx`
- Modify: `components/ui.tsx` (remove; re-point imports), `components/three/Lazy3D.tsx` (use the shared `lite` detection)
- Test: `tests/motion.test.ts`

**Interfaces:**
- Produces:
  - `getMotionPrefs(env: { reduced: boolean; finePointer: boolean; deviceMemory?: number; saveData?: boolean }): { reducedMotion: boolean; finePointer: boolean; lite: boolean; rich: boolean }` (pure, tested). `rich = finePointer && !reducedMotion && !lite`. `lite = !finePointer || deviceMemory<=4 || saveData`.
  - `useMotionPrefs()` (client, `useSyncExternalStore`, server snapshot `{reducedMotion:true, finePointer:false, lite:true, rich:false}`).
  - `Reveal({ children, delay?, className?, as? })` (y 30 desktop / 16 mobile).
  - `RevealText({ text, as?: "h1"|"h2"|"p", className? })` (per-word stagger; the full text stays in the DOM for a11y).
  - `CursorLight()` (renders only when `rich`).
  - `PageIntro()` (fixed 2 px top line, ≤ 900 ms, nothing when reduced).
  - `MagneticButton` (Button props; spring ≤ 8 px when `rich`).
  - `AskButton({ question?, ...ButtonProps })` (calls `openChat`).
- [ ] **Step 1:** Write the tests:
  - `getMotionPrefs({reduced:false,finePointer:true,deviceMemory:8})` → `rich:true`.
  - `{reduced:true,...}` → `rich:false, reducedMotion:true`.
  - `{finePointer:false}` → `lite:true, rich:false`.
  - `{finePointer:true, deviceMemory:4}` → `lite:true`.
  - `{saveData:true}` → `lite:true`.
- [ ] **Step 2:** Run and expect FAIL.
- [ ] **Step 3:** Implement. Lazy3D reuses `getMotionPrefs` for its `lite` check.
- [ ] **Step 4:** Run and expect PASS, then type check and lint.
- [ ] **Step 5:** Commit `feat(motion): motion prefs, Reveal, RevealText, CursorLight, PageIntro, Magnetic/Ask buttons`.

### Task 5: Sections as server components

**Files:** Modify `components/sections/About.tsx`, `Experience.tsx`, `Cards.tsx`, `Products.tsx`, `Hire.tsx`, `Stats.tsx`, `Panels.tsx`, `Hero.tsx` (tokens/buttons only); create `components/sections/TimelineProgress.tsx` (client) and `components/sections/Counter.tsx` (client); modify `app/page.tsx` (PageIntro, CursorLight).

- [ ] **Step 1:**
  - Remove `"use client"` from About, Experience, Cards, Products, Hire, Stats.
  - Move `useScroll` into `TimelineProgress` and the counter into `Counter`.
  - Replace raw buttons with `Button`/`AskButton`, cards with `GlassTile`, headings with `Section`/`SectionHeading`.
  - Add the tagline "Beyond IT. Beyond Boundaries." to the footer.
- [ ] **Step 2:** Replace the blur glows (`blur-3xl`, `blur-[70px]`) with radial-gradient divs.
- [ ] **Step 3:** `grep -l '"use client"' components/sections` lists only Hero, Panels, TimelineProgress and Counter.
- [ ] **Step 4:** Tests, type check, lint and build all pass.
- [ ] **Step 5:** Commit `refactor(sections): server components with design system`.

### Task 6: Navigation

**Files:** Modify `components/Navbar.tsx`, `components/SideRail.tsx`.

- [ ] **Step 1:** Restyle with tokens and `Button`.
  - Mobile menu: full-screen sheet (`role="dialog"`, `aria-modal`).
  - Links stagger in; the tagline sits at the bottom.
  - Esc closes the sheet. Focus moves to the first link on open and returns to the toggle on close. Tab cycles inside the sheet. Body scroll locks while it's open.
- [ ] **Step 2:** Manual keyboard check at 390 px in the preview (Review Focus #2).
- [ ] **Step 3:** Commit `feat(nav): restyled navigation and full-screen mobile menu`.

### Task 7: Verify and preview

- [ ] **Step 1:** `npx vitest run`, `npx tsc --noEmit`, `npx eslint app components lib tests` and `npm run build` all pass.
- [ ] **Step 2:** Run `next start`. At 1440 / 1280 / 768 / 390 / 360 px:
  - screenshot each width
  - `document.documentElement.scrollWidth === innerWidth`
  - no console errors
  - with reduced motion emulated, all content is visible
- [ ] **Step 3:** Push the branch, then get the Vercel preview URL for the branch.
- [ ] **Step 4:** Run Lighthouse (mobile + desktop) on the preview. Compare against production (SKILLS_ANALYSIS §6) and record the result in `docs/SKILLS_ANALYSIS.md` §7.
- [ ] **Step 5:** Commit `docs: Stage 2 results`.
