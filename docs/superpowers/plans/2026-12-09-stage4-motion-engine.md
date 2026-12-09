# Stage 4 Motion Engine Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Build one reusable motion system (GSAP + ScrollTrigger + Lenis on one clock, framer for components), and prove it with a pinned Experience scene on capable desktops.

**Architecture:**
- Pure decision helpers live in `lib/motion.ts` and are unit-tested.
- A small client engine (`components/motion/engine/`) owns Lenis, the scroll lock and lazy ScrollTrigger.
- Visual utilities are CSS-first (hidden states only under `prefers-reduced-motion: no-preference`), with tiny client islands that only add attributes after mount.

**Tech Stack:** Next.js 16 App Router, React 19, Tailwind v4, gsap 3.15 (+ `gsap/ScrollTrigger`), @gsap/react, framer-motion 15, lenis 1.3, vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-09-stage4-motion-engine-design.md` (including "Resolved after the builder check").

## Global Constraints

- Never branch on motion preferences during render. The server markup must be identical for every visitor.
- No effect travels more than 24 px. No loop is faster than 5 s.
- ScrollTrigger never loads on phones or tablets, or under reduced motion or Save-Data.
- All 5 roles stay in the server HTML, exactly once.
- Budgets on the local production build:
  - mobile Performance ≥ 82
  - mobile LCP ≤ 1.8 s
  - mobile TBT ≤ 670 ms
  - CLS 0
  - desktop LCP ≤ 0.5 s
  - Accessibility 100
  - no console errors, with motion on or off
- No merge to `main` and no deploy (Stage 8).

## Review Focus

1. **Resizing across 1024 px or 720 px tall while pinned:** the pin is torn down cleanly. No leftover pin-spacer height, no hidden cards, and the vertical timeline returns.
2. **Nav anchor links clicked before, during and after the pinned range:** each lands on the right section. No jump into the middle of the pin, and no landing short.
3. **Menu or chat opened while Lenis is mid-scroll, then closed:** the page unlocks (the lock counter returns to 0), and `body overflow` is restored.
4. **Tapping a glass tile on a phone:** no lift or glow sticks afterwards.
5. **Reduced motion or no-JS:** every heading word, seam and card is visible at rest.

---

### Task 1: Pure helpers and the scroll engine

**Files:**
- Create: `lib/motion.ts`
- Create: `components/motion/engine/scroll.ts`
- Create: `components/motion/engine/SmoothScroll.tsx`
- Delete: `components/SmoothScroll.tsx`
- Modify: `app/page.tsx` (import path)
- Modify: `components/Navbar.tsx`
- Modify: `components/chat/ChatWidget.tsx`
- Test: `tests/motionEngine.test.ts`

**Interfaces (produces):**
- `sceneIndex(progress: number, count: number): number`: `Math.min(count-1, Math.max(0, Math.floor(progress*count)))`, with NaN → 0.
- `pinLength(count: number, viewportH: number): number`: `(count-1)*0.9*viewportH`.
- `canPin(env: {reducedMotion:boolean; finePointer:boolean; saveData:boolean}, width:number, height:number): boolean`. True only when there is no reduced motion, the pointer is fine, there is no Save-Data, width ≥ 1024 and height ≥ 720.
- `fitsPin(tallestCardPx: number, viewportH: number): boolean`: `tallestCardPx + 88 + 48 <= viewportH`.
- `wordDelays(count: number, step = 0.06, max = 0.8): number[]`: `i*step`, scaled down so the last delay is ≤ max.
- `createLockCounter(onLock: () => void, onUnlock: () => void): { lock(): void; unlock(): void; count(): number }`. `onLock` runs on 0→1 and `onUnlock` on 1→0. `unlock` at 0 is a no-op.
- From `scroll.ts`:
  - `getLenis(): Lenis | null` and `setLenis(l: Lenis | null)`
  - `lockScroll()` and `unlockScroll()`: these stop or start Lenis and set or restore `body.style.overflow`
  - `loadScrollTrigger(): Promise<typeof ScrollTrigger | null>`: registers the plugin once and wires `lenis.on("scroll", ScrollTrigger.update)`
- `SmoothScroll`:
  - Lenis is created as today, skipped under reduced motion, with anchors offset −70.
  - It is driven by `gsap.ticker.add((t) => lenis.raf(t * 1000))` with `gsap.ticker.lagSmoothing(0)`.
  - On cleanup it removes the ticker callback, destroys Lenis and calls `setLenis(null)`.

- [ ] **Step 1: Write the failing tests** in `tests/motionEngine.test.ts`:
  - `sceneIndex(0,5)=0`, `(0.19,5)=0`, `(0.2,5)=1`, `(0.99,5)=4`, `(1,5)=4`, `(-1,5)=0`, `(NaN,5)=0`
  - `pinLength(5,800)=2880`
  - `canPin` truth table:
    - `{false,true,false},1280,800` → true
    - each of reduced, coarse, saveData, `1023×800` and `1280×719` → false
  - `fitsPin(560,700)` → true; `fitsPin(600,700)` → false
  - `wordDelays(3)` → `[0,0.06,0.12]`; the last of `wordDelays(40)` ≤ 0.8 and the array is ascending
  - lock counter: two `lock()` calls then one `unlock()` → `onUnlock` not called and `count()===1`; a second unlock → called once; an extra unlock → still once and count 0
- [ ] **Step 2: Run** `npx vitest run tests/motionEngine.test.ts`. Expected: FAIL (module not found).
- [ ] **Step 3: Implement** `lib/motion.ts`, then `scroll.ts` (using `createLockCounter`), then the engine `SmoothScroll.tsx`, then update the `app/page.tsx` import.
- [ ] **Step 4: Navbar.** Replace the manual `body.style.overflow` save/restore with `lockScroll()` on open and `unlockScroll()` in cleanup.
- [ ] **Step 5: ChatWidget.** While open, call `lockScroll()` only when `matchMedia("(max-width: 639px)").matches`, and unlock on close or unmount. Keep `data-lenis-prevent`.
- [ ] **Step 6: Run** `npx vitest run`, `npx tsc --noEmit` and `npx eslint components lib app tests`. Expected: all pass.
- [ ] **Step 7: Commit:** `feat(motion): shared scroll engine, lock counter and pure motion helpers`.

### Task 2: Text reveals, seams and the magnetic button fix

**Files:**
- Create: `components/motion/useRevealOnce.ts`
- Create: `components/motion/RevealWords.tsx`
- Modify: `components/motion/Reveal.tsx` (use the hook)
- Delete: `components/motion/RevealText.tsx` and its export
- Modify: `components/motion/index.ts`
- Modify: `components/design/Section.tsx`
- Modify: `components/design/MagneticButton.tsx`
- Modify: `app/globals.css`
- Test: `tests/reveal.test.tsx`

**Interfaces:**
- **`useRevealOnce(ref)`:** the existing IntersectionObserver logic from `Reveal`. It sets `data-shown` once, with root margin `-80px` at the bottom.
- **`RevealWords({ text: string; as?: "h2"|"p"; className?: string })`** (client):
  - It renders `<Tag data-reveal-words>`.
  - Inside are word spans `<span class="rw" style="--d:<delay>s">word</span>`, separated by plain text spaces. There is no sr-only copy and no `aria-hidden`.
  - Delays come from `wordDelays`.
- **`SectionHeading`:**
  - When `typeof title === "string"`, it uses `<RevealWords as="h2" text={title} className="text-h2 text-snow" />`.
  - Otherwise it keeps the `h2`, wrapped in `Reveal`.
- **`Section`:** as the first child of `<section>`, it renders `<Reveal className="section-seam-wrap"><span aria-hidden className="section-seam" /></Reveal>`. This is a 1 px gradient line, centred and 60 % wide.
- **CSS:**
  - Under `no-preference`: `[data-reveal-words]:not([data-shown]) .rw{opacity:0;transform:translateY(.35em)}` and `.rw{display:inline-block;transition:opacity .5s, transform .5s;transition-delay:var(--d)}`.
  - The seam: `scaleX(0)` until the parent `[data-shown]`, then a 0.9 s transition to `scaleX(1)`.
  - Add `[data-reveal-words]` and the seam to the noscript rule in `app/layout.tsx`.
- **`MagneticButton`:**
  - It always renders `<motion.span className="inline-flex" style={{x,y}}>`.
  - It passes `onPointerMove` and `onPointerLeave` only when `rich`, so the markup is the same on server and client.

- [ ] **Step 1: Write the failing tests** in `tests/reveal.test.tsx` (use `renderToStaticMarkup`):
  - RevealWords' text content equals the input exactly once. It has no `sr-only` and no `aria-hidden`, and no inline `opacity`.
  - The three words have `--d:0s`, `--d:0.06s` and `--d:0.12s`.
  - `SectionHeading` with a string title renders `data-reveal-words`. With a JSX title it does not.
  - `Section` contains a `section-seam`.
  - `MagneticButton` server markup contains `inline-flex` and the button.
  - The CSS `.rw` hiding rule sits inside a `prefers-reduced-motion: no-preference` block.
  - `RevealText` no longer exists in `components/motion/index.ts`.
- [ ] **Step 2: Run** `npx vitest run tests/reveal.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement** the files above.
- [ ] **Step 4: Run** `npx vitest run`, tsc, eslint and `npm run build`. Expected: all pass, and no existing test breaks (the design tests may need the new `Section` markup).
- [ ] **Step 5: Commit:** `feat(motion): word reveals, section seams, hydration-stable magnetic button`.

### Task 3: Hover glow, floating panels, touch-safe hover

**Files:**
- Create: `components/motion/HoverGlow.tsx`
- Modify: `app/globals.css`
- Modify: `app/page.tsx` (mount `<HoverGlow/>`)
- Modify: `components/sections/hero/HeroPlate.tsx`
- Modify: `components/three/RobotStatic.tsx`
- Modify: `components/sections/Panels.tsx`
- Test: `tests/hoverFloat.test.ts`

**Interfaces:**
- **CSS:**
  - Every `:hover` rule for `.glass-tile`, `.btn-primary`, `.btn-secondary` and `.btn-ghost` moves inside `@media (hover: hover)`.
  - `.floaty` and its keyframes are deleted.
  - `.float-soft` (keyframes `float-soft`: translateY 0 → −6 px, over 7 s, ease-in-out, infinite) applies only inside `@media (prefers-reduced-motion: no-preference) and (hover: hover) and (pointer: fine)`.
  - `.glass-tile::after` / `[data-glow]::after` draw a radial highlight at `var(--mx) var(--my)`, with opacity 0 until `[data-glow-on]`. This is under `(hover: hover)`.
- **`HoverGlow`** (client, returns null):
  - It only runs when `rich`.
  - One `pointermove` listener on `document` finds `closest(".glass-tile,[data-glow]")` and sets `--mx/--my` (px) and `data-glow-on`. It clears the previous element.
  - It is throttled with `requestAnimationFrame`.
  - Its cleanup removes the listener and clears the attribute.
- **Float on inner wrappers:**
  - Hero badges: wrap the badge's inner `glass` div content in `<div className="float-soft" style={{animationDelay}}>`. The outer element keeps `data-hero-step`.
  - `RobotStatic`: `floaty` → `float-soft`.
  - Panels: each top-level glass panel's content goes in a `float-soft` wrapper, with delays of 0 s, 1.2 s and 2.4 s.

- [ ] **Step 1: Write the failing tests** in `tests/hoverFloat.test.ts`, which read `globals.css` and source files as text:
  - No `.glass-tile:hover` or `.btn-*:hover` rule appears outside an `@media (hover: hover)` block. Use a brace-matching helper that returns the enclosing at-rule.
  - `floaty` appears nowhere in `app` or `components`.
  - The `.float-soft` animation rule is inside a block whose condition includes `no-preference`, `hover: hover` and `pointer: fine`.
  - The keyframes travel ≤ 6 px and the duration is ≥ 5 s.
  - `HoverGlow` is mounted in `app/page.tsx`.
- [ ] **Step 2: Run** `npx vitest run tests/hoverFloat.test.ts`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks and build. Expected: all pass.
- [ ] **Step 5: Commit:** `feat(motion): pointer hover glow, desktop-only floating panels, touch-safe hover`.

### Task 4: Pinned Experience scene and scroll depth

**Files:**
- Create: `components/motion/engine/PinnedScene.tsx`
- Create: `components/motion/engine/ScrollDepth.tsx`
- Modify: `components/sections/Experience.tsx`
- Modify: `components/sections/Panels.tsx` (depth on the robot glow)
- Modify: `app/globals.css`
- Test: `tests/pinned.test.tsx`

**Interfaces:**
- **`PinnedScene({ steps, children, labels }: { steps: number; children: ReactNode; labels: string[] })`** (client):
  - **Render:** `<div data-pin-root>` containing:
    - an `aria-hidden` aside with the period `labels` (one `span` per step, carrying `data-step`) and a rail (`.pin-rail` > `.pin-fill`, plus 5 `.pin-dot`)
    - a `data-pin-stage` holding `children`
    - a soft glow `<div data-depth="2">`
  - **Effect** (desktop only):
    - Build the env from `useMotionPrefs()` and `navigator.connection?.saveData`.
    - If `canPin(env, innerWidth, innerHeight)` holds, `await loadScrollTrigger()`. Measure the tallest `[data-pin-stage] > ol > li`. Require `fitsPin`.
    - Mark the inner `[data-reveal]` elements as shown. Set `data-pinned` on the root and `data-active="0"`.
    - Create `ScrollTrigger.create({ trigger: stage wrapper, start: "top 88px", end: "+=" + pinLength(steps, innerHeight), pin: true, scrub: 0.6, onUpdate: s => { set data-active = sceneIndex(s.progress, steps); fill.style.transform = scaleY(progress) } })`.
    - On `ScrollTrigger` `refreshInit`, and on `resize`, re-check the size gate and `fitsPin`. If either fails, tear down.
    - **Teardown:** `trigger.kill(true)`, then remove `data-pinned` and `data-active`.
- **CSS:** only under `@media (min-width:1024px)` and `[data-pinned]`:
  - The stage `ol` becomes `display:grid`, and its `li` items take `grid-area:1/1`, with no alternating margins.
  - `li:not([data-on])` gets `opacity:0; transform:translateY(16px)`. Transitions are 450 ms.
  - The aside label for the active step is visible; the others are at opacity 0.
  - The timeline line from `TimelineProgress` is hidden.
  - `[data-pinned] [data-reveal]` gets `opacity:1; transform:none; transition:none`.
  - `PinnedScene` sets `data-on` on the active `li`. The aside and rail get `display:none` when not `[data-pinned]`.
- **`ScrollDepth`** (client, returns null, mounted once in `page.tsx`):
  - When ScrollTrigger is available (same gate, minus the size check), each `[data-depth]` element gets `gsap.fromTo(el, {y: -d}, {y: d, ease:"none", scrollTrigger:{trigger: el.closest("section"), scrub:true}})`, where d = 8/16/24 for depth 1/2/3.
  - It cleans up on unmount.
  - Mount `data-depth="2"` on the Panels robot radial glow.
- **`Experience`:**
  - It stays a server component.
  - It wraps the `TimelineProgress` block in `<PinnedScene steps={profile.experience.length} labels={profile.experience.map(e=>e.period)}>`.

- [ ] **Step 1: Write the failing tests** in `tests/pinned.test.tsx`:
  - The Experience server markup contains each of the 5 roles exactly once, `data-pin-root`, and the aside with `aria-hidden="true"`.
  - It has no `data-pinned` (that is client-only).
  - The CSS rules that hide inactive cards appear only inside a `min-width: 1024px` block and under `[data-pinned]`.
  - The CSS has the `[data-pinned] [data-reveal]` override.
  - Panels' markup contains `data-depth="2"`.
- [ ] **Step 2: Run** `npx vitest run tests/pinned.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks and build. Expected: all pass.
- [ ] **Step 5: Browser check** on the production build (`portfolio-prod`, port 3100):
  - **At 1440×900:** scrolling through Experience changes `data-active` 0→4, the rail fills, and the period label changes. Nav "Contact" and "Experience" land correctly. Resizing to 900×900 removes `data-pinned` and leaves no spacer.
  - **At 1440×650:** no pin.
  - **At 390×844:** no request to `ScrollTrigger` (check the network), and no overflow.
- [ ] **Step 6: Commit:** `feat(motion): pinned Experience scene and scroll depth on desktop`.

### Task 5: Verify, record, push

- [ ] **Step 1: Lighthouse on the local production build:**
  - mobile ×2 and desktop ×1
  - errors-in-console with `--force-prefers-reduced-motion`, and without it
  - Expected: meets the Global Constraints budgets.
- [ ] **Step 2: Browser checks:**
  - The menu and the phone chat lock the scroll, and the page unlocks after closing.
  - A tile tapped in touch emulation has no stuck hover.
  - Headings reveal word by word.
- [ ] **Step 3: Append `docs/SKILLS_ANALYSIS.md` §9 (Stage 4 results)** with the table and notes, then commit `docs: Stage 4 results`.
- [ ] **Step 4:** After the final review and its fix pass, push `redesign/digital-identity-3`.
