# Stage 5 Story and Projects Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development (recommended) or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Seven verified project showcases in an accessible switcher, interactive skill objects, richer Services, Products, About and Contact. Every word is traceable to `lib/profile.ts` or the resume.

**Architecture:**
- **Content in data files.** All content lives in `lib/profile.ts` and a new `lib/projects.ts`, which builds the three product projects from `profile.products`.
- **Server-first sections.** Sections stay server components.
- **Small client islands.** Interactivity is limited to the switcher, the skill objects and the deep-link handler.
- **A test pins facts to their sources.** It checks every quoted line against the resume text and the profile data.

**Tech Stack:** Next.js 16 (cacheComponents), React 19, Tailwind v4, framer-motion 15, Stage 4 motion utilities, vitest 5.

**Spec:** `docs/superpowers/specs/2026-12-10-stage5-story-projects-design.md`. Its "Resolved after the builder check" section is binding, and holds every exact string.

## Global Constraints

- **No new sentences.** Every intro and work line is verbatim from the resume or `profile.ts`. Employer-prefixed networking lines are verbatim after their `Employer: ` prefix.
- **Outcomes.** The allow-list holds exactly two strings:
  - "System availability above 99% across 85+ EBO stores and the corporate office"
  - "Centralized monitoring with Grafana and Prometheus cut incident response time"
- **Empty data hides its section.** No "Challenge" heading and no screenshot slot render while the data is empty.
- **No `<Suspense>` around sections,** and never branch on motion prefs in render.
- **Server HTML.** All text of all seven projects is in the server HTML. Without JS every panel is readable and the tablist is hidden.
- **Hover rules** only under `(hover: hover)`. Tilt applies only with `no-preference` and `pointer: fine`.
- **Budgets** (5 mobile runs vs the Stage 4 medians):
  - Performance ≈ 88
  - TBT ≈ 445 ms
  - LCP 1.7 s
  - CLS 0
  - Accessibility 100
  - no console errors, with motion on or off
- No merge to `main` and no deploy.

## Review Focus

1. **Deep link on first load** (`/#projects-retail-it-operations`) while the pinned Experience section above is settling: the right project is selected and the page ends up at Projects, not mid-pin.
2. **Keyboard use of the tablist:** arrow keys, Home and End. Focus moves with the selection, only the active tab is in the tab order, and hidden panels are unreachable.
3. **No-JS:** all seven panels show, the tablist is gone, and the deep-link anchors from Products jump to the right article.
4. **Phone chip row with 7 long names at 360 px:** it scrolls sideways inside itself, and the page has no horizontal overflow.
5. **Skill objects on touch:** a tap selects the skill (no stuck tilt), and a second tap on the same skill keeps it selected.

---

### Task 1: Content data with traceability

**Files:**
- Create: `lib/projects.ts`
- Modify: `lib/profile.ts`
- Modify: `components/sections/About.tsx`
- Test: `tests/projects.test.ts`

**Interfaces (produces):**
- **`profile.products[i].id`:** `"asta-desk" | "asta-one" | "asta-ai-translator"`.
- **`profile.aboutHeading`:** "I keep every branch online, so the people inside can focus on patients and customers." (moved verbatim).
- **`profile.aboutFacts`:** `{ icon: "pin" | "languages" | "education" | "clock"; label: string; value: string }[]`, holding the four current facts verbatim.
- **`lib/projects.ts`** exports:
  - `type Project` (spec §1)
  - `projects: Project[]`, seven entries in spec order, with ids:
    - `asta-desk`, `asta-one`, `asta-ai-translator`
    - `multi-site-it-infrastructure`, `retail-it-operations`
    - `networking-and-cybersecurity`, `cloud-and-automation`
  - `PUBLISHED_OUTCOMES: readonly string[]` (the two strings)
  - `workHeading(p): "What it does" | "What I did"`
  - The three product entries spread `profile.products[i]` (name, status, intro = description, link) and add the scope, work and stack from spec Resolved #1.
  - A header comment explains how to fill `challenge`, `outcomes` and `screenshot`.
- **`About.tsx`** reads `profile.aboutHeading` and `profile.aboutFacts` (icon name → lucide component map). The rendered text is unchanged.

- [ ] **Step 1: Write the failing tests** in `tests/projects.test.ts`:
  - Load the resume text (HTML stripped of tags, `&nbsp;`/`&amp;` decoded, whitespace collapsed) and `JSON.stringify(profile)` with whitespace collapsed.
  - The project ids and names, in order, match the spec.
  - **Traceability:**
    - every `intro` is a substring of the profile JSON
    - every `work` item, after stripping `/^(OTTO Clothing|Deepam Hospitals|LevelUp Systems): /`, and a trailing period, is a **case-insensitive** substring of the resume text or the profile JSON
  - Every `outcomes` item is in `PUBLISHED_OUTCOMES`. `PUBLISHED_OUTCOMES` equals the two strings exactly.
  - No project has `challenge` or `screenshot` (update when Kalirasu supplies them).
  - `workHeading` returns "What it does" for the three products and "What I did" for the other four.
  - The three product projects take their `status` and `link` from `profile.products`.
  - `profile.aboutHeading` and the four `aboutFacts` values equal today's strings.
  - The About server markup contains the heading and all three `profile.about` paragraphs verbatim.
  - **Plan-level rulings on spec strings** (they keep the "no new sentences" rule testable):
    - ASTA Desk work items are the single words from its description: ["Sales", "Quotations", "Customers", "Inventory", "Service", "Billing", "Follow-ups"].
    - The LevelUp networking item is "LevelUp Systems: Office networks (managed switches, VLANs, Wi-Fi)". The spec's "Delivered office networks" is not a contiguous phrase in the resume.
- [ ] **Step 2: Run** `npx vitest run tests/projects.test.ts`. Expected: FAIL (module missing).
- [ ] **Step 3: Implement** the profile additions, `lib/projects.ts` and the `About.tsx` refactor.
- [ ] **Step 4: Run** `npx vitest run`, tsc and eslint. Expected: all pass. If a traceability check fails, fix the string to match the source; never the test.
- [ ] **Step 5: Commit:** `feat(content): verified project data and About copy in profile`.

### Task 2: Projects switcher, deep links, nav and Products

**Files:**
- Create: `components/sections/Projects.tsx` (server)
- Create: `components/sections/projects/ProjectSwitcher.tsx` (client)
- Create: `components/sections/projects/ProjectLink.tsx` (client)
- Modify: `components/sections/Products.tsx`
- Modify: `components/nav.ts`
- Modify: `components/SideRail.tsx`
- Modify: `app/page.tsx` (`<Projects/>` after Experience)
- Modify: `app/layout.tsx` (noscript rule)
- Modify: `app/globals.css`
- Test: `tests/projectsSection.test.tsx`

**Interfaces:**
- **`Projects`:**
  - `Section id="projects"` with a `SectionHeading`. The eyebrow is "Projects" and the title is plain text: "Projects I've run and built". This heading copy is design chrome, not a fact; record it as a ruling.
  - It renders `<ProjectSwitcher projects={projects} />`.
- **`ProjectSwitcher({ projects })`:**
  - **Markup:** `<div data-project-tabs role="tablist" aria-label="Projects" aria-orientation="vertical">`.
  - **Tabs:** one `<button role="tab" id="tab-<id>" aria-controls="projects-<id>" aria-selected tabIndex>` per project, showing the name plus a kind/status chip.
  - **Panels:** one `<article id="projects-<id>" role="tabpanel" aria-labelledby="tab-<id>" data-project-panel hidden={!active}>` per project.
    - Contents: context, status, intro, "Scope" list, optional "Challenge", `workHeading` list, "Stack" chips, optional "Outcomes" with a check icon, optional screenshot (`next/image`), optional link, and an `AskButton` with the prompt `Tell me about Kalirasu's <name> work.`
  - **Initial state:** active is 0 in render.
  - **After mount:**
    - If `location.hash` matches `#projects-<id>`, select it, then `afterLoadIdle` → scroll to `#projects` via `getLenis()?.scrollTo(el, { offset: -70 })`, falling back to `scrollIntoView`.
    - Listen for the `select-project` CustomEvent (`detail.id`).
    - Keyboard: ArrowUp/Left = previous, ArrowDown/Right = next (wrapping), Home and End. Focus follows the selection.
  - **Panel swap:** a CSS crossfade (`.project-panel` fades in over 300 ms, plus a 12 px lift under `no-preference`).
- **`ProjectLink({ id, children, className })`** (client):
  - Renders `<a href="#projects-<id>">`.
  - `onClick`: `preventDefault`, dispatch `select-project`, then scroll to `#projects` (same helper).
  - Used by the Products tiles: "See the project →".
- **Products:**
  - A LevelUp company block: name, the verbatim resume phrase "software and IT services company for healthcare, retail and SMB clients", and the website link.
  - Tiles: each keeps its status, category, name and description, adds a `ProjectLink`, and keeps ASTA Desk's external link.
- **Nav and rail:**
  - The `navItems` Projects entry gets id `projects`.
  - SideRail items: Home, About, Experience, Services, `projects/Projects` (Code2), `products/LevelUp` (Rocket), `stats/Impact`, Contact.
- **noscript** (in `layout.tsx`): add `[data-project-tabs]{display:none!important}[data-project-panel][hidden]{display:block!important}`.
- **CSS:**
  - At lg: a grid with the tablist left (260 px) and the panel right.
  - Below lg: the tablist is a horizontal `overflow-x:auto` row with `scroll-snap`, and the chips don't wrap.

- [ ] **Step 1: Write the failing tests** in `tests/projectsSection.test.tsx`:
  - Projects markup holds 7 tabs and 7 articles. Each name appears in exactly one tab and one article heading.
  - Exactly one article lacks `hidden`. The first tab has `aria-selected="true"` and `tabindex="0"`; the others have `-1`.
  - `aria-controls` equals the article ids.
  - The markup has no "Challenge" text.
  - "What it does" appears 3 times and "What I did" 4 times.
  - Both published outcomes appear.
  - `layout.tsx` noscript contains `[data-project-tabs]` and `[data-project-panel][hidden]`.
  - The `navItems` Projects id is `projects`, and the SideRail source contains `"products"` with the label `LevelUp`.
  - Products markup has 3 `href="#projects-asta-…"` links and the LevelUp phrase verbatim.
  - `page.tsx` renders `<Projects />` after `<Experience />`.
- [ ] **Step 2: Run** `npx vitest run tests/projectsSection.test.tsx`. Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks and build. Expected: all pass.
- [ ] **Step 5: Browser check** (prod build):
  - **Clicks and keys:** clicking tabs swaps the panel. Arrow, Home and End keys work.
  - **Deep links:**
    - `/#projects-retail-it-operations` on first load selects Retail and lands at Projects.
    - A Products "See the project" link selects the right project and scrolls.
  - **Phones:** at 360 px the chip row scrolls and page overflow is 0.
- [ ] **Step 6: Commit:** `feat(projects): verified project showcases in an accessible switcher`.

### Task 3: Skill objects, Services panels, Contact links

**Files:**
- Create: `components/sections/SkillObjects.tsx` (client)
- Modify: `components/sections/Panels.tsx` (CoreExpertise uses SkillObjects)
- Modify: `components/sections/Cards.tsx`
- Modify: `components/sections/Hire.tsx`
- Modify: `app/globals.css`
- Test: `tests/storyInteractions.test.tsx`

**Interfaces:**
- **`SkillObjects({ items })`:**
  - **Grid:** six `<button aria-pressed>` tiles (icon orb plus title) with `data-tilt`. Selected is 0 by default.
  - **Detail strip** below, `aria-live="polite"`: the selected skill's description, tags, and an `AskButton` with `What experience does Kalirasu have in <title>?`.
  - **All six descriptions are in the HTML:** non-selected ones sit in the strip with the `hidden` attribute, and noscript shows them all.
  - **Tilt:** a pointermove handler sets `--rx/--ry` (max 6°) only when `rich`. CSS applies `transform: perspective(600px) rotateX(var(--rx)) rotateY(var(--ry))` under `(hover: hover) and (pointer: fine)` with `no-preference`, and resets on leave.
- **Services:**
  - Same copy and the same WhatsApp link and message.
  - The panel gets `data-glow`, an icon orb that scales and glows on hover/focus-within (CSS under `(hover: hover)`, plus focus-within), and tags that are always visible.
- **Contact:** the phone in the footer becomes `<a href="tel:+918870146788">`. Everything else is unchanged.

- [ ] **Step 1: Write the failing tests:**
  - **SkillObjects:** markup has 6 `aria-pressed` buttons, only the first is `true`, and all 6 descriptions are present.
  - **Services:** markup contains every `profile.services` title and description verbatim, and 6 WhatsApp hrefs equal to `whatsappLink("Hi Kalirasu, I saw your website. I need help with: <title>.")`.
  - **Contact markup:**
    - `href="tel:+918870146788"`
    - the WhatsApp href equals `whatsappLink("Hi Kalirasu, I saw your website.")`
    - the email href equals `emailLink("Hello from your website")` (with `&body=`)
    - the resume href equals `profile.contact.resume`, and the file exists in `public/`
  - **Tilt CSS** sits inside a block requiring `hover: hover`, `pointer: fine` and `no-preference`.
  - **noscript** shows the skill descriptions.
- [ ] **Step 2: Run.** Expected: FAIL.
- [ ] **Step 3: Implement.**
- [ ] **Step 4: Run** the full checks and build. Expected: all pass.
- [ ] **Step 5: Browser check:**
  - Skill tap and keyboard select update the strip.
  - Tilt works on desktop.
  - Services glow works.
  - The contact links have the right targets.
- [ ] **Step 6: Commit:** `feat(story): skill objects, interactive service panels, tap-to-call`.

### Task 4: Verify, record, push

- [ ] **Step 1: Lighthouse** on the local production build: mobile ×5, desktop ×1, and errors-in-console with and without forced reduced motion. Expected: within the budgets (medians).
- [ ] **Step 2: No-JS check.** Fetch the production HTML. All seven project articles and all six skill descriptions are present, with no `hidden id="S:` blocks.
- [ ] **Step 3:** Append `docs/SKILLS_ANALYSIS.md` §10 (Stage 5 results, including the list of empty slots waiting for Kalirasu). Commit `docs: Stage 5 results`.
- [ ] **Step 4:** After the final review and its fix pass, push `redesign/digital-identity-3`.
