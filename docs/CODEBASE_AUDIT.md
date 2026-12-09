# Codebase Audit: Kalirasu Digital Identity 3.0 (Stage 1)

Date: 2026-12-09
Repository: `AstaKR/AI-Kalirasu-Personal-Website`, branch `main`, commit `f8d4430`
Live site: https://ai-kalirasu-personal-website.vercel.app/
Scope: read-only audit. No application code was changed.

---

## 1. Stack inventory

| Area | What is in the repo |
|---|---|
| Framework | **Next.js 16.5.1** (App Router, Turbopack). This is not Vite. `cacheComponents: true` and `partialPrefetching: true` are on in `next.config.ts`. |
| React / TS | React 19.3.1, TypeScript 5.9.3 (strict) |
| Styling | Tailwind CSS 4.3.3, with tokens in `app/globals.css` via `@theme inline`. There is no `tailwind.config` file (Tailwind v4 style). |
| 3D | three 0.187, @react-three/fiber 9.8.2, @react-three/drei 10.7.9 |
| Motion | framer-motion 15.0.2 (this is "Motion for React"), lenis 1.3.30. **GSAP is not installed.** |
| Icons | lucide-react |
| AI | groq-sdk 1.6.0. **There is no Hugging Face integration.** |
| Tests | vitest 5.1.2, with 8 tests in `tests/chat.test.ts` (all pass) |
| Lint | ESLint 10 + eslint-config-next 16.5.1. This gives harmless peer warnings, because some plugins list support only up to ESLint 9. |
| Hosting | Vercel. There is no `vercel.json`; Vercel's zero-config Next.js detection is used. |

### Source map (2,110 lines total)
```
app/layout.tsx          fonts (Manrope + Sora), metadata, OG/Twitter tags
app/page.tsx            section order: Hero, Stats, Panels, About, Experience, Services, Products, Hire, Contact
app/api/chat/route.ts   POST streaming chat (Groq), rate limit, input checks
app/globals.css         tokens + .holo/.glass/.btn-glow/.btn-ghost/... utilities
lib/profile.ts          ALL site content (single source of truth)
lib/chat.ts             system prompt builder, message sanitiser, rate limiter
components/Navbar, SideRail, SmoothScroll, nav.ts (openChat event bus, active-section hook), icons, ui (Reveal, SectionHeading, TiltCard)
components/sections/    Hero, Stats, Panels (Expertise/Ask/Ops), About, Experience, Cards(Services), Products, Hire(+Contact)
components/three/       Robot3D, NetworkGlobe, Lazy3D (WebGL detection + dynamic import)
components/chat/ChatWidget.tsx
public/                 hero.webp (244 KB), avatar.webp (14 KB), resume PDF (118 KB)
```

### Environment variables
| Name | Where it is used | Status |
|---|---|---|
| `GROQ_API_KEY` | `app/api/chat/route.ts` (server only) | **Not set on Vercel**, so the chat returns 503 |
| `GROQ_MODEL` | optional, default `llama-3.3-70b-versatile` | optional |
| `VERCEL_PROJECT_PRODUCTION_URL` | `app/layout.tsx` metadataBase | set automatically by Vercel |

No secret is referenced in client code. `.env*` is git-ignored (except `.env.example`).

---

## 2. Live site vs source

The live site matches commit `f8d4430` (same hero, sections and metadata).

| Check | Result |
|---|---|
| Page loads, no console errors | Pass |
| Hero image, avatar, resume PDF, favicon | All return HTTP 200 |
| OG / Twitter metadata | Present and correct |
| `/robots.txt` | **404** |
| `/sitemap.xml` | **404** |
| `POST /api/chat` | **503**: "The AI assistant isn't switched on yet…" (the friendly fallback works, but the key is missing) |
| Stats in server HTML | **`0+`, `0`, `0+`, `0%+`** (see §3) |
| Stats after scrolling into view in a browser | `10+ / 14 / 85+ / 99%+` (correct) |

---

## 3. Known issue: experience metrics show zero

**Root cause:** `components/sections/Stats.tsx`, `Counter`:
```tsx
const [n, setN] = useState(reduce ? value : 0);   // SSR: reduce is null, so 0
useEffect(() => { if (!inView || reduce) return; animate(0, value, …) }, …)
```
- On the server, `useReducedMotion()` returns `null`, so the HTML always ships `0`.
- The real number appears only after JavaScript hydrates **and** the stats bar enters the viewport.

**Who sees zeros:**
- Google and other crawlers that don't scroll.
- Link-preview bots.
- Screen readers that read the page before scrolling.
- Visitors on slow or failed JavaScript.
- Anyone who screenshots the first viewport on a tall screen before the counter fires.

The profile data itself is correct (`lib/profile.ts` lines 39–42).

**Recommended fix (Stage 4, animated statistics):**
- Render the real value in the HTML.
- Animate on the client only by counting up from a lower number once in view, using a visual-only `aria-hidden` span plus a `sr-only` real value. Or animate opacity/scale instead of the digits.
- The value must never be 0 in markup.

---

## 4. Findings

### 4.1 Working
- Content model: `lib/profile.ts` is a clean single source of truth for UI and AI prompt.
- Chat backend:
  - Server-side key, streaming, input sanitising (1,000 chars, 10-message history), 400/429/503 handling.
  - Unit tested.
- Chat UI:
  - Streaming, Esc to close, `role="dialog"`, a WhatsApp fallback on error.
  - Can be opened from anywhere via the `open-chat` event.
- 3D:
  - Lazy-loaded with `ssr:false`.
  - WebGL detection with a static fallback.
  - Seeded PRNG, so rendering stays pure.
- Accessibility basics:
  - Skip link, `:focus-visible` rings, reduced-motion CSS and Lenis opt-out, icons `aria-hidden`.
  - Alt text on images, 44px targets.
- Responsive: no horizontal overflow at 375 px. Hero is image-first on mobile.
- Contact: WhatsApp and `mailto:` links are built from `profile.contact`. The resume PDF downloads.
- Build, lint, tsc and tests are all clean.

### 4.2 Broken or not working in production
1. **Stats render 0 in HTML** (see §3).
2. **AI chat is off in production** because `GROQ_API_KEY` is not set on Vercel.
3. **No `robots.txt` or `sitemap.xml`.**

### 4.3 Needs redesign (against the Digital Identity 3.0 brief)
| Area | Today | Brief asks for |
|---|---|---|
| Hero | Static composite image with a framer tilt + badges | Fullscreen cinematic R3F scene, 9-step GSAP intro, energy ring, globe, parallax |
| Headline | "Kalirasu K / IT Manager / Healthcare & Multi-Site IT Infrastructure" | "I BUILD. I MANAGE. I TRANSFORM TECHNOLOGY." + new subtitle + 3 CTAs (adds Download Resume) |
| Palette | cyan `#22e1ff`, signal `#1d7cf2`, ink `#030a1a` | `#050B18 / #0A142E / #1565FF / #19B6FF / #F5F8FF` |
| Tagline | none | "Beyond IT. Beyond Boundaries." |
| Expertise | flat tile grid inside a panel | six interactive skill objects |
| Career | static list | scroll-driven pinned timeline |
| Projects | three product cards (ASTA only) | seven case-study showcases (challenge / solution / stack / outcomes) |
| Motion | framer-motion `Reveal` only | GSAP + ScrollTrigger storytelling, magnetic CTAs, cursor light |
| AI | Groq only, English | Hugging Face (Groq fallback), English + Tamil, suggested questions |

### 4.4 Reusable as-is
`lib/profile.ts` (to be extended), `lib/chat.ts` + tests, `app/api/chat/route.ts` (becomes a provider-agnostic endpoint), `ChatWidget` streaming logic, the `openChat` event bus, `useActiveSection`, `Lazy3D` WebGL detection pattern, `NetworkGlobe` (basis for the hero globe), `SmoothScroll` (needs GSAP wiring), fonts, `hero.webp` as the static fallback / poster.

### 4.5 Dependencies to add (proposed, Stage 2+)
| Package | Why |
|---|---|
| `gsap` (+ `@gsap/react` for `useGSAP`) | Intro timeline, ScrollTrigger pinning. All GSAP plugins are free for commercial use. |
| `@huggingface/inference` **or** plain `fetch` to the OpenAI-compatible `https://router.huggingface.co/v1` | Hugging Face Inference Providers. I recommend plain `fetch`, which needs no new dependency and streams the same way. |
| *(maybe)* `@react-three/postprocessing` | Bloom for the energy ring and globe. Desktop only, and only if it stays within the performance budget. |

### 4.6 Dependencies NOT to change
`next`, `react`, `react-dom` (just upgraded, and `cacheComponents` depends on them), `three` / `@react-three/*` (versions are matched to each other), `tailwindcss` 4, `framer-motion` (keep it; don't migrate to the `motion` package name in the same project), `lenis`, `groq-sdk` (kept as the fallback provider), `vitest`.

*Optional:* pin `eslint` to `^9` to silence peer warnings. This is cosmetic only.

### 4.7 Performance risks
1. **Two WebGL canvases already** (Robot3D + NetworkGlobe). Adding a hero scene makes three. Use **one shared canvas or at most one active canvas** at a time; pause off-screen scenes (`frameloop="demand"` / IntersectionObserver).
2. three.js is roughly 600 KB+ unminified. It must stay dynamically imported, and the hero must render text and portrait **before** WebGL loads, or LCP suffers.
3. GSAP + framer-motion + Lenis together risk competing scroll handlers. Lenis must drive `ScrollTrigger.update`, with a single RAF loop.
4. Postprocessing (bloom) is expensive on mobile GPUs. Desktop only.
5. Large videos or GLBs: none exist yet. Any new ones need posters, compression (Draco/Meshopt, KTX2) and section-specific loading.
6. In-memory rate limiter: on Vercel each serverless instance has its own counter, so the limit is per instance, not global. This is acceptable for a portfolio. For a true global limit use Vercel KV / Upstash.

---

## 5. Content constraints (verified facts only)

These facts exist in `lib/profile.ts` and the resume, and can be used:
- Deepam Hospitals, IT Manager, Jul 2026 – present, 14 branches, Dr.hms HMS, Sophos firewall + site-to-site VPN, Synology NAS
- LevelUp Systems, Founder, 2026 – present: ASTA Desk (live SaaS; React, Node.js, PostgreSQL), ASTA One (in development), ASTA AI Translator (in development)
- OTTO Clothing, May 2019 – Jun 2026, 85+ retail stores
- SINX Technology, Dec 2018 – Apr 2019; Kalasalingam Institute of Technology, 2013 – 2017
- Stats: 10+ years, 14 branches, 85+ stores, 99%+ availability

**Missing, and must come from Kalirasu.** Without these, the Stage 5 showcases will show only verified fields and leave the rest out:
- For each of the 7 projects: challenge, solution, tech stack details, and **outcomes he can verify**
- Screenshots of ASTA Desk / ASTA One / ASTA AI Translator
- Whether "Technology Architect" is a title he wants to claim publicly (it is in the requested subtitle)
- A **real portrait with the background removed** (transparent PNG/WebP). The current `hero.webp` is a flat composite (his photo already merged with servers and a globe), so it can't be split into a separate depth layer for the "portrait fades in, energy ring behind" sequence.
- Tamil copy review for the AI greeting and suggested questions
