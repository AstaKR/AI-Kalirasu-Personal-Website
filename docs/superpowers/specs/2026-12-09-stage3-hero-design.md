# Stage 3: Cinematic Hero (design)

Date: 2026-12-09 · Status: **awaiting approval** · Branch: `redesign/digital-identity-3` (built on Stage 2)

## Intent
The hero is the first thing HR and clients see, and the brief calls it the highest-priority stage. It should feel like stepping into Kalirasu's technology world: a short cinematic intro, his real portrait in a glowing digital environment, a confident headline, and three clear next steps. It must stay fast. The page must never depend on WebGL, and the portrait must be visible immediately (it is the page's main content for speed scoring).

## Decisions made by Kalirasu
- **Backdrop:** use the current `public/hero.webp` composite. It is his real portrait with servers, a globe and floating cloud/security/database icons already painted in. There is no cut-out portrait for now. All motion is layered on top of this "plate". The layers are built so a cut-out portrait can be dropped in later.
- **Headline:** `I BUILD. I MANAGE. I TRANSFORM TECHNOLOGY.`
- **Subtitle:** `IT Manager | Technology Architect | Founder, LEVELUP SYSTEMS` ("Technology Architect" confirmed by Kalirasu on 2026-12-09).
- **Buttons:** `Explore My World` · `Ask AI Kalirasu` · `Download Resume`.

## Goals
1. A full-viewport hero (`min-height: 100svh` minus the header). On desktop, the image plate is in the left/centre-left column and the text is on the right, so the portrait sits left and the painted globe sits centre-right. On mobile, the image is on top and the text below.
2. A 9-step intro that matches the brief, ≤ 2.6 s total, played by one GSAP timeline:

   | # | Step | Start (s) | How |
   |---|---|---|---|
   | 1 | Dark screen entrance | 0 | A navy veil over the hero, fading from 0.85 to 0 opacity |
   | 2 | Small cyan particles appear | 0.1 | Particle layer fades in |
   | 3 | Environment illuminates | 0.3 | The veil fades out; a radial light layer over the plate goes from 0 to 1 |
   | 4 | Portrait fades in with depth | 0.5 | Plate wrapper animates from scale 1.04 / y 12 px to rest (transform only, never opacity on the image) |
   | 5 | Energy ring forms | 0.9 | SVG ring at the portrait's feet draws in (stroke-dashoffset), then pulses slowly |
   | 6 | Name staggered reveal | 1.1 | "Kalirasu K", letter by letter |
   | 7 | Subtitle and intro | 1.5 | Headline, subtitle and intro line fade up in sequence |
   | 8 | CTA buttons | 1.9 | Three buttons stagger in |
   | 9 | Globe begins slow rotation | 2.2 | An orbit of light (SVG ellipse with travelling dots) starts circling the painted globe and keeps going |

3. **Desktop interaction:** mouse parallax with 3 depth layers (plate, light/ring, particles) and a soft glare on the plate.
4. **Touch interaction:** no hover dependence. On scroll, the plate moves slightly slower than the text (scroll depth). A tap on the plate sends a ripple along the energy ring.
5. **Particles:** a small React Three Fiber point cloud (Drei only where useful) over the hero. It loads after page load and only on the `full` device tier (same rule as Stage 0b/2 `Lazy3D`) and pauses off-screen. Phones and the fallback get a static CSS particle field (the existing `.starfield`).
6. **Static fallback:** with no WebGL, a lite device, reduced motion, or before JS runs, the hero is the full composition at rest: plate, ring, orbit (static) and all text and buttons visible. Nothing in the server HTML starts hidden except the veil, which is decoration.
7. **Intro plays once per browser session** (`sessionStorage`). Later visits in the same session open at rest with the orbit already running. Any scroll, key press or click during the intro jumps it to the end.

## Non-goals
Changes to other sections (Stage 5). GSAP ScrollTrigger across the page (Stage 4). The cut-out portrait swap (when provided). New copy beyond the headline, subtitle and button labels above.

## Anti-goals
- A loading screen that blocks content or delays the portrait (no LCP regression: mobile LCP ≤ 1.8 s on the local production build).
- A second, competing globe.
- Motion for reduced-motion users.
- Invented facts.
- Breaking the page when WebGL fails.

## Constraints
- New runtime dependencies: `gsap` + `@gsap/react` (GSAP's free standard licence, fine for a personal site). No other new dependencies.
- **The hero shell is a server component:** image, text and buttons are in the HTML. Client islands: `HeroIntro` (GSAP timeline), `HeroParallax`, `HeroParticles` (lazy R3F), `AskButton`.
- **The intro must not create hydration mismatches.** Hidden starting states come only from CSS under `html[data-intro="pending"]`, set by an inline head script (see Resolved #5), never from the React render. Reduced motion skips the timeline entirely.
- The plate's overlay positions (ring, orbit, light) use percentage coordinates inside the image's fixed 1672×941 aspect box, so they stay aligned at every width.
- Accessibility: one `h1` ("Kalirasu K"); the headline is a `p`. All buttons ≥ 44 px. The orbit and particles are `aria-hidden`. The intro never steals focus.
- The `profile` data gets `heroHeadline` and `heroSubtitle` fields. Person JSON-LD keeps `jobTitle: "IT Manager"`.

## Approaches considered
| | Approach | Trade-off | Decision |
|---|---|---|---|
| A | Server-rendered hero + SVG/CSS overlays on the image plate + GSAP timeline + small lazy R3F particle layer on desktop | Portrait paints instantly; 3D adds depth without carrying the hero; works without WebGL | **Chosen** |
| B | Whole hero as an R3F scene with the image as a textured plane | Real camera depth, but the portrait waits for WebGL (slow LCP, blank without WebGL) | Rejected |
| C | CSS/SVG only, no WebGL | Lightest, but the brief asks for R3F/Three.js depth | Rejected |

## Verification
- **Unit tests:**
  - `heroIntroSteps()` returns the 9 steps in order with start times ≤ 2.6 s.
  - The hero server markup contains the h1, the headline, the subtitle, three buttons (resume link has `download`) and no `opacity:0` inline styles.
  - The session "intro already played" helper works.
- **Browser checks:**
  - Intro plays once, and a skip on input jumps to the end.
  - Reduced motion gives no animation and no console errors (Lighthouse `errors-in-console` with `--force-prefers-reduced-motion`).
  - No horizontal overflow at 360/390/768/1280/1440.
  - Ring and orbit stay aligned at each width.
- **Lighthouse** (local production build): mobile Performance ≥ 80 (Stage 2 measured 79–86), mobile LCP ≤ 1.8 s, Accessibility 100.

## Left to the builder
Exact easing, colours within the tokens, particle count (≤ 600 desktop), ring/orbit geometry and percentages, ripple styling, and which Drei helpers (if any).

## Resolved after the builder check (Claude's calls)
1. **Plate geometry.** Measured from `hero.webp` (percent of the 1672×941 box):
   - The portrait occupies x ≈ 10–55 % and is cropped at the forearms. There are no visible feet; the painted base rings sit around (33 %, 88 %).
   - The painted globe is a clean circle centred near (67.5 %, 33 %), radius ≈ 17 % of the width. The icon tiles overlap its lower half.
   - The **energy ring** is an SVG ellipse centred (33 %, 88 %), rx ≈ 30 % W, ry ≈ 8 % H, drawn over the painted rings (its "behind" half is masked by a gradient, so it reads as wrapping the portrait).
   - The **orbit** is a tilted ellipse around the globe centre, rx ≈ 21 % W, ry ≈ 8 % H, rotated −12°. Travelling dots on it give the rotation feel.
2. **Layout.**
   - Desktop grid is `1.3fr / 0.7fr` (plate left, text right). The plate keeps its 16:9 box and is vertically centred.
   - The extra height of the 100svh hero is the "environment": starfield, particles and a deep radial light fill the whole hero behind the plate.
   - The plate is never cropped, so the percentages always hold. `sizes="(min-width:1024px) 62vw, 100vw"`.
   - The three fact badges stay in plate coordinates at the top-left, bottom-right and left edge, clear of the ring and orbit.
3. **GSAP fully replaces framer-motion inside the hero.** The site-wide `PageIntro` line is **removed**, because the hero intro is now the loading transition. Reduced-motion and device tier come from the existing `useMotionPrefs` / `getMotionPrefs`.
4. **Particles are a standalone `HeroParticles`.** WebGL and tier detection move out of `Lazy3D` into a shared `components/three/capability.ts`, used by both. Particles render only on the `full` tier. The Stage 2 globe lives in the Panels section, not the hero, so there is only one globe in the hero.
5. **No flash, no hydration mismatch, no-JS safe.**
   - A tiny inline script in `<head>` sets `<html data-intro="pending">` only when JS runs, motion is allowed and the intro hasn't played this session.
   - CSS hides the step elements and shows the veil **only** under `[data-intro="pending"]`.
   - GSAP plays the timeline, then sets `data-intro="done"`.
   - No-JS visitors and reduced-motion users never get the attribute, so they see the hero at rest.
   - A CSS failsafe reveals everything after 4 s if JS never finishes.
   - The image is never hidden, so LCP is unaffected.
   - `<html>` gets `suppressHydrationWarning`, scoped to that one attribute.
6. The navigation is unchanged.
7. `Hero` is a plain (non-async) server component, so the markup test uses `renderToStaticMarkup`.

## Calls made by Claude (please check)
- Image left / text right on desktop. This is a layout swap from today, so the portrait reads first.
- "Explore My World" scrolls to About.
- The three verified fact badges stay (14 hospital branches, Sophos firewall + VPN, Synology NAS backup), along with the "Open to full-time, part-time and freelance work" line.
- The intro plays once per session and can be skipped by any input.
- The existing intro sentence ("Leading IT operations, infrastructure, security and digital systems across multi-location healthcare and retail environments.") is kept as the introduction line.
