# Technical Architecture: Kalirasu Digital Identity 3.0

Status: **proposed** (Stage 1 output). Nothing here is implemented yet.

## 1. Principles
1. **Content first, WebGL second.** Every section renders full text, images and CTAs in server HTML. 3D, GSAP and Lenis are progressive enhancements loaded after first paint.
2. **One source of truth for facts.** `lib/profile.ts`, split into `content/`, feeds both the UI and the AI knowledge base. The AI cannot state anything that isn't in it.
3. **Keep the existing stack.** Next.js 16 App Router, Tailwind 4, R3F, framer-motion and Lenis stay. GSAP is the only significant addition.
4. **One active WebGL canvas at a time.** Scenes pause when off-screen.

## 2. Proposed folder structure
```
app/
  layout.tsx               fonts, metadata, JSON-LD Person schema
  page.tsx                 section composition only
  robots.ts, sitemap.ts    NEW: fixes the 404s
  opengraph-image.tsx      NEW: 1200x630 OG image
  api/chat/route.ts        thin handler, delegates to lib/ai
content/                   NEW: split from lib/profile.ts
  profile.ts  experience.ts  expertise.ts  projects.ts  services.ts  products.ts
lib/
  ai/
    knowledge.ts           builds the grounded system prompt from content/*
    providers/huggingface.ts   OpenAI-compatible fetch to router.huggingface.co/v1
    providers/groq.ts          existing groq-sdk path (fallback)
    index.ts               streamChat(): try HF, fall back to Groq, then 503
    guard.ts               sanitizeMessages, rate limit, language detect (en/ta)
  motion/
    gsap.ts                registers ScrollTrigger once, client only
    presets.ts             shared durations and eases (also used by framer)
    useReducedMotion.ts    single source for every motion system
components/
  design/                  Button, MagneticButton, GlassPanel, SectionShell, Eyebrow, StatCounter
  motion/                  RevealText (stagger), Reveal, CursorLight, Parallax, PinnedSection
  hero/
    Hero.tsx               server-renderable shell: text, CTAs, <img> portrait (LCP)
    HeroScene.tsx          dynamic(ssr:false) R3F: particles, globe, ring, servers, icons
    heroTimeline.ts        GSAP 9-step intro timeline
  sections/                About, Expertise(6 objects), Career(timeline), Projects, Services, Products, Contact
  chat/                    ChatWidget, ChatMessages, SuggestedQuestions, useChat (state)
  three/                   SceneCanvas (shared), Globe, EnergyRing, Particles, ServerRack, IconSprites
```

## 3. Rendering and loading strategy
| Layer | When it loads | Fallback |
|---|---|---|
| HTML text, portrait `<Image priority>`, CTAs | Server HTML | n/a |
| CSS starfield + gradient lighting | CSS | n/a |
| Lenis + GSAP | client, after hydration | native scroll, no pinning |
| Hero R3F scene | `dynamic(ssr:false)` after idle, only if WebGL is available and the device is not low-end | static `hero.webp` composite |
| Robot / other scenes | IntersectionObserver, mounted only near the viewport | static SVG/image |

**Device tiers** (decided once on the client):
- `low` (WebGL unavailable, `saveData`, `deviceMemory ≤ 2`): no canvas.
- `mobile` (`pointer: coarse` or width < 768): small DPR (≤1.5), ≤ 400 particles, no postprocessing, no mouse parallax (gentle gyroscope/scroll parallax instead).
- `desktop`: full scene, DPR ≤ 2, bloom optional.

## 4. Motion system
- **GSAP + ScrollTrigger:**
  - Hero intro timeline.
  - Section entrances.
  - Pinned career timeline with a progress bar.
  - Scroll-driven scene changes (globe rotation and camera dolly mapped to scroll).
- **framer-motion:**
  - Hover, tap and focus micro-interactions.
  - Menus, modal/chat open-close, cards.
  - Magnetic buttons (spring).
- **Lenis:** one instance. `lenis.on('scroll', ScrollTrigger.update)` with `gsap.ticker` driving `lenis.raf`, which removes the separate RAF loop.
- **Reduced motion:** one hook. When it's on:
  - The GSAP timeline jumps to its end state.
  - ScrollTrigger pins are disabled.
  - Particles are static.
  - Lenis is off.
  - Counters show final values.

## 5. AI companion
```
Browser (useChat) --POST /api/chat {messages, lang?}--> route.ts
  -> guard: sanitize, rate limit (in-memory; Upstash optional), detect Tamil
  -> knowledge.ts: system prompt = rules + facts from content/*
  -> providers: HF (HF_TOKEN, HF_MODEL) -> on error/timeout -> Groq (GROQ_API_KEY) -> 503 fallback
  <- text/plain stream
```
- **Secrets:** `HF_TOKEN` and `GROQ_API_KEY` live on the server only and are never prefixed with `NEXT_PUBLIC_`.
- **Grounding rules in the prompt:**
  - Answer only from the provided facts.
  - Say "I don't have that detail, please contact Kalirasu" when a fact is missing.
  - Never invent clients, certifications or numbers.
  - Reply in the user's language (English or Tamil).
- **Model:** set through the `HF_MODEL` env var, so it can change without code edits. Pick a multilingual instruct model available on HF Inference Providers, and test Tamil quality before switching the default.
- **Tests:** unit-test provider fallback order, the Tamil-detection heuristic and prompt grounding (that the prompt contains only content/* facts).

## 6. SEO and accessibility
- `robots.ts`, `sitemap.ts`, JSON-LD `Person` (name, jobTitle, worksFor, sameAs), and a 1200×630 OG image.
- Real numbers in HTML (fixes the zero stats).
- Headings in order (one `h1`), `aria-live="polite"` on chat output, focus trap in the chat dialog, skip link kept.
- All canvases are `aria-hidden`; their meaning is repeated in text.

## 7. Performance budget (targets)
| Metric | Mobile | Desktop |
|---|---|---|
| LCP | < 2.5 s (portrait image) | < 2.0 s |
| JS on initial route (gzip, before 3D) | < 200 KB | < 200 KB |
| 3D chunk (lazy) | < 350 KB gzip | < 450 KB gzip |
| Total image weight above the fold | < 300 KB | < 400 KB |
| CLS | < 0.05 | < 0.05 |
