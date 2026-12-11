# Implementation roadmap: Portfolio 2.0 (cinematic, professional, fast)

Date: 2026-12-11. Replaces the Digital Identity 3.0 roadmap (all stages done; see git history,
commit 9e6438c). Based on [WEBSITE_AUDIT.md](WEBSITE_AUDIT.md), [UI_UX_AUDIT.md](UI_UX_AUDIT.md),
[TECHNICAL_AUDIT.md](TECHNICAL_AUDIT.md) and [PERFORMANCE_AUDIT.md](PERFORMANCE_AUDIT.md).

## Rules for every phase

- Work on a feature branch. Each phase ends with type check, lint, all tests, the production build,
  and preview checks at 360 / 390 / 768 / 1024 / 1440 px.
- Test on a **Vercel preview deployment**. Production only with your approval.
- No content is invented. Anything not confirmed by you is left out or marked "to confirm".
- Measure performance before and after each phase that touches loading.

## Phases

| Phase | Work | Fixes | Effort | Needs from you |
|---|---|---|---|---|
| **0. Housekeeping** | Rotate Groq key; set `CHAT_PROVIDER_ORDER=groq` (or test HF); add social links in Vercel | T2, T7, U7 | S | Your actions in Vercel/Groq |
| **1. Facts** | Correct education, dates, scope; reword ASTA Desk status; add "describe status exactly" AI rule | C1, T9 | S | Answers to the fact questions |
| **2. Speed foundation** | Remove framer-motion (GSAP + CSS only); Lenis desktop-wheel only; glass only on overlays; replace two panel 3D scenes with SVG/CSS; server-render sections with small client islands; compress hero image | P1–P7, T1 | M–L (3–4 days) | — |
| **3. Visual polish** | Surface/glow tokens (one accent per section); hero CTAs "Work with me" / "See my work"; one uppercase line; compact fox on short screens; section order (proof before offers) | U1, U4, U5, U6, U9 | M (2 days) | Approve a before/after preview |
| **4. Proof** | `lib/caseStudies.ts` + `/work/[slug]` pages (overview, challenge, role, solution, stack, verified outcomes, visuals, labels Employment / Client / LevelUp product); links from projects and expertise; sitemap and JSON-LD; ASTA screenshots in product cards | U2, U3 | L (3 days + content) | Facts per project, naming permission, screenshots |
| **5. Hardening** | Shared rate limit (Upstash/Vercel KV); report-only CSP then enforced; 404 for unknown service slugs; Playwright smoke tests on preview | T3, T4, T5, T6 | M (2 days) | Approve adding `@upstash/*` and `@playwright/test` |
| **6. Launch QA** | Full QA report update, Lighthouse on preview (target mobile 85+), manual NVDA + reduced-motion pass, your approval, deploy | U8 | S–M | Final approval |

**Order and dependencies:**
- 0 and 1 can start now. 2 does not depend on your content, so it can run in parallel with 1.
- 3 follows 2, because both touch the same components.
- 4 waits for your content. 5 can run any time after 2. 6 is last.

**Total:** about 10–13 working days, plus the time to gather your content.

## Not recommended (and why)

| Blueprint idea | Why not |
|---|---|
| Full 3D "architectural environment" hero / camera fly-through | Adds megabytes and main-thread work; the site's weakness is already responsiveness (TBT 2.3 s) |
| Page-loading transition / intro screen | Delays content for every visitor; hurts LCP and recruiters skimming |
| 3D tilt on every card | Small effect, more JavaScript, poor on touch |
| Restructure into `src/` folders | Moves ~60 files, breaks history, no user benefit |
| Stored leads / chat transcripts | Needs a database, consent text and data handling; WhatsApp/email handoff already captures enquiries without holding personal data |
