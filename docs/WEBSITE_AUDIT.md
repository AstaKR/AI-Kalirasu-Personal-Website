# Website audit: summary and recommended architecture

Date: 2026-12-11 · Scope: repository `site/` on `main` (commit 93d0319) and the live site
https://ai-kalirasu-personal-website.vercel.app · **Audit only: no code, packages or deployments changed.**
The earlier blueprint comparison (same date) is kept in git history (commit d3c57c1).

Detailed reports:
- [UI_UX_AUDIT.md](UI_UX_AUDIT.md): design, content, accessibility
- [TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md): architecture, code, AI, security
- [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md): speed, bundle, 3D
- [IMPLEMENTATION_ROADMAP.md](IMPLEMENTATION_ROADMAP.md): phased plan

**Severity:** Critical (breaks the site or exposes data) · High (hurts hiring/sales or speed noticeably) ·
Medium · Low.
**Effort:** S (½ day or less) · M (1–2 days) · L (3+ days or needs your content).

## 1. Verdict

The site is already a working cinematic 3D portfolio, not a starting point. It has:
- real-portrait hero, 3D particles, a robot and a talking AI fox
- GSAP scroll motion and reduced-motion support
- 6 service pages, full SEO and a secured AI chat
- 285 automated tests

Lighthouse on the live site scores **100** for accessibility, best practices and SEO.

What holds it back is **not a lack of effects**. It is:
1. **Proof:** no case studies, screenshots or diagrams of real work.
2. **Speed:** performance score 66 (mobile) and 62 (desktop). Pages are slow to respond because of
   heavy script work at start-up (2.3 s of blocked time on mobile).
3. **Visual noise:** too much glow and glass, so nothing stands out.
4. **A few unverified facts.**

**Recommendation:** "AAA cinematic" should mean *fewer, better* moments: one strong hero, smooth
scrolling, real proof. Do not add more 3D. Do not rebuild.

## 2. Existing architecture (what is there)

| Layer | Current implementation | Reuse? |
|---|---|---|
| Framework | Next.js 16.5.1 (App Router, Turbopack, `cacheComponents`), React 19.3, TypeScript strict | ✅ Keep |
| Styling | Tailwind v4, tokens in `app/globals.css` (navy `#050B18`/`#0A142E`, blue `#1565FF`, cyan `#19B6FF`); 30 `glass` panels with `backdrop-filter: blur(14px)` | ✅ Keep tokens, reduce glass |
| Motion | GSAP + ScrollTrigger (5 files), framer-motion (7 files), Lenis smooth scroll (2 files) | 🟡 Consolidate to GSAP + CSS |
| 3D | three + R3F + drei: 5 separate `<Canvas>` scenes (particles, globe, panel robot, page robot, fox), all lazy-loaded | 🟡 Keep, fewer scenes |
| Content | `lib/profile.ts` (246 lines), `lib/projects.ts` (135 lines): single source for page, SEO and AI | ✅ Keep, add `lib/caseStudies.ts` |
| Pages | `/` (one long page, 9 sections), `/services/[slug]` (6 static pages), `/api/chat`, `robots.txt`, `sitemap.xml` | ✅ Add `/work/[slug]` |
| AI | `/api/chat` → `lib/ai` (Hugging Face then Groq), knowledge built from content files, streaming, voice, Tamil, 3D fox, section-aware, project form | ✅ Keep |
| SEO | Metadata, OG image, canonical, sitemap (8 URLs), Person + ProfessionalService + Service + Breadcrumb JSON-LD | ✅ Keep |
| Security | Security headers, secrets server-only (tested), input limits, rate limit, daily cap | 🟡 Shared rate-limit store, fuller CSP |
| Tests | 44 test files, 2,842 lines, Vitest (unit and markup) | 🟡 Add browser end-to-end tests |
| Deploy | Vercel. `main` deploys production, env vars set in Vercel | ✅ Keep; use preview deployments |

Code size: app 298 lines, components ~5,400, lib ~1,190.

## 3. Feature inventory

| Area | Features | Status |
|---|---|---|
| Hero | Real portrait, 3 floating fact chips, animated headline, particles (after first interaction, capable devices), 3 CTAs | Working |
| Key numbers | 4 count-up stats (99%+ labelled OTTO retail) | Working |
| About / expertise | 6 interactive expertise areas, operations panel with 3D globe and robot | Working |
| Career | Scroll-driven timeline, 5 roles | Working |
| Projects | 4 infrastructure + 3 product summaries in a switcher; **no screenshots** (`lib/projects.ts:26` field unused) | Partly done |
| Services | 6 cards + 6 SEO pages with WhatsApp/email CTAs | Working |
| Products | ASTA Desk (Live), ASTA One, ASTA AI Translator (In Development) | Working; no screenshots |
| Hire / contact | Full-time, part-time, freelance; WhatsApp, email, phone, resume, social icons (hidden until links are set) | Working |
| AI chat | Grouped suggestions, streaming answers, voice in/out, Tamil, 3D fox, WhatsApp handoff, project form, section awareness | Working |
| Page robot | Walking 3D robot, wide screens (≥1280 px) only | Working |

## 4. Top issues across all reports

| # | Severity | Issue | Report |
|---|---|---|---|
| 1 | High | No case studies or visual proof of real work | UI/UX U2, U3 |
| 2 | High | Slow to respond: TBT 2,270 ms mobile, performance score 66 | Performance P1 |
| 3 | High | Three animation libraries; 316 KB initial JS (gzip) | Performance P2, Technical T1 |
| 4 | High | Facts awaiting your confirmation, one AI overstatement | UI/UX C1 |
| 5 | High | Groq key pasted in chat earlier; confirm it was rotated | Technical T2 |
| 6 | Medium | Glow and glass overload | UI/UX U1, Performance P3 |
| 7 | Medium | Five separate 3D scenes | Performance P4 |
| 8 | Medium | Rate limit not shared between server instances | Technical T3 |
| 9 | Medium | No browser end-to-end tests | Technical T6 |

## 5. Recommended architecture (target)

Keep the repository structure. It already separates sections, chat, 3D, motion and content. The
blueprint's `src/` layout would move ~60 files for no user benefit.

```
Content        lib/profile.ts · lib/projects.ts · lib/caseStudies.ts (new) · public/work/* (screenshots)
Pages          /  ·  /work/[slug] (new)  ·  /services/[slug]  ·  /api/chat
Presentation   components/sections/* · components/design/* (fewer glass/glow variants)
Motion         GSAP + ScrollTrigger + CSS transitions only (framer-motion removed);
               Lenis only for wheel scrolling on desktop
3D             One hero scene (particles) + robot on wide screens + fox in chat.
               Loaded only after first interaction, on capable devices; static image otherwise.
               Panel globe/robot replaced by lightweight SVG/CSS.
AI             Unchanged pipeline; rate limit moved to a shared store (Upstash Redis free tier or Vercel KV)
Quality        Vitest (existing) + Playwright smoke tests on Vercel preview deployments
Deploy         Feature branch → Vercel preview → QA → your approval → main
```

**Dependencies:** nothing new is required for the redesign. `framer-motion` is removed. Optional
additions only with your approval: `@upstash/ratelimit` + `@upstash/redis` (shared rate limit) and
`@playwright/test` (dev only).

## 6. What I need from you

1. **Facts:**
   - Education: B.Sc. or BCA?
   - Joining dates, and whether all 14 branches are in your scope.
   - Does ASTA Desk have real customers?
   - May case studies name Deepam Hospitals and OTTO?
2. **Screenshots:** 2–4 real screenshots per ASTA product, plus any network or rack photos you are
   allowed to share.
3. **Social links** in Vercel (`SOCIAL_*_URL`), when ready.
