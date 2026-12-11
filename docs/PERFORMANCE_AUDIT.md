# Performance audit

Date: 2026-12-11 · Live site, Lighthouse 13.8 (headless Chrome, default mobile throttling / desktop preset)
· Bundle measured from the production build of `main` (93d0319) · Scales: see [WEBSITE_AUDIT.md](WEBSITE_AUDIT.md).

## 1. Measurements (live)

| Metric | Mobile | Desktop | Target |
|---|---|---|---|
| Performance score | **66** | **62** | 85+ mobile, 90+ desktop |
| First Contentful Paint | 1.7 s | 0.4 s | ✅ |
| Largest Contentful Paint | 2.4 s | 0.6 s | ✅ (< 2.5 s) |
| **Total Blocking Time** | **2,270 ms** | **1,570 ms** | < 300 ms |
| Cumulative Layout Shift | 0 | 0 | ✅ |
| Page weight | 417 KiB | — | ✅ |
| JS start-up time | 3.0 s | 4.8 s | < 1.5 s |
| Unused JS (estimated) | — | 191 KiB | — |

Mobile main-thread breakdown:
- script evaluation 2.9 s
- other 2.6 s
- style and layout 1.5 s
- rendering 0.5 s

Longest single tasks: 1.2 s (not attributable), 0.59 s (Next runtime), 0.54 s (app chunk).

**Reading:** the page *appears* fast (good FCP/LCP, no layout shift) but is **slow to respond**. Too
much JavaScript and style work runs at start-up. That is what the score penalises, and what a
hospital manager on an office laptop feels as lag on the first click or scroll.

## 2. Bundle (production build)

| Item | Size (gzip) | Loaded |
|---|---|---|
| Initial JS on `/` | **316 KB** | Every visit |
| ↳ animation chunk (framer-motion + GSAP + Lenis) | 131 KB | Every visit |
| ↳ React/Next runtime chunks | ~120 KB | Every visit |
| three.js + R3F chunk | 242 KB | Lazily (after first interaction, capable devices) ✅ |
| Home HTML | 194 KB raw | Every visit |
| `hero.webp` (LCP image) | 250 KB | Every visit, `preload` + `sizes` ✅ |
| `robot.glb` | 215 KB | Only on screens ≥ 1280 px ✅ |
| `fox.glb` | 95 KB | Only when the chat opens ✅ |

## 3. Issues

| ID | Severity | Issue | Evidence | File path | Recommended solution | Effort |
|---|---|---|---|---|---|---|
| P1 | High | **High Total Blocking Time** (2,270 ms mobile, 1,570 ms desktop) | Lighthouse live; script evaluation 2.9 s, style/layout 1.5 s | site-wide | Fix P2–P5 together; re-measure after each step on a Vercel preview | M (sum of below) |
| P2 | High | **Duplicate animation libraries in the initial bundle** | 131 KB gzip chunk with framer-motion + GSAP + Lenis; framer-motion used in 7 files | `components/chat/ChatPanel.tsx`, `ChatWidget.tsx`, `components/design/MagneticButton.tsx`, `components/motion/MotionProvider.tsx`, `components/Navbar.tsx`, `components/sections/Counter.tsx`, `TimelineProgress.tsx` | Remove framer-motion (CSS transitions for chat/nav/buttons, GSAP for counter/timeline). Load ScrollTrigger-driven section effects after first paint | M |
| P3 | Medium | **Expensive styling: 30 frosted-glass panels and large blurred gradients** add style/layout and paint cost, worst on low-end GPUs | `backdrop-filter: blur(14px)` at `app/globals.css:141`, 30 `glass` uses; full-width radial gradients (e.g. `components/sections/Hire.tsx` footer glow) | `app/globals.css`, `components/design/*` | Glass only on overlays (nav, chat); solid translucent fills elsewhere (same look, no blur). Ties in with UI/UX U1 | S–M |
| P4 | Medium | **Five separate WebGL scenes** (each with its own context, render loop and memory) | `<Canvas>` in `RobotScene.tsx`, `NetworkGlobe.tsx`, `ParticleField.tsx`, `Robot3D.tsx`, `Fox3D.tsx`; panel globe and robot at `components/sections/Panels.tsx:42,100` | `components/three/*`, `components/robot/*` | Keep hero particles, the page robot (wide screens) and the fox (chat). Replace the two decorative panel scenes with SVG/CSS animations. Pause off-screen scenes (`frameloop="demand"`) | M |
| P5 | Medium | **Hydration work for a mostly static page.** Many sections are client components for small effects (reveals, counters) | 194 KB HTML with a large RSC payload; 14 motion components | `components/motion/*`, `components/sections/*` | Keep sections as server components; put effects in small client islands or CSS (`animation-timeline: view()` with a fallback) | M |
| P6 | Low | **Lenis smooth scrolling runs a frame loop** on every page | `new Lenis(...)` at `components/motion/engine/SmoothScroll.tsx:12` | same | Enable only for mouse-wheel desktops and not with reduced motion; native scroll on touch | S |
| P7 | ~~Low~~ Not an issue | ~~Hero image 250 KB~~. **Corrected:** Vercel's image service already resizes it; phones download a 38 KB WebP (`/_next/image?url=/hero.webp&w=750`) | Lighthouse network log | — | None needed | — |

## 4. Expected result

Removing framer-motion, cutting glass and the two panel scenes, and lazy-loading effects should take
mobile TBT well under 1 s and the performance score into the **80s**. That is an estimate, to be
confirmed by measurement on a Vercel preview before going live.
