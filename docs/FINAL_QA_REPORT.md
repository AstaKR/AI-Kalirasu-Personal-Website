# Final QA report: Stage 8 (Digital Identity 3.0)

Branch: `redesign/digital-identity-3`. Tested on 2026-12-11 against a local production build
(`next build` + `next start`, port 3100). The live site (`ai-kalirasu-personal-website.vercel.app`)
still runs the older version until this branch is merged to `main`.

## 1. Automated checks

| Check | Command | Result |
|---|---|---|
| Type checking | `npx tsc --noEmit` | ✅ no errors |
| Lint | `npx eslint .` | ✅ no errors |
| Tests | `npx vitest run` | ✅ 37 files, 247 tests pass |
| Production build | `npx next build` | ✅ passes. Home, 6 service pages, robots and sitemap are static. `/api/chat` is server-only. |

## 2. Manual and scripted checks

| Area | Result |
|---|---|
| Broken images | ✅ none at any size. Hero, avatar and `og.png` load. |
| Navigation | ✅ every `#section` link has a target. Phone menu closes on tap and lands on the section. |
| Resume download | ✅ `/Kalirasu_K_IT_Manager_Resume.pdf`: 200, `application/pdf`, 121 KB |
| WhatsApp links | ✅ all use `wa.me/918870146788` with a prefilled, URL-encoded message |
| Email links | ✅ all use `mailto:astakr108@gmail.com` with a subject and body |
| Phone link | ✅ `tel:+918870146788` |
| Console errors | ✅ none on the home page or service pages (only THREE.Clock deprecation warnings) |
| Screen sizes | ✅ 1440, 1280, 768, 390 and 360 px: no sideways scrolling, no broken images, robot shown |
| WebGL fallback | ✅ with 3D turned off: no canvas, poster image shown, no page robot, all content and contact links present |
| AI connectivity | ✅ Groq answered English and Tamil questions in about 2 s, grounded and in the third person. Earlier traps (salary, invented certification) were refused. |
| API security | ✅ GET → 405, bad JSON → 400, empty → 400, 20,000-character message → 400, fake "system" message ignored. 20 requests per 10 min per visitor. Daily cap. No keys in browser files (scanned `.next/static`, plus an automated secret-scan test). |
| Security headers | ✅ added in this stage: `nosniff`, `X-Frame-Options: DENY`, `frame-ancestors 'none'`, `Referrer-Policy`, `Permissions-Policy` (microphone on this site only) |
| Accessibility | ✅ Lighthouse 100 (mobile and desktop). Earlier audit found no unlabelled controls, no targets under 24 px, and nothing hidden behind fixed elements. Visible keyboard focus. |
| SEO metadata | ✅ Lighthouse SEO 100. Title, description ≤ 160 characters, canonical, Open Graph and Twitter card with a 1200×630 image, `lang="en"`, one `h1`, robots.txt, sitemap with 8 addresses, structured data (Person, ProfessionalService, Service, BreadcrumbList) |

## 3. Performance (Lighthouse 13, local, on a heavily loaded machine)

| Page | Speed | Accessibility | Best practices | SEO | LCP | TBT | CLS |
|---|---|---|---|---|---|---|---|
| Home, mobile (3 runs) | 68–71 | 100 | 100 | 100 | 1.8–1.9 s | 1.7–2.6 s | 0 |
| Home, desktop (3 runs) | 62–69 | 100 | 100 | 100 | 0.5–0.6 s | 0.9–2.3 s | 0 |
| Service page, mobile | 93 | 100 | 100 | 100 | 0.8 s | 0.31 s | 0 |

The main content appears quickly and nothing jumps. The speed score is held back by script work
while the page loads (TBT), mostly the 3D scenes. The 3D waits for the visitor's first interaction,
but Lighthouse's fallback timers still catch it. The test machine's benchmark (780–1,500) was far
below a typical laptop, so expect better numbers on Vercel and on real devices.

## 4. Completed features

- Redesigned single-page portfolio: hero with your real portrait, stats, about, experience,
  projects, services, products, hire and contact. All content comes from `lib/profile.ts`.
- **AI companion** ("Ask AI Kalirasu"): answers only from your profile and refuses unknown facts.
  It handles English and Tamil, voice input, spoken replies and the talking 3D fox. Groq is live and
  Hugging Face is ready as the first choice once `HF_TOKEN` is set.
- **Page robot:** a 3D robot that walks to each section, reacts, can be hidden (the choice is
  remembered) and opens the chat.
- Motion, scroll effects and particles. Reduced-motion and no-WebGL fallbacks.
- **SEO and marketing (this stage):**
  - 6 service pages (`/services/…`), linked from the home page's service cards
  - clearer titles
  - Google structured data
  - a 1200×630 sharing image built from your portrait (`scripts/make-og.mjs`)
  - Search Console verification through `GOOGLE_SITE_VERIFICATION`
  - Vercel Analytics, cookie-free and loaded only on Vercel
  - a marketing checklist: `docs/MARKETING_CHECKLIST.md`
- Security headers. Rate limiting and a daily cap on the chat API.

## 5. Known limitations

- An unknown service address (for example `/services/nope`) shows the "not found" page with
  `noindex`, but returns status 200 rather than 404. Next.js's `cacheComponents` mode does not allow
  `dynamicParams = false`. Google still drops these pages because of `noindex`.
- Hugging Face has not been tested live: `HF_TOKEN` is empty, so Groq handles every request.
- Reduced motion was checked only in unit tests, because the browser pane cannot emulate it.
- One AI answer once placed the retail job's "99%+" figure beside the hospital job (a grounding
  slip). Watch for it.
- The site's Google profile data has no LinkedIn link yet (`sameAs`) because the address is not
  known.
- Deferred minor items from earlier reviews:
  - the fox's clock slows below 20 fps
  - a server error page could be read aloud word for word
  - particles start when the browser restores the scroll position
  - typing is ignored while the mic is listening
  - the recorded greeting may close its audio context twice
  - the Tamil-voice check can run before the voice list loads
  - the Escape listener stays active while the chat is closed

## 6. Remaining tasks

1. Merge `redesign/digital-identity-3` into `main`. This needs your go-ahead, because it publishes
   the site.
2. In Vercel, add `GOOGLE_SITE_VERIFICATION`, enable Analytics, then follow
   `docs/MARKETING_CHECKLIST.md`.
3. Send your LinkedIn address so it can be added to the site's Google profile data.
4. Optional: set `HF_TOKEN` and test Hugging Face live. Consider your own domain.

## 7. Deployment instructions

Vercel deploys `main` automatically.

1. **Environment variables** (Vercel → Project → Settings → Environment Variables, Production):
   - `GROQ_API_KEY`: required. It is already set on the live project.
   - `GOOGLE_SITE_VERIFICATION`: the Search Console code. Optional until you verify.
   - Optional: `HF_TOKEN`, `HF_MODEL`, `GROQ_MODEL`, `CHAT_PROVIDER_ORDER`, `CHAT_DAILY_CAP`.
     See `.env.example`.
   - Never prefix secrets with `NEXT_PUBLIC_`.
2. **Before merging,** from `site/`, run all of these and confirm each passes:
   `npx tsc --noEmit`, `npx eslint .`, `npx vitest run`, `npx next build`.
3. **Publish:** merge `redesign/digital-identity-3` into `main` and push. Vercel builds and deploys.
4. **After deploying,** open the live site and check:
   - the home page and one service page load
   - the chat answers a question
   - the resume downloads
   - `/sitemap.xml` lists 8 addresses on the live domain
5. **Roll back if needed:** Vercel → Deployments → the previous deployment → **Promote to
   Production**. Or revert the merge commit on `main`.
