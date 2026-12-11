# Technical audit

Date: 2026-12-11 · `main` (93d0319) · Severity and effort scales: see [WEBSITE_AUDIT.md](WEBSITE_AUDIT.md).

## 1. Stack

| Part | Version / detail |
|---|---|
| Framework | Next.js 16.5.1 App Router, Turbopack, `cacheComponents: true` (no `runtime`/`dynamicParams` segment config allowed) |
| UI | React 19.3.1, Tailwind v4, lucide-react 1.89 |
| Motion | gsap 3.15 + @gsap/react, framer-motion 15, lenis 1.3 |
| 3D | three 0.187, @react-three/fiber 9.8, @react-three/drei 10.7 |
| AI | groq-sdk 1.6; Hugging Face via fetch; `server-only` guard |
| Other | @vercel/analytics 2.0 (rendered only on Vercel) |
| Dev | TypeScript, ESLint (next config), Vitest 285 tests in 44 files |

## 2. Structure

```
app/            layout, page, services/[slug], api/chat, robots, sitemap      (298 lines)
components/
  sections/     Hero, Stats, About, SkillObjects, Experience, Projects, Cards, Products, Hire, Panels
  chat/         ChatWidget, ChatPanel, ProjectEnquiry, useChat, chatState, suggestions, launcher
  twin/         talking fox: useTwin (319 lines), TwinStage, Fox3D, sentences, voice
  robot/        PageRobot, RobotScene, robotMotion, RobotDock (wide screens only)
  three/        ParticleField, NetworkGlobe, Robot3D, Lazy3D
  motion/       Reveal, RevealText, CursorLight, SmoothScroll (Lenis), MotionProvider
  design/       Button, MagneticButton, GlassPanel, Section, AskButton
lib/            profile, projects, seo, jsonld, social, siteMeta, chatSections, plainText, ai/*
tests/          44 files
```

**Assessment:**
- The structure is clean and modular.
- Content has one source of truth that feeds the page, SEO and the AI.
- The secret boundary is enforced by tests (`tests/aiProviders.test.ts`, "secret boundary").
- **Recommendation: do not restructure into `src/`.**

## 3. AI assistant

| Aspect | Implementation | Evidence |
|---|---|---|
| Endpoint | `POST /api/chat`, streaming text | `app/api/chat/route.ts` |
| Providers | `CHAT_PROVIDER_ORDER` default `hf,groq`; per-provider 15-min cool-down on 429 | `lib/ai/config.ts`, `lib/ai/index.ts:17–22` |
| Grounding | Facts built from `lib/profile.ts` + `lib/projects.ts` (+ social links); rules forbid inventing, require third person, refuse prices | `lib/ai/knowledge.ts:69–86` |
| Input limits | 1,000 chars per message, last 10 messages, user/assistant roles only, 2,000-char answers kept | `lib/ai/guard.ts:5–22` |
| Output limit | 1,200 tokens (gpt-oss), 600 (qwen) | `lib/ai/providers/groq.ts:6–8` |
| Abuse | 20 requests / 10 min per IP; daily cap (`CHAT_DAILY_CAP`, default 300) | `app/api/chat/route.ts:14`, `lib/ai/guard.ts:40` |
| Client | Section-aware (allow-listed names), markdown stripped before display/speech, project form (nothing stored) | `lib/chatSections.ts`, `lib/plainText.ts`, `components/chat/ProjectEnquiry.tsx` |
| Live status | Groq working (English, Tamil, refusal of unknown facts verified today); HF path never tested live | Live checks 2026-12-11 |

## 4. Issues

| ID | Severity | Issue | Evidence | File path | Recommended solution | Effort |
|---|---|---|---|---|---|---|
| T1 | High | **Three animation systems** doing overlapping jobs; they share one 131 KB (gzip) chunk that every visitor downloads | framer-motion in 7 files (ChatPanel, ChatWidget, MagneticButton, MotionProvider, Navbar, Counter, TimelineProgress); GSAP in 5; Lenis in 2. Chunk `06l9avc-8cyr5.js` contains framer + gsap + lenis | listed files; `package.json` | Move the 7 framer-motion uses to GSAP or CSS transitions; remove `framer-motion` | M |
| T2 | High | **Groq API key was pasted into chat** earlier in this project | Conversation history (key not in code; repository scan shows no secrets in `.next/static`) | Vercel settings, `.env.local` | Confirm it was rotated: new key in Vercel, then redeploy, then delete the old key at console.groq.com | S (your action) |
| T3 | Medium | **Rate limit is per server instance**, held in memory, so it resets on cold starts and isn't shared across Vercel instances | `new Map` at `lib/ai/guard.ts:26`; limiter created at `app/api/chat/route.ts:14` | same | Use a shared store (Upstash Redis free tier via `@upstash/ratelimit`, or Vercel KV). Keep the daily cap as a backstop | S–M |
| T4 | Low | **Content-Security-Policy covers only framing** | `next.config.ts:14` sets `frame-ancestors 'none'` only | `next.config.ts` | Add a `Content-Security-Policy-Report-Only` with `script-src 'self'` + hashes for the two inline scripts (intro boot, JSON-LD) first; enforce after a week without reports. A full nonce CSP would make pages dynamic, so avoid it | M |
| T5 | Low | **Unknown service URLs return 200** (with `noindex`) instead of 404 | `dynamicParams = false` is rejected by `cacheComponents`; noted in `docs/FINAL_QA_REPORT.md` | `app/services/[slug]/page.tsx` | Return 404 from `proxy.ts` (Next 16 middleware) for slugs not in `servicePages()` | S |
| T6 | Medium | **No real-browser tests.** All 285 tests run in Node; layout, 3D fallback, chat flow and focus behaviour were only checked by hand | `vitest` node environment; no Playwright config | `tests/`, `package.json` | Add a small Playwright suite (home loads, nav, chat open/close/focus, project form link, no sideways scroll at 360 px, WebGL-off fallback) run against Vercel preview URLs | M |
| T7 | Low | **Hugging Face provider never tested live**; it is first in the default order | `CHAT_PROVIDER_ORDER` default `hf,groq` (`lib/ai/config.ts`); only `GROQ_API_KEY` is set in Vercel | `lib/ai/config.ts` | Either test HF with a token or set `CHAT_PROVIDER_ORDER=groq` explicitly so the order matches reality | S |
| T8 | Low | **Large hook**: `useTwin.ts` mixes speech, lip-sync and state | 319 lines | `components/twin/useTwin.ts` | Split speech queue and lip-sync into small modules when next touched; not urgent | S |
| T9 | Low | **Unknown fact claims can still slip through the model** (e.g. "already being used") even with rules | Live answer 2026-12-11 | `lib/ai/knowledge.ts`, content files | Write content so overstatement isn't possible (C1 in UI/UX audit), and add a rule: "describe status exactly as written (Live, In Development)" | S |

## 5. Security snapshot

| Check | Status |
|---|---|
| Secrets only on server | ✅ `server-only` imports; test asserts only the chat route imports `lib/ai`; no secrets in built static files |
| Security headers | ✅ nosniff, X-Frame-Options DENY, frame-ancestors, Referrer-Policy, Permissions-Policy (mic self only) |
| Input validation | ✅ size/role/history limits; bad JSON → 400; GET → 405 |
| Prompt injection | 🟡 System prompt rules + section allow-list; user cannot set system role. No model is fully injection-proof; answers are limited to the facts block |
| Personal data | ✅ No database; project form only builds a WhatsApp/email message; chat kept in session storage only |
| External links | ✅ `rel="noopener noreferrer"`; social links domain-checked (`lib/social.ts`) |
| Open | T2 (key rotation), T3 (shared rate limit), T4 (CSP) |
