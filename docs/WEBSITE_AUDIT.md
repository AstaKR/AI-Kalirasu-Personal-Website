# Website audit: "Portfolio 2.0" blueprint vs the existing site

Date: 2026-12-11. Scope: the "AAA Cinematic 3D + Professional Corporate Portfolio" blueprint
(Prompts 1–6), checked against the code on `main` and the live site. **Audit only. Nothing was
changed.** See also `docs/PORTFOLIO_REVIEW.md` (scores 76/100) and `docs/FINAL_QA_REPORT.md`.

**Headline:** most of the blueprint is already built. It was written without seeing the code, so
Prompts 2–6 would largely rebuild things that already work and have tests. The real gaps are
**proof** (case studies, product screenshots), **a few content corrections**, **some extra AI
features**, and **cutting weight** (three animation libraries, 3D on every device).

## 1. Existing architecture

| Part | What it is |
|---|---|
| Framework | Next.js 16.5 (App Router, Turbopack, `cacheComponents`), React 19, TypeScript strict |
| Styling | Tailwind v4 with design tokens in `app/globals.css` (bg `#050B18`, navy `#0A142E`, blue `#1565FF`, cyan `#19B6FF`, text `#F5F8FF` / `#9DB0D3`) |
| Animation | GSAP + `@gsap/react`, framer-motion, Lenis smooth scroll (all three at once) |
| 3D | three + `@react-three/fiber` + drei: hero particles, talking fox in the chat, page robot (wide screens only) |
| Content | One source of truth: `lib/profile.ts` (profile, stats, experience, expertise, services, products, hire options) and `lib/projects.ts` |
| AI | `app/api/chat/route.ts` (server only). Providers: Hugging Face, then Groq (`openai/gpt-oss-120b`). Knowledge built from the two content files |
| Pages | `/` (single page), `/services/[slug]` (6 static service pages), `robots.txt`, `sitemap.xml` |
| Deploy | Vercel. `main` deploys to production. `GROQ_API_KEY` is set and the live chat works |
| Tests | 37 test files, 253 tests (Vitest), plus lint and type check |

## 2. Feature inventory: blueprint item → status

✅ done · 🟡 partly done · ❌ missing

| # | Blueprint item | Status | Where / notes |
|---|---|---|---|
| A | Cinematic hero: real portrait, headline "I BUILD. I MANAGE. I TRANSFORM TECHNOLOGY.", particles, animated text, 2 CTAs, mouse light | ✅ | `components/sections/Hero.tsx`, `hero/`, `CursorLight` |
| A | Availability indicator | ✅ | "Open to full-time, part-time and freelance work" |
| A | Slow 3D camera / architectural scene | 🟡 | Particles, not a full 3D set. I recommend keeping it light (see §7) |
| B | Impact metrics with count-up | ✅ | `Stats.tsx`, `Counter.tsx`. **"99%+" lacks its OTTO context, see §3** |
| C | Technology command center: 6 categories, select → details | ✅ | `SkillObjects.tsx` (6 expertise areas, click to show tools). 🟡 does not yet show linked projects |
| D | Case studies (overview, challenge, responsibilities, solution, stack, results, visuals) | ❌ | `lib/projects.ts` has 4 infrastructure projects + 3 products as *descriptions*, not case studies. No diagrams or images |
| D | Employer / client / own-product labels | 🟡 | `kind: "Product" \| "Infrastructure"` exists. No "Client project" label yet |
| — | Career timeline | ✅ | `Experience.tsx` + `TimelineProgress.tsx`, scroll-driven |
| E | ASTA Desk / One / Translator with status | ✅ | `Products.tsx`. ❌ no real screenshots |
| — | 6 services with enquiry CTA | ✅ | Home cards + 6 service pages with WhatsApp and email |
| — | Recruiter vs client contact journeys | ✅ | `Hire.tsx`: full-time, part-time and freelance, each with WhatsApp and email |
| 4 | AI: floating UI, welcome, suggested questions, recruiter/client groups, WhatsApp handoff, mobile | ✅ | `components/chat/`. Suggestion groups: Recruiter, Technical, Projects, ASTA, Freelance |
| 4 | AI: server-side key, validation, rate limit, size limits, refuses invented facts | ✅ | 1,000-character input, last 10 messages kept, 2,000-character answers, 1,200 output tokens, 20 requests per 10 minutes, daily cap, user-only roles |
| 4 | AI: voice, Tamil, 3D fox avatar | ✅ | Beyond the blueprint |
| 4 | AI: knows which section the visitor is reading | ✅ | Added 2026-12-11 (`lib/chatSections.ts`) |
| 4 | AI: project-enquiry collection | ✅ | Added 2026-12-11: form in the chat builds a WhatsApp or email message; nothing stored |
| 4 | AI: stored leads with consent | ❌ | Deliberately not built: no database, no personal data kept |
| 5 | Animations (reveals, counters, timeline, active nav, AI entrance, reduced motion) | ✅ | All present, reduced-motion aware |
| 5 | 3D tilt on project cards, page-loading transition | ❌ | Not built. Low value, adds weight (§7) |
| 6 | SEO: title, meta, OG image, canonical, sitemap, robots, Person and ProfessionalService data | ✅ | Done in Stage 8 |
| 6 | QA report, deployment guide, README | ✅ | `docs/FINAL_QA_REPORT.md` (includes deployment), `README.md` |

Roughly **75% of the blueprint is already in place.**

## 3. Problems discovered

### Content and credibility (fix before anything visual)
1. **"99%+ System availability" headline stat has no context.** The OTTO experience bullet says
   "85+ stores… at 99%+ availability", but the stat card reads as a general claim. The AI once
   placed it beside the hospital job. → Relabel it "Retail uptime (OTTO, 85+ stores)".
2. **Education needs your confirmation.** The site says "B.Sc. Computer Science (pursuing), Manipal
   University Online" and "Diploma in Computer Engineering (2010–2013)". The blueprint mentions
   "BCA status". Which is correct?
3. **Please confirm these:**
   - "10+ years". Your history runs Jun 2013 → now, with a gap from Jun 2017 to Dec 2018, so 10+
     holds.
   - Your joining dates: Deepam Hospitals Jul 2026, OTTO May 2019 – Jun 2026.
   - That all 14 branches are in your current scope.
   - That ASTA Desk is really live for customers.
4. **Permissions.** Before case studies name Deepam Hospitals or OTTO, or show their screens or
   network diagrams, you need their OK. Otherwise use anonymised versions ("a 14-branch hospital
   group in Chennai").

### Design and UX
5. **Glow overload.** Nearly every element glows, so nothing stands out. The blueprint's own rule
   says "avoid excessive glow".
6. **No proof visuals.** The page has no screenshots, diagrams or photos of real work.
7. *(Fixed today)* The robot covered text, three "Ask AI" buttons competed, the header was cut off
   at 1024–1279 px, and the tab scrollbar was visible.

### Code and performance
8. **Three animation systems** (GSAP, framer-motion, Lenis). The blueprint also says "avoid
   duplicate animation systems".
9. **Heavy home page:** 310 KB JavaScript (compressed) plus 308 KB of 3D models. Lighthouse speed
   62–71 (accessibility, best practices and SEO are all 100).
10. **Rate limit counts per server instance**, not globally.

## 4. Recommended changes (what to keep from the blueprint, what to skip)

**Do**
- Content fixes in §3 (1–4).
- **Case studies:** 3 to start, as pages `/work/[slug]`, using the blueprint's 7-part structure,
  with clear labels "Employment", "Client project" or "LevelUp product". Candidates:
  - multi-site hospital IT
  - OTTO 85+ store operations
  - NAS backup and disaster recovery
- **Real ASTA screenshots** (you supply them) in the product cards.
- **Command center:** each expertise area links to its matching case studies.
- **AI:**
  - Answers use the section the visitor is reading.
  - A short "Start a project" flow that asks 3–4 questions in the chat, then opens WhatsApp with a
    pre-filled summary. **Nothing stored**, so no consent or database is needed.
  - Add the blueprint's missing suggested questions ("Why should we hire Kalirasu?", "How can I
    start a project?").
- **Calmer look:** keep glow for one accent per section.
- **Speed:** drop framer-motion (use GSAP only), and load 3D only on desktop after the first scroll.
  Target mobile speed 85+.

**Skip or postpone (my recommendation)**
- **A full 3D "architectural environment" hero and a page-loading transition.** They would cost
  speed, and the blueprint itself says not to sacrifice speed for 3D.
- **3D tilt on every card:** a small effect for its weight.
- **Repainting to the blueprint's colours** (`#071326` etc.). They are nearly identical to the
  current tokens, so the change is churn with no visible gain.
- **Restructuring into `src/components/layout` and similar.** The current structure already
  separates sections, chat, 3D and content. Moving files adds risk and gains nothing.
- **Stored leads.** Only worth it with a consent notice and a data store. WhatsApp handoff gets the
  same result without holding personal data.

## 5. Files that would change

| Change | Files |
|---|---|
| Content fixes | `lib/profile.ts` (stats label, education once confirmed), `lib/ai/knowledge.ts` (stat context) |
| Case studies | new `lib/caseStudies.ts`, `app/work/[slug]/page.tsx`, `components/sections/Projects.tsx`, `app/sitemap.ts`, `lib/seo.ts` |
| Screenshots | `public/products/*.webp`, `components/sections/Products.tsx` |
| Command center links | `components/sections/SkillObjects.tsx` |
| AI | `components/chat/suggestions.ts`, `useChat.ts` (send current section), `app/api/chat/route.ts`, `lib/ai/knowledge.ts`, new `components/chat/ProjectEnquiry.tsx` |
| Calmer look | `app/globals.css`, section components |
| Speed | components using framer-motion (7 files), `components/three/*`, `HeroParticles.tsx`, `package.json` |

## 6. Dependencies

**Nothing new is needed.** Everything in the blueprint's package list is already installed. If
framer-motion is replaced by GSAP, **one package is removed** (`framer-motion`).

## 7. Performance risks

- **Any bigger 3D scene** (camera fly-through, architectural set) adds megabytes and main-thread
  work. That works against the "hospital chairman on a laptop" goal.
- **Screenshots** must be served as WebP through `next/image`, lazy below the fold.
- **Context-aware AI** adds no weight (it sends one section name).
- **Removing framer-motion** saves an estimated 30–40 KB of compressed JavaScript. To be measured.

## 8. Implementation roadmap

| Phase | Work | Needs from you |
|---|---|---|
| 1 | Content corrections (§3). **99%+ relabelled as OTTO retail uptime: done 2026-12-11.** Rest waits on answers | Answers to the questions in §3 |
| 2 | 3 case-study pages + links from projects and expertise | Facts per project, which names may be shown, optional photos or diagrams |
| 3 | ASTA product screenshots | 2–4 real screenshots per product |
| 4 | AI: section context, "Start a project" flow, extra suggested questions. **Done 2026-12-11** | — |
| 5 | Calmer visuals + speed (single animation library, desktop-only 3D) | — |
| 6 | QA on a Vercel **preview**, then production only with your OK | Approval |

Each phase is built test-first, checked in the preview at 360–1440 px, and goes live only when you
approve it.
