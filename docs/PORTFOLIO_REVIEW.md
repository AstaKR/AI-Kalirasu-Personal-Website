# Portfolio review: honest scores, pros, cons and next steps

Reviewer stance: senior AI developer and product manager. Reviewed 2026-12-11 against the live site
(`ai-kalirasu-personal-website.vercel.app`), the code on `main`, and measured numbers.

**What it's compared with.** The comparison uses well-known strong portfolios (not re-checked for
this review):
- **Simple and fast:** Brittany Chiang. A content-first, dark single page. Fast loading and very
  clear.
- **3D "wow":** Bruno Simon. The whole site is a 3D game. A design showpiece.
- **Writing-led:** Lee Robinson and Josh Comeau. Their posts and teaching earn trust and search
  traffic.
- **Typical IT manager or infrastructure portfolio:** a template site or LinkedIn-style page. This
  is the comparison recruiters actually make for your role.

## Scorecard

| Area | Score | One-line verdict |
|---|---|---|
| Visual design / UI | **7.5 / 10** | Strong, consistent identity, but a busy "glow" style and a few rough edges |
| UX and navigation | **7 / 10** | Clear structure and CTAs. The floating robot covers text on mid-size screens |
| Content and proof | **6 / 10** | Clear facts, but almost no *proof*: no case studies, testimonials or LinkedIn |
| Features and innovation | **8.5 / 10** | A grounded AI chat with Tamil, voice, fox and robot is rare. The live chat is currently off |
| Code quality and architecture | **8 / 10** | Typed, modular, 247 tests, secrets kept server-side. Some heavy parts |
| Performance | **6 / 10** | Home 62–71 Lighthouse; 310 KB JS plus 308 KB of 3D models. Service pages 93 |
| Accessibility | **9 / 10** | Lighthouse 100, keyboard focus, reduced-motion and no-3D fallbacks |
| SEO | **7.5 / 10** | Technically complete. Held back by the `.vercel.app` domain, little text content and no backlinks |
| Security | **8.5 / 10** | Keys server-only, input limits, security headers. Rate limit is per-server, not global |
| Conversion (getting enquiries) | **7.5 / 10** | WhatsApp everywhere, three clear hire options. No booking link or form, no click tracking |
| **Overall** | **76 / 100** | |

**Where that puts you:**
- **Against typical IT manager portfolios:** clearly in the top few percent. Most are a template, a
  resume PDF and a contact form.
- **Against elite developer portfolios:** solidly mid-tier. You beat most on features and
  accessibility, and lose on speed, polish and proof.

---

## 1. Visual design and UI (7.5)

**Pros**
- One coherent identity: dark navy, cyan glow, glass panels, the same buttons everywhere. It looks
  designed, not templated.
- Your real portrait leads the page. That builds more trust than an illustration.
- Clear hierarchy: big section headlines ("From 100 lab PCs to 14 hospitals" is a good one), then
  short intros, then cards.
- Mobile layout is clean. No sideways scrolling at 360–1440 px.

**Cons**
- **Glow overload.** Nearly every element glows or floats. Elite portfolios use one strong accent
  and lots of calm space, so the important thing stands out. Here everything competes.
- **The hero image is a composite.** It is your real portrait over a generated tech background,
  with servers, a globe and icons. Some recruiters read that style as stock or AI art. It's fine,
  but it isn't distinctive.
- **The project tabs show a visible scrollbar** on mid-size screens, which looks unfinished.
- **The robot sits over content** at tablet and small-laptop widths (about 768–1024 px). It
  partially covers experience bullets and hire cards. A visitor can hide it, but most won't know to.

## 2. UX and navigation (7)

**Pros**
- Obvious paths for both audiences: "Hire me full-time", "Part-time", "Freelance project", and
  "Start a project" on every service.
- Sticky navigation, a phone menu that closes on tap, deep links to every section, and a skip link.
- Six standalone service pages that load fast (93 Lighthouse) and have their own WhatsApp and email
  buttons.

**Cons**
- **Three floating things compete:** the "Ask AI" pill, the robot (with its own "Ask me" bubble)
  and the header "Ask AI Kalirasu" button. That's three entry points to the same chat.
- **A very long single page.** A recruiter in a hurry has to scroll a lot to reach proof. There is
  no "60-second summary" near the top: role, years, biggest result, and the resume.
- **No way to book a call.** WhatsApp suits Indian clients, but HR teams and overseas recruiters
  often prefer a calendar link or an email form.

## 3. Content and proof (6). This is the biggest gap.

**Pros**
- Concrete, specific facts: 14 branches, 85+ stores, Sophos, Synology, Dr.hms, ASTA Desk. Specifics
  beat buzzwords.
- Honest framing: projects "in development" are labelled that way.

**Cons**
- **No case studies.** Projects describe *what you did* but not *problem → action → measurable
  result*. Strong portfolios win with two or three deep stories, not many shallow cards.
- **No social proof:** no testimonials, no client or employer quotes, no logos you are allowed to
  show, no LinkedIn link.
- **Some claims have no support.** For example, "99%+ system availability" carries no context:
  measured how, over what period. One AI answer once attached that figure to the wrong employer.
- **No writing.** Senior people get hired on judgement. A few short practical guides would show it
  and bring in search traffic, for example "How we connect 14 hospital branches with site-to-site
  VPN" or "A NAS backup plan a clinic can actually restore from".

## 4. Features and innovation (8.5)

**Pros**
- **A grounded AI assistant.** It answers only from your profile, refuses to invent things (it
  turns down salary and fake-certification questions), replies in Tamil and English, and offers
  voice in and out. Very few personal sites have this. It's a real talking point in interviews.
- A 3D fox and a walking robot, with proper fallbacks: no WebGL, reduced motion, a hidden tab,
  hide/show remembered.
- A provider fallback (Hugging Face first, then Groq), rate limits and a daily cap. That's the
  thinking of a production system, not a demo.

**Cons**
- **The live chat is currently off.** The Vercel project has no `GROQ_API_KEY`. Your best feature
  is invisible to visitors right now. This is the top fix.
- **Audience mismatch risk.** For a *hospital IT manager* role, a dancing fox and robot can read as
  playful rather than serious. Keep them, but make them quieter. For example, the robot could
  appear only after the visitor scrolls past the hero, and never on phones or tablets.

## 5. Code quality and architecture (8)

Measured:
- **Size:** 96 source files, about 6,400 lines (app 292, components 4,978, lib 1,118).
- **Tests:** 37 test files, about 2,500 lines, 247 tests, all passing.
- **Checks:** strict TypeScript and ESLint, both clean.

**Pros**
- All content lives in one file (`lib/profile.ts`), so the site and the AI knowledge never drift
  apart.
- Secrets are only read in `lib/ai/config.ts` (marked `server-only`), and a secret-scan test guards
  the browser files.
- Pure logic is separated from rendering, so it can be tested: `robotMotion.ts`, `voice.ts`,
  `seo.ts`.
- Good failure handling: error boundaries around the 3D, watchdogs on speech, sensible fallbacks.

**Cons**
- **Three animation systems:** GSAP, framer-motion and Lenis. Each costs download size and adds
  something more to learn. One plus Lenis would be enough.
- **A few large modules** to split: `useTwin.ts` (319 lines), `Navbar.tsx` (224), `Fox3D.tsx` (193).
- **The rate limiter and daily cap are held in memory.** On Vercel each server instance counts
  separately, so the real limit is higher than 20 messages per 10 minutes. A shared store such as
  Upstash Redis or Vercel KV would make it exact.
- **No end-to-end browser tests.** Unit tests are strong, but nothing automatically clicks through
  the real page on each push.

## 6. Performance (6)

| Page | Lighthouse speed | Main content shows | Blocking time |
|---|---|---|---|
| Home, mobile | 68–71 | 1.8–1.9 s | 1.7–2.6 s |
| Home, desktop | 62–69 | 0.5–0.6 s | 0.9–2.3 s |
| Service page, mobile | 93 | 0.8 s | 0.3 s |

- About 310 KB of JavaScript (compressed) loads up front, plus 308 KB of 3D models. Brittany
  Chiang–style sites ship under 100 KB and score 95–100.
- The page *shows* quickly and nothing jumps (layout shift 0). What hurts is the main thread being
  busy, from the 3D and the three animation libraries.
- Measured locally on a slow, heavily loaded machine. Real devices will do somewhat better, but not
  95+.

## 7. Accessibility (9), SEO (7.5), security (8.5)

- **Accessibility:**
  - Lighthouse 100, every control labelled, tap targets at least 24 px, visible keyboard focus.
  - Reduced motion and no-3D both fall back cleanly.
  - Minus one point because reduced motion was verified only in tests, not in a real browser.
- **SEO:**
  - Done: titles, descriptions, sitemap, structured data, sharing image, six service pages, Search
    Console ready.
  - Missing:
    - your own domain
    - more indexable text (case studies, guides)
    - backlinks (LinkedIn, LevelUp Systems site, Google Business Profile)
- **Security:**
  - Done: server-only keys, input limits, safe structured-data output, security headers.
  - Gaps: the global rate limit (see section 5) and no strict Content-Security-Policy.

---

## Suggestions, in priority order

### Do now (hours, big effect)
1. **Turn the live chat on.** Make a *new* Groq key (the old one was shared in chat), save it in
   Vercel as `GROQ_API_KEY` for Production, and redeploy.
2. **Add LinkedIn.** Put it in the header, the footer and the Google profile data. Recruiters look
   for it first.
3. **Stop the robot covering text.** Show it only on wide screens (1280 px and up) and below the
   hero. Make the header button the single main "Ask AI" entry point.
4. **Hide the project-tab scrollbar** (keep swipe scrolling).

### Next two weeks (proof and trust)
5. **Write two or three case studies**, each with:
   - context
   - the problem
   - what you did
   - the result, using only numbers you can defend
   - one photo or diagram, without patient or private data

   Good candidates are the 14-branch VPN and firewall rollout, the NAS backup and restore setup, and
   the Dr.hms rollout.
6. **Add two to four real testimonials,** from a doctor, an admin head or a LevelUp client, with
   permission and name and role.
7. **Add a 60-second summary block** under the hero: role, 10+ years, the biggest result, and
   buttons for the resume and LinkedIn.
8. **Get your own domain** and point it at Vercel.
9. **Add a calendar booking link** (a free Cal.com or Google Calendar booking page) next to
   WhatsApp, for HR teams.

### Next one to two months (growth and engineering)
10. **Make the home page faster:**
    - load 3D only on desktop, and only after the first scroll
    - pick one animation library
    - target 85+ on mobile
11. **Publish a short guide each month** on healthcare IT topics you know first-hand. This is the
    best long-term source of search traffic and credibility.
12. **Track enquiries.** Count WhatsApp, email and resume clicks as Vercel Analytics events, so you
    know what brings enquiries.
13. **Move the rate limit to a shared store** (Upstash or Vercel KV), and add a small Playwright
    test that clicks through the real page on every push.
14. **Optionally add Tamil versions** of the service pages for local clinics. The AI already speaks
    Tamil.

### If you do only three things
Turn the chat on, write two case studies, and add LinkedIn plus testimonials. That moves the
overall score from **76 to about 85**, because proof is the main thing between this site and the
best portfolios.
