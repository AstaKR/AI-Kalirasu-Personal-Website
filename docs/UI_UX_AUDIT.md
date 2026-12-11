# UI/UX audit

Date: 2026-12-11 · Live site and `main` (93d0319) · Severity and effort scales: see [WEBSITE_AUDIT.md](WEBSITE_AUDIT.md).

## What works (keep)

- **Identity:** the real portrait leads the hero, and the headline "I BUILD. I MANAGE. I TRANSFORM
  TECHNOLOGY." already matches the AAA direction.
- **Two clear audiences:** recruiters (full-time, part-time, resume) and clients (6 services with
  WhatsApp and email, 6 service pages, project form in the chat).
- **The AI chat is a real differentiator:** suggested questions, voice, Tamil, an animated fox, and
  it refuses invented facts.
- **Accessibility basics are strong:**
  - Lighthouse accessibility score is 100 (mobile and desktop, live).
  - The chat is a proper dialog: Escape closes it and focus returns to the opener.
  - 15 files respect reduced motion.
  - Touch targets are 44 px or larger.
- **Responsive:** checked at 360, 390, 768, 1024, 1280 and 1440 px. No sideways scrolling and no
  hidden header items.

## Issues

| ID | Severity | Issue | Evidence | File path | Recommended solution | Effort |
|---|---|---|---|---|---|---|
| U1 | Medium | **Glow and glass overload.** Almost every element glows or sits on frosted glass, so nothing leads the eye; the blueprint itself says "avoid excessive glow" | 39 glow/drop-shadow utilities and 30 `glass` panels across components | `app/globals.css:141`, `components/sections/Stats.tsx:21`, `components/sections/Panels.tsx`, `components/design/*` | Define 3 surface levels (flat, raised, glass) and one glow token. Keep glow for one accent per section (CTA or active item). Use glass only for overlays (nav, chat) | M |
| U2 | High | **No visual proof of real work.** No screenshots, diagrams or photos anywhere | `public/` holds only hero, avatar, OG image, two 3D models and the resume; the `screenshot` field at `lib/projects.ts:26` is never set; no `public/projects/` folder | `lib/projects.ts`, `components/sections/projects/ProjectSwitcher.tsx:145`, `components/sections/Products.tsx` | Add real ASTA screenshots and anonymised diagrams (network topology, backup flow) as WebP via `next/image` | M (after you supply images) |
| U3 | High | **Projects are summaries, not case studies.** Clients and hospital management look for challenge → approach → result | 4 infrastructure projects at `lib/projects.ts:71–119` have scope and work lists only | `lib/projects.ts`, `components/sections/Projects.tsx` | Create `/work/[slug]` case-study pages (overview, challenge, role, solution, stack, verified outcomes, visuals) with labels "Employment", "Client project" or "LevelUp product". Link them from the projects switcher and the expertise areas | L (needs your facts) |
| C1 | High | **Facts not yet confirmed, and one AI overstatement.** Credibility risk with recruiters | Education says "B.Sc. Computer Science (pursuing)" (`lib/profile.ts:52, 235`) but the blueprint mentions BCA. The live AI said ASTA Desk is "already being used by IT sales and service businesses"; the source only says "live SaaS for IT sales and service businesses" (`lib/projects.ts:56`, `lib/profile.ts:81`) | `lib/profile.ts`, `lib/projects.ts` | Confirm education, dates and branch scope. Reword ASTA Desk to match reality ("launched; onboarding first customers" or similar) so the AI can't overstate it | S (after answers) |
| U4 | Medium | **No direct "Work with me" in the hero.** The hero CTAs are "Explore My World", "Ask AI Kalirasu" and "Download Resume"; a client has to scroll to find hiring options | Live hero (accessibility tree) | `components/sections/Hero.tsx` | Primary CTA "Work with me" (jumps to `#hire`), secondary "See my work" (projects). Keep resume and AI as quieter links. Rename "Explore My World" (vague) | S |
| U5 | Medium | **Chat window is cramped on short laptop screens.** The fox stage takes 364 of 660 px, leaving little room for answers | Measured in preview at a 770 px viewport: header 68, fox 364, list 139, input 69 | `components/chat/ChatWidget.tsx`, `components/twin/TwinStage.tsx:42` | Use the existing compact fox layout by default when the viewport is under ~800 px tall | S |
| U6 | Medium | **One long page with 9 sections.** Visitors with one goal (recruiter vs client) scroll past content meant for the other | `app/page.tsx` section order; nav has 9 targets | `app/page.tsx`, `components/nav.ts` | Keep one page but tighten: merge Stats into the hero, and move Products after Projects so proof comes before offers. Case-study detail lives on `/work/*`, not the home page | M |
| U7 | Low | **Social proof missing.** No testimonials, LinkedIn or recommendations | No testimonial data in `lib/`; social links are now built but no `SOCIAL_*_URL` set | `lib/social.ts`, Vercel settings | Add your links in Vercel. Add testimonials only from real people with written permission (never invented) | S (your action) |
| U8 | Low | **Reduced-motion and screen-reader use verified only by unit tests**, not by hand | `docs/FINAL_QA_REPORT.md` known limitations | — | One manual pass with NVDA (Windows) and with "reduce motion" switched on | S |
| U9 | Low | **Typography scale is wide**: several hero lines in uppercase and spaced capitals compete with the headline | Hero has name, uppercase headline, uppercase subtitle and paragraph | `components/sections/Hero.tsx`, `app/globals.css` | Keep one uppercase line (the headline); set the subtitle in sentence case | S |

## Accessibility snapshot

| Check | Result |
|---|---|
| Lighthouse accessibility (live) | 100 mobile, 100 desktop |
| Keyboard | Skip to content, focus-visible rings, dialog focus restore (tested) |
| Images | All meaningful images have alt text; decorative 3D is `aria-hidden` |
| Motion | `prefers-reduced-motion` handled in 15 files; particles off when reduced |
| Forms | Chat input and project form have visible labels |
| Open item | Manual screen-reader pass (U8) |
