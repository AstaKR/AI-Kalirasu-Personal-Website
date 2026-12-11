# Stage 2: Design System and Experience Architecture (design)

Date: 2026-12-09 · Status: **awaiting approval** · Branch: `redesign/digital-identity-3`

## Intent
Give the site one premium visual language (brand **Kalirasu K**, tagline **"Beyond IT. Beyond Boundaries."**) so HR and clients feel an immersive personal technology experience in every section, not a generic admin dashboard. At the same time, remove the two mobile performance costs found in Stage 0b: live blur on glass panels, and whole-page client hydration.

## Goals
1. Brief palette as tokens: `#050B18` background, `#0A142E` navy, `#1565FF` blue, `#19B6FF` cyan, `#F5F8FF` white.
2. A fluid type scale, a spacing/section rhythm, and one container width.
3. Reusable components: Button (+ magnetic variant), GlassPanel / GlassTile, Section / SectionHeading / Eyebrow, navigation, a page-intro loading transition, and motion pieces (Reveal, RevealText, CursorLight).
4. Separate desktop and mobile behaviour (see "Device rules").
5. Restyle every existing section with the system. **Content stays exactly the same.**
6. Static sections render on the server; only interactive parts stay client components.

## Non-goals (later stages)
New hero scene, intro sequence and headline copy (Stage 3) · GSAP / ScrollTrigger (Stage 4) · new About / Expertise / Career / Projects content (Stage 5) · AI provider changes (Stage 6).

## Anti-goals
- Looking like an admin dashboard.
- Any drop in accessibility (must stay at 100) or in mobile LCP.
- A loading screen that hides content.
- Inventing any professional facts.

## Constraints
Next.js 16 App Router, Tailwind v4 `@theme` tokens, framer-motion, R3F (no new runtime dependencies in Stage 2). WCAG AA contrast. `prefers-reduced-motion` respected. Nothing merges to `main` or deploys to production before Stage 8. Branch pushes create a Vercel *preview* URL for testing on a real phone.

## Approaches considered
| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | Tailwind v4 tokens + a small in-house React component set | Fits the existing stack; full creative control; no new deps | **Chosen** |
| B | CSS Modules per component | Second styling system next to Tailwind; more files | Rejected |
| C | shadcn/ui or another UI kit | Fast, but reads as a generic SaaS dashboard, which the brief rules out | Rejected |

**Glass on phones** (decided by Kalirasu): **light glass on phones.** Same gradient, border and glow, but no `backdrop-filter`. Real blur only on desktop (wide screen + fine pointer). Big glows use plain radial gradients instead of CSS `blur()` filters on every device.

## Design

### Tokens (`app/globals.css`, `@theme inline`)
| Token | Value | Use |
|---|---|---|
| `--color-bg` | `#050B18` | page background |
| `--color-navy` | `#0A142E` | panels, surfaces |
| `--color-blue` | `#1565FF` | primary actions, light sources |
| `--color-cyan` | `#19B6FF` | accents, focus, holographic detail |
| `--color-snow` | `#F5F8FF` | primary text (named `snow`: Tailwind already uses `white`) |
| `--color-mist` | `#9DB0D3` | secondary text |
| `--color-ok` | `#34D399` | status dots only |

Old names map once: `ink`→`bg`, `panel`→`navy`, `signal`→`blue`, `ice`→`snow`, `cyan`→`cyan` (new value). The old names are then removed.

**Contrast (pinned by a test):**
- snow on bg ≈ 18:1
- mist on bg ≥ 7:1
- cyan on bg ≈ 8.6:1
- snow on blue ≈ 4.6:1 (AA for button text; button text is ≥ 16 px semibold)

### Typography
Sora (display) + Manrope (body), both already loaded. Fluid utilities:
- `text-display`: `clamp(2.75rem, 5vw + 1rem, 6rem)`, weight 800, tracking −0.02em (hero name)
- `text-h2`: `clamp(2rem, 2.5vw + 1rem, 3.5rem)`, weight 700 (section titles)
- `text-h3`: `clamp(1.25rem, 0.6vw + 1rem, 1.5rem)`, weight 600
- body: 1rem → 1.0625rem, line-height 1.65, max 68ch
- `eyebrow`: 0.8125rem, uppercase, tracking 0.2em, cyan

### Spacing and layout
- `.container-x`: max-width 1240 px; padding 20 px (mobile), 32 px (md); extra left padding at xl for the side rail.
- Section rhythm: vertical padding `clamp(5rem, 8vw, 9rem)`.
- One heading pattern per section: Eyebrow → H2 → intro.

### Components (`components/design/`)
- **`Button`** (server-safe): `variant: "primary" | "secondary" | "ghost"`, `size: "md" | "lg"`, optional leading/trailing icon.
  - Renders an `<a>` when `href` is given (external links add `target="_blank" rel="noopener noreferrer"`), otherwise a `<button>`.
  - Minimum height 44 px, visible focus ring (cyan).
- **`MagneticButton`** (client): wraps `Button`. A spring pull toward the cursor (max 8 px), only on fine-pointer devices without reduced motion.
- **`GlassPanel`** / **`GlassTile`** (server-safe): explicit components instead of boolean props (vercel-composition-patterns).
  - `as` prop for semantics (`div | section | article | li`).
  - GlassTile adds hover lift and glow.
  - Blur only on desktop (see Device rules).
- **`Section`**, **`SectionHeading`**, **`Eyebrow`** (server): shared shell (id, rhythm, container) and heading pattern.
- **`AskButton`** (client island): a Button that calls `openChat(question)`, so sections that only need this stay server components.
- **Navigation:**
  - Restyle Navbar and SideRail with the tokens, keeping the icon-pill nav and active-section highlight.
  - The mobile menu becomes a full-screen sheet with staggered links, Esc to close, and focus trapped while open.
  - The tagline appears in the footer and the mobile menu.
- **`PageIntro`** (client, loading transition): a 2 px cyan line sweeps across the top while the page hydrates (≤ 900 ms), then fades. **It never covers or hides content.** Skipped with reduced motion.
- **Motion** (`components/motion/`, client):
  - `Reveal` (moved from `ui.tsx`).
  - `RevealText` (word-by-word stagger with framer; GSAP SplitText replaces it in Stage 4).
  - `CursorLight` (soft cyan light following the cursor; desktop fine pointer only).
  - `useMotionPrefs()`: the single source for `reducedMotion`, `finePointer` and `lite` (a coarse pointer, `deviceMemory ≤ 4` or Save-Data on, the same rule as Lazy3D).

### Device rules
| | Desktop (≥ 768 px and fine pointer) | Mobile / touch |
|---|---|---|
| Glass | gradient + border + `backdrop-filter: blur(14px)` | gradient + border, **no blur** |
| Glows | radial gradients | radial gradients |
| Magnetic buttons, cursor light | on | off |
| Reveal distance | 30 px | 16 px |
| 3D | as Stage 0b | as Stage 0b (SVG robot) |

### Server / client split
- **Server:** About, Experience, Services, Products, Hire, Contact, the Stats shell, and the section headings.
- **Client islands:** Navbar, SideRail, Stats `Counter`, Panels (form + 3D), ChatWidget, Hero (until Stage 3), `AskButton`, the motion components, PageIntro.
- `Reveal` stays a client component and wraps server-rendered children (children pass through as already-rendered content).

## Verification
- **Unit tests (vitest, `renderToStaticMarkup`):**
  - Button renders `<a>` vs `<button>`, external `rel`, and the variant classes.
  - GlassPanel respects `as`.
  - A WCAG contrast test on the token pairs above.
- **Checks:** existing 11 tests, lint, type check and production build pass.
- **Screens:** at 1440 / 1280 / 768 / 390 / 360 px, no horizontal overflow, no console errors, keyboard pass through nav, mobile menu and chat.
- **Lighthouse on the Vercel preview, against production (§6 of SKILLS_ANALYSIS):**
  - Accessibility 100; Best Practices / SEO 100.
  - Mobile LCP ≤ 1.7 s.
  - **Mobile Performance target ≥ 80, measured and reported honestly.**

## Left to the builder
Exact shadow and gradient values, the icon choices, the internal file split inside `components/design/`, and the wording of the visible tagline placement (footer + mobile menu only).

## Calls made by Claude (please check)
- Keep the Sora + Manrope fonts.
- Name the white token `snow`.
- Mute text with `#9DB0D3`.
- 1240 px container.
- The page intro is a top progress line, not a full-screen curtain (protects LCP).
- Branch preview deployments are used for phone testing.
