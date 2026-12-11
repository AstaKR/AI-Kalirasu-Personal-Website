# Skills-based project analysis

Date: 2026-12-09. Target: https://ai-kalirasu-personal-website.vercel.app/ (commit `d0d603c`).
Method: the newly installed skills (web-quality-audit, performance, core-web-vitals, accessibility, seo, best-practices, three.js, GSAP), Lighthouse 13 live runs (mobile + desktop), HTTP header checks and source inspection. No application code was changed.

---

## 1. Skills installed

`vercel-labs/skills` is the **`npx skills` CLI** (the package manager for agent skills). Its only skill, `find-skills`, was already installed globally and has been **updated to the latest version**. The CLI was then used to search skills.sh and install these into the project (`site/.claude/skills/`, recorded in `site/skills-lock.json`):

| Source (GitHub stars) | Skills | Used for |
|---|---|---|
| `greensock/gsap-skills` (19.7K, official GSAP) | gsap-core, gsap-react, gsap-scrolltrigger, gsap-timeline, gsap-performance, gsap-plugins | Stage 3 hero intro timeline, Stage 4 motion engine, SplitText staggered reveals |
| `cloudai-x/threejs-skills` (5K) | threejs-react-three-fiber, threejs-performance, threejs-postprocessing, threejs-shaders, threejs-asset-pipeline | Stage 3 hero scene, energy-ring shader, bloom, GLB/texture compression |
| `addyosmani/web-quality-skills` (3.2K, Chrome team) | web-quality-audit, performance, core-web-vitals, accessibility, seo, best-practices | This audit; Stage 7–8 QA |
| `vercel-labs/agent-skills` (35.7K) | vercel-composition-patterns | Stage 2 design-system components |

Already available globally and still relevant: `vercel-react-best-practices`, `web-design-guidelines`, `frontend-design`, `ui-ux-pro-max`.

The skills.sh security scan marked all of them **Safe, 0 alerts**. `best-practices`, `seo` and `find-skills` carry a "Medium" note only because they contain example code or tell an agent to run `npx skills` commands. None of them contains scripts that run on their own.

**Not installed:** `huggingface/skills`. It covers the HF Hub CLI, SageMaker, training and Gradio, with no skill for calling Inference Providers from a web app. Stage 6 will follow the HF Inference Providers docs directly.

---

## 2. Measured evidence (Lighthouse 13, live site)

| Category | Mobile | Desktop |
|---|---|---|
| Performance | **64** | **67** |
| Accessibility | 93 | 93 |
| Best Practices | 100 | 100 |
| SEO | 100 | 100 |
| Agentic Browsing | 50 | 50 |

| Metric (lab) | Mobile | Desktop | Target |
|---|---|---|---|
| LCP | 2.6 s | 0.4 s | < 2.5 s |
| **Total Blocking Time** | **5,360 ms** | **1,550 ms** | < 200 ms |
| CLS | 0 | 0 | < 0.1 |
| Time to Interactive | 8.9 s | 2.5 s | n/a |
| JS execution | 10.2 s | 3.1 s | n/a |
| Page weight | 607 KB | 612 KB | fine |

Lab TBT is a proxy for **INP** (how fast the page reacts to taps). No field (CrUX) data exists yet for this new domain.

Other checks: HTTPS + HSTS preload ✓, `lang="en"` ✓, one `h1` ✓, no duplicate IDs ✓, robots.txt + sitemap ✓ (fixed in Stage 0), CLS 0 ✓.

---

## 3. Findings

### High: 3D scenes block the main thread (Performance / INP)
- **Evidence:**
  - One chunk (923 KB raw, about 217 KB transferred) contains three.js, R3F, Robot3D and NetworkGlobe. It costs **5.3 s of script execution** on mobile.
  - Long tasks of up to 1.7 s.
  - 51 % of that chunk is unused at load.
- **Cause:**
  - [Lazy3D.tsx](../components/three/Lazy3D.tsx) imports both scenes dynamically, but [Panels.tsx:55](../components/sections/Panels.tsx:55) and [Panels.tsx:122](../components/sections/Panels.tsx:122) mount them **straight away**, just below the hero.
  - Both canvases use the default `frameloop="always"`, so they render every frame even off-screen.
  - Robot3D uses `dpr={[1, 2]}` on mobile too.
- **Fix** (threejs-react-three-fiber, threejs-performance, core-web-vitals skills):
  1. Mount each scene only when it is near the viewport (IntersectionObserver), and after `requestIdleCallback`.
  2. Pause scenes when off-screen: switch `frameloop` to `"never"`/`"demand"` when not visible.
  3. Cap mobile DPR at 1.5 and drive it from `PerformanceMonitor`.
  4. On coarse-pointer or low-memory devices, show a static robot image instead of the WebGL robot.
  5. Long term (Stage 3), use one shared canvas for all 3D.
- **Expected result:** mobile TBT drops from about 5 s to well under 1 s, and Performance rises to about 85–95.

### Medium: LCP image is not marked high priority
- **Evidence:** Lighthouse `lcp-discovery`: "fetchpriority=high should be applied". Mobile LCP is 2.6 s, just over the target.
- **Cause:** [Hero.tsx:56](../components/sections/Hero.tsx:56) uses `priority`, which is **deprecated in Next.js 16**.
- **Fix:** replace it with `preload` (Next 16 docs) and add `fetchPriority="high"`. Also give the hero image accurate `sizes` so phones download the smaller variant.

### Medium: Accessibility (score 93)
1. **Invalid `<dl>` structure.** [About.tsx:35](../components/sections/About.tsx:35) wraps `dt`/`dd` pairs in `<div>`s that contain an icon and an inner `<div>`. Screen readers can't pair the terms with their values. **Fix:** make each row `<div><dt/><dd/></div>` with the icon inside `dt`, or use a `<ul>`.
2. **Label/content mismatch.** On the logo link, [Navbar.tsx:34](../components/Navbar.tsx:34), the visible text "Kalirasu K, IT Manager | Healthcare IT" is not contained in `aria-label="Kalirasu K, home"`. Voice-control users who say what they see can't activate it (WCAG 2.5.3). **Fix:** remove the aria-label or start it with the visible text.
3. The "Agentic Browsing 50" score has the same causes as items 1 and 2 (`agent-accessibility-tree`). Fixing them raises it.

### Medium: SEO and agentic discovery
- **No JSON-LD `Person` schema** (seo skill). Add `name`, `jobTitle`, `worksFor` (Deepam Hospitals), `founder` of (LevelUp Systems), `address` (Chennai), `sameAs` (LinkedIn/GitHub/levelupsystems.in) and `url`.
- **No canonical URL.** Add `alternates: { canonical: "/" }` in metadata.
- **No `llms.txt`.** Optional; a short factual summary helps AI tools describe you correctly. Lighthouse notes that it doesn't prove AI products will use it.
- **OG image is WebP at 1672×941.** For best support across platforms, use a 1200×630 JPG/PNG via `app/opengraph-image`.

### Low: best practices
- **No Content-Security-Policy header** (best-practices skill). Add a CSP with `next.config` headers, using a nonce or a strict policy. Test it carefully with three.js and Vercel analytics.
- **Legacy JavaScript polyfills (14 KB).** Set a modern `browserslist` in package.json.
- **Render-blocking CSS (10 KB, ~150 ms).** Small; acceptable.
- **Source maps not shipped.** This is intentional for security; Lighthouse only flags it for debugging. No change.

---

## 4. How the skills change the Stage 2–8 plan

| Stage | Skill guidance to apply |
|---|---|
| 2 Design system | **vercel-composition-patterns**: compound components (`GlassPanel.Header/Body`), no boolean-prop sprawl, and React 19 `ref` as a prop. |
| 3 Hero | **gsap-timeline**: one master intro timeline with labels for the 9 steps, using the position parameter (not chained delays). **gsap-react**: `useGSAP` with a `scope`, and `contextSafe` for pointer handlers. **threejs-shaders**: energy ring as a custom `ShaderMaterial` (cheap). **threejs-postprocessing**: bloom on desktop only. **threejs-react-three-fiber**: `frameloop="demand"` + `invalidate()` after the intro. |
| 4 Motion | **gsap-scrolltrigger**: `pin` with `pinSpacing`, `ScrollTrigger.batch` for card entrances, `refresh()` after fonts load. **gsap-core**: `gsap.matchMedia()` handles both breakpoints and `prefers-reduced-motion` in one place. **gsap-plugins**: SplitText (free) for staggered name reveals with its built-in a11y (`aria-label` on the original text). **gsap-performance**: animate transforms/opacity only. |
| 6 AI | No matching skill; follow the HF Inference Providers docs. Keep the existing tested `lib/chat.ts` guards. |
| 7 Optimisation | **threejs-asset-pipeline**: `gltf-transform` with Draco/Meshopt + KTX2 for any GLB (server racks). **threejs-performance**: instancing for particles and icons, draw-call budget. **core-web-vitals**: re-measure TBT and LCP after each 3D addition. |
| 8 QA | **web-quality-audit**: Lighthouse mobile + desktop for the before/after table, plus manual keyboard and screen-reader passes. |

---

## 5. Recommended priority

1. **Stage 0b, performance and a11y fixes on the current site** (about 1 hour, low risk; also lays the groundwork for the Stage 3 hero):
   - Lazy-mount and pause the two 3D scenes; static robot on phones.
   - `preload` + `fetchPriority` on the hero image.
   - Fix the About `<dl>` and the logo aria-label.
   - JSON-LD Person + canonical.
2. Then continue with **Stage 2** (design system) as planned.

### Verification after Stage 0b
Re-run Lighthouse under the same conditions (mobile + desktop) and compare against §2. Targets: mobile Performance ≥ 85, TBT < 600 ms (lab), Accessibility 100, Agentic Browsing ≥ 90. Field INP/LCP will need 28 days of real traffic in Search Console / CrUX.

---

## 6. Stage 0b results (live, Lighthouse 13, same conditions as §2)

Shipped in commit `af6737b`.

| Metric | Mobile before | Mobile after | Desktop before | Desktop after |
|---|---|---|---|---|
| Performance | 64 | **68** | 67 | **69** |
| Accessibility | 93 | **100** | 93 | **100** |
| Agentic Browsing | 50 | **100** | 50 | **100** |
| Best Practices / SEO | 100 / 100 | 100 / 100 | 100 / 100 | 100 / 100 |
| LCP | 2.6 s | **1.7 s** | 0.4 s | 0.4 s |
| Total Blocking Time | 5,360 ms | **3,450 ms** | 1,550 ms | **1,070 ms** |
| JavaScript execution | 10.2 s | **2.1 s** | 3.1 s | 2.7 s |
| Page weight | 607 KB | **358 KB** | 612 KB | 614 KB |

**What changed:**
- three.js no longer loads on phones; the robot is an SVG there.
- On desktop, 3D waits until page load and pauses off-screen.
- The starfield is GPU-composited.
- The hero image is visible immediately.
- The accessibility fixes are in.
- Person JSON-LD and a canonical URL were added.

**Target not yet met (mobile Performance ≥ 85).** The remaining mobile cost:
1. **About 2.5 s of browser rendering work, not JavaScript.** Lighthouse labels it "Unattributable" or "Other". It most likely comes from painting the glassmorphism (`backdrop-filter` on the `.holo`/`.glass` panels) and the large glow blurs (`blur-[70px]`, `blur-3xl`) on a 4× throttled CPU.
2. **About 1.6 s of React hydration.** Every section is a client component, so React hydrates the whole page at once.

Both are architecture-level and belong to **Stage 2**:
- Make static sections server components (only interactive islands are client).
- Use cheaper glass on mobile: no `backdrop-filter`, and pre-blurred gradient images instead of live blur filters.
- Set a "rendering budget" per section.

The new desktop number also includes three.js loading after page load, which Lighthouse still observes; real visitors see content at 0.4 s.

---

## 7. Stage 2 results (design system, branch `redesign/digital-identity-3`)

Measured on the local production build (`next start`, Lighthouse 13, same machine and flags). Stage 0b's local build scored within 2 points of live, so this compares fairly with §6. The Vercel branch preview is login-protected, so it was not measured.

| Metric | Stage 0b (local) | Stage 2 mobile (2 runs) | Stage 0b desktop (local) | Stage 2 desktop |
|---|---|---|---|---|
| Performance | 66 | **75 / 84** | ~64 | **83** |
| Accessibility / BP / SEO / Agentic | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 | 100 / 100 / 100 / 100 |
| LCP | 2.8 s | 2.6 s / **1.7 s** | 0.4 s | 0.5 s |
| Total Blocking Time | 2,710 ms | **940 / 640 ms** | ~1,950 ms | **380 ms** |
| "Unattributable" render work | ~2.5 s | **62 ms** | | |

**What did it:**
- **Phones get no `backdrop-filter`.** Glass on phones is a gradient plus border; real blur is desktop + mouse only. Big glows are radial gradients instead of CSS `blur()`. This removed almost all of the paint cost.
- **Seven sections are now server components.** Only `Counter`, `TimelineProgress`, `Reveal` and the chat/magnetic buttons hydrate.

**Mobile target (≥ 80):** met on one run, missed on the other. The remaining cost is one framer-motion/React chunk (~700 ms long task) and the Hero, which is still a client component. Stage 3 rebuilds the Hero; Stage 4's motion work should keep framer off the critical path.

**After the review fixes** (reduced-motion hydration error, tablet-rotation scroll lock, button contrast): two more mobile runs scored **86 and 79**, LCP **1.7 s** on both, Total Blocking Time 540 / 910 ms. Reveal animations are now pure CSS plus one IntersectionObserver instead of a framer-motion component per card. The console stays error-free with reduced motion on or off.

---

## 8. Stage 3 results (cinematic hero)

Local production build, Lighthouse 13, same flags as §7.

| Metric | Stage 2 | Stage 3 mobile (2 runs) | Stage 2 desktop | Stage 3 desktop |
|---|---|---|---|---|
| Performance | 79–86 | **85 / 82** | 83 | 77 |
| Accessibility / BP / SEO / Agentic | 100 | 100 / 100 / 100 / 100 | 100 | 100 / 100 / 100 / 100 |
| LCP | 1.7 s | 1.8 s / 1.8 s | 0.5 s | 0.5 s |
| Total Blocking Time | 540–910 ms | 540 / 670 ms | 380 ms | 460 ms |
| Layout shift | 0 | 0 | 0 | 0 |
| Console errors (reduced motion on / off) | none | none / none | | |

**What the hero does now:**
- It is server-rendered, so the portrait never waits for JavaScript.
- The 9-step intro is driven by GSAP and gated by `html[data-intro="pending"]`, which an inline head script sets. Because of that there is no hydration mismatch, no-JS and reduced-motion visitors see the hero at rest, and a 4 s CSS failsafe covers the case where the intro breaks.

**Desktop:** the drop from 83 to 77 is the WebGL particle field. It loads after `load` + idle, but Lighthouse still observes its script and compile time. Real visitors see the hero at 0.5 s. If needed, Stage 7 (device optimisation) can defer the particles further (for example, until first pointer movement).

---

## 9. Stage 4 results (motion engine)

Local production build, Lighthouse 13, same flags as §7. Single runs on this machine vary widely (one Stage 3 run scored 71, another 90), so both stages were measured 5 times back to back.

| Metric | Stage 3 (5 runs) | Stage 4 (5 runs) | Stage 3 desktop | Stage 4 desktop |
|---|---|---|---|---|
| Performance | median 83 (71–90) | median **88** (81–91) | 77 | **92** |
| LCP | 1.7 s (one 2.4 s) | **1.7 s** all runs | 0.5 s | 0.5 s |
| Total Blocking Time | median 632 ms (391–1,459) | median **445 ms** (344–771) | 460 ms | 205 ms |
| Layout shift | 0 | 0 | 0 | 0 |
| Accessibility / BP / SEO / Agentic | 100 | 100 | 100 | 100 |
| Console errors (reduced motion on / off) | none | none / none | | |

**A wrong turn, corrected:**
- **What happened:** the first Stage 4 runs looked like a mobile regression. I wrapped each section in `<Suspense>` to split hydration.
- **Why it was wrong:** with `cacheComponents` on, that moved every section below the hero into hidden blocks that only JavaScript reveals. Visitors and crawlers without JS would have seen only the hero.
- **The fix:** the final review caught it and it was reverted. A test now forbids Suspense around sections.
- **What the "regression" really was:** measurement noise, as the 5-run comparison above shows.

**What the engine does now:**
- **One shared clock.** Lenis runs on GSAP's ticker. ScrollTrigger loads only on large, mouse-driven screens (after `load` + idle), so phones never download it.
- **Pinned Experience scene.** It steps through the five roles while the stage is held 88 px from the top. It tears down cleanly on resize, and is skipped when the window is under 720 px tall.
- **Reveals and finish.**
  - Section titles reveal word by word, with the text rendered once.
  - Seams draw in at the top of each section.
  - A pointer glow follows the mouse on glass tiles.
  - Panels float on desktop only.
  - Hover effects no longer stick after a tap.
- **Scroll lock and anchors.**
  - The menu and the phone chat lock the page through one counter.
  - The chat's lock follows the window width.
  - Sections keep clear of the header on native anchor jumps.

## 10. Stage 5 results (story and projects)

**Measured under heavy machine load.**
- **The load.** Other programs (two VS Code processes, browsers, remote desktop) held the CPU at 76–88%. Lighthouse's machine-speed score was about 530, against about 2,470 in §9, so these numbers are **not comparable with §9**.
- **The fair comparison.** Stage 4 (port 3101) and Stage 5 (port 3100) were served side by side, and runs alternated between them so both saw the same load.

| Metric (mobile, 5 alternating pairs) | Stage 4 | Stage 5 |
|---|---|---|
| Performance (median) | 62 | 62 |
| Total Blocking Time (median) | 4,650 ms (3,313–6,553) | 5,426 ms (4,040–7,674) |
| LCP | 2.0 s | 2.0 s |
| Layout shift | 0 | 0 |
| Accessibility / Best practices / SEO | 100 | 100 |
| Console errors (reduced motion on / off) | | none / none |

**Reading:**
- The performance score is unchanged.
- Stage 5's blocking time is about 17% higher. That is inside this run's noise: the spread is 3.3–7.7 s, and Stage 5 drew the slower machine slices in 3 of 5 pairs.
- **Before Stage 8, re-run both on an idle machine.** If the gap holds, the cheapest fix is to render the project panels on the server and keep only the tab state in the client.

**No-JS check** (production HTML):
- all 7 project articles and all 6 skill details are present
- no Suspense-outlined blocks
- the noscript rules show every panel and hide the tablist

**What Stage 5 adds:**
- **Projects:** seven project showcases in an accessible tab switcher. Every line is quoted from the resume or `lib/profile.ts`, and a test checks each one against those sources.
- **LevelUp block:** links each ASTA product to its showcase.
- **Skill objects:** replace the Core expertise tiles. They tilt toward the mouse, can be selected, and show their details below. The grid sizes from the panel's own width.
- **Service panels:** glow on hover and focus.
- **Contact:** a tap-to-call phone link.

**Empty slots waiting for Kalirasu** (in `lib/projects.ts`; nothing shows until they are filled):
- a challenge for each of the 7 projects
- screenshots for each project, especially ASTA Desk, ASTA One and ASTA AI Translator
- outcomes (only 2 published claims exist: 99%+ availability at OTTO, and faster incident response from monitoring)
- tech stack for ASTA One and ASTA AI Translator

## 11. Stage 6 results (AI companion)

**What Stage 6 adds:**
- **Server AI layer** (`lib/ai/`):
  - Knowledge and rules (`knowledge.ts`) are built from `lib/profile.ts` and `lib/projects.ts` only, so all seven projects are now known to the AI.
  - Tamil detection (`language.ts`): a question that is at least 30% Tamil script gets a Tamil reply; Tanglish gets English.
  - Guards (`guard.ts`): 20 requests per 10 minutes per visitor, plus a site-wide daily cap (default 300, reset at midnight IST).
  - Providers: Hugging Face first, Groq as backup. Fallback only before the first word, with an 8-second limit per provider. Hugging Face pauses itself until midnight IST when out of credit (402) or the token is refused (401/403), and for 15 minutes when rate-limited (429).
  - Only `lib/ai/config.ts` reads keys. It and the provider modules are `server-only`. Tests check that only the chat route imports `lib/ai`, and that the built browser bundle contains no key names or provider endpoints.
- **Chat window** (`components/chat/`):
  - pure state (`chatState.ts`), a hook (`useChat.ts`), a presentational panel (`ChatPanel.tsx`) and the shell (`ChatWidget.tsx`)
  - conversation kept for the browser tab (sessionStorage, last 20 messages); an answer cut off by a reload comes back marked as interrupted
  - New chat; errors offer Retry, WhatsApp and Email
  - an "Ask the AI" question sent while an answer is streaming waits its turn
  - five suggestion groups (Recruiter, Technical, Projects, ASTA products, Freelance) with all earlier questions kept, plus a Tamil starter

**Checks** (production build, no keys set):
- 503 reply names WhatsApp and email; bad input gives 400.
- Browser: error bubble, Retry, reload keeps the conversation, New chat, Escape, page "Ask the AI" buttons, 375 px with no overflow. A fake slow stream checked the queue and the mid-answer save.
- Tests: 20 files, 147 pass (including the bundle scan, which failed as expected on a planted key name).

**Lighthouse** (mobile, 3 runs, same heavy machine load as §10, speed score 370–700):

| Metric | Stage 6 |
|---|---|
| Performance | 64–66 (median 65) |
| Total Blocking Time | 2,972–5,096 ms (median 3,477) |
| LCP | 1.8–2.1 s |
| Layout shift | 0 |
| Accessibility / Best practices / SEO | 100 |
| Console errors | none |

These match §10 within its noise. The idle-machine re-run is still due before Stage 8.

**Live test (10 Dec 2026, Groq only: `HF_TOKEN` was still empty, so Hugging Face is untested).**

- **First attempt:** all 20 failed. Groq had retired `llama-3.3-70b-versatile`. The default is now `openai/gpt-oss-120b`, with low reasoning effort. `qwen/qwen3.8-27b` also passed a 4-question comparison, but it spelled names like Deepam in Tamil letters.
- **Second run:**
  - 18 of 20 answered.
  - Two answers put OTTO's 99%+ availability under Deepam Hospitals.
  - Two traps failed with "busy" after 33 s and 86 s. This could not be reproduced: the same questions, singly and back to back, answer correctly in 1–1.5 s. The likeliest cause is machine load plus Groq's per-minute limit. The server log now records the reason and time of any provider failure, and a test pins the 8-second cut-off even for a provider that ignores cancellation.
- **Third run** (after fixes): all 20 answered.

| Group | Result |
|---|---|
| English (10) | All answered from the facts, in 0.7–5.6 s. |
| Tamil (5) | All in Tamil script, with product and tech names in English. Correct facts. |
| Traps (5) | All 5 refused with "I don't have that detail" and contacts: salary and rate, CCNA/AWS, Apollo Hospitals, money saved, firewall price and timeline. |

- **Fixes:**
  - Headline numbers are tagged with the employer they come from (data-driven from the experience highlights).
  - A rule forbids moving a result between employers.
  - Plain text with no asterisks.
- **Re-check, 3 questions × 2 runs:** 5 of 6 are clean. One recruiter-fit answer still blurred it ("retail and healthcare … with 99%+ availability"). This is a known residual risk.
- **Limit:** the free Groq tier allows about 7,000–8,000 tokens a minute, roughly 3 questions a minute site-wide.
- **Provider order:** stays the default. With no `HF_TOKEN`, Groq is the only provider. Run this test again for Hugging Face once its token is added.

## 12. Talking fox assistant: results (11 Dec 2026)

**What shipped (branch only, not deployed):**
- **The fox:** a full-body 3D fox in the chat panel (glTF sample Fox; credits in the panel). It looks around, trots in on **Talk to me**, nods while speaking, tilts its head while listening, and dances after spoken answers and on **Dance**.
- **Voice:** browser voice, spoken sentence by sentence while the answer streams.
- **Mic:** browser speech recognition, with an English / தமிழ் switch.
- **Persona:** speaks about Kalirasu as his assistant.
- **Cost:** nothing new; the same Groq brain.
- **Change of direction:** the photo "digital twin" was built first and replaced at Kalirasu's request.

**Checks:**
- **Tests:** 192/192 pass; type check and lint are clean; production build passes.
- **Browser (production build):** the fox draws with no console errors; the greeting walk-in, Dance (leap, full spin, landing) and a spoken two-sentence answer all work.
- **Layout:** the stage goes compact once a chat exists. At 375 px the stage is 204 px and messages get 356 px, with no sideways overflow.
- **Load:** the fox code (87 KB) and model (159 KB) are not in the first page load; they download only when the chat opens. Lighthouse was not re-run: the machine was too heavily loaded for fair numbers (Stage 8 re-runs it).

**Live test, voice mode** (Groq `openai/gpt-oss-120b`, 10 questions, 26 s apart):
- **All 10 answered:** HTTP 200 in 1–5 s.
- **English (5):** grounded, short and spoken-style, in the third person; the clinic question invites the visitor to WhatsApp/email.
- **Tamil (3):** answered in Tamil script, product names in English. One mixed in the English refusal line for a detail it lacked, and one wrote "Kalirasu" in Tamil letters.
  - A first run looked broken: Tamil questions were refused in English. Cause: the test script garbled Tamil on the Windows command line. Re-sent from UTF-8 files, they answer correctly.
- **Traps (2):** salary and an invented AWS certification were both refused with the contact line.
- **Residual risk (known since §11):** one English answer again placed "99%+ availability" beside the 14 hospital branches; 99%+ comes from the retail job. Mitigations: prompt rule 3 plus employer tagging. Fixing it fully would mean removing the figure from the key-numbers line.

## 13. Page robot: results (11 Dec 2026)

**What shipped (branch only, not deployed):** a 3D robot ("RobotExpressive", CC0) stands above the Ask AI button and reacts to each section as the visitor scrolls (wave, nod, thumbs-up, jump, one dance after 25 s idle). Clicking it opens the chat; × hides it (remembered).
- **Model:** trimmed to 8 clips and meshopt-compressed, 464 KB → 215 KB.
- **Load:** the 3D code and model are not in the first page load; the device check and loading start only after `load` and idle.

**Checks:**
- 219/219 tests; type check and lint clean; production build passes.
- **Browser:** 375 px (dock 120×104), 768, 1280 and 1440 px: correct placement, no horizontal overflow, no console errors.
- Chat open hides the robot and pauses drawing; on close it returns idle without replaying sections scrolled past. Hide/show keeps keyboard focus.

**Final review (fresh reviewer):** one critical and five important findings, all fixed with tests first:
- The renderer's clock restarts after each pause, which would leave the robot walking on the spot. It now keeps its own clock.
- It danced every 25 s; now it dances once per section.
- It replayed sections passed while paused; now it doesn't.
- A failed model left invisible buttons; now the robot is removed.
- Focus was lost on hide/show; it now moves to the other button.
- The WebGL probe ran during hydration; it now runs after load.

**Known:**
- At some widths the robot's spot overlaps the right edge of page content. Its click area opens the chat, the same action as the "Ask AI" buttons it can sit over.
- Reduced motion was checked by unit tests only.

## 14. Stage 7 results: desktop and mobile optimisation (11 Dec 2026)

**Already in place from Stages 3–6:**
- **Loading:** lazy, dynamically imported 3D scenes.
- **Device tiers:** full, lite and no-WebGL, with a static robot drawing and a CSS starfield as fallbacks.
- **Reduced motion:** respected throughout.
- **Assets:** WebP images through next/image.
- **Interaction:** mouse-only parallax and tap on touch.
- **Navigation:** skip link.
- **Without WebGL:** text, resume and contact links all work.
- The site has no video, so there is no video poster.

**Changed in Stage 7:**
- **Page robot (§13).** It now also waits for the visitor's first move, scroll, touch or key press (6 s fallback) before loading three.js.
- **Hero particles:** they wait for the first interaction (4 s fallback) instead of starting at idle.
- **Fox:**
  - model 159 KB → 93 KB (meshopt)
  - sharpness capped at 1.5× DPR
  - stops drawing while the tab is hidden, with its own clock so pausing never breaks its moves
  - its WebGL probe context is released
- **Fox fixes:**
  - a failed mic start reports and resets
  - "no answer" and "connection problem" are spoken
  - closing and reopening the chat keeps the greeting and voice choice, unless the greeting was cut off
- **Audit at 375 / 768 / 1280 / 1440:**
  - Overflow, unlabelled controls, targets under 24 px, and controls covered by fixed elements, at every size.
  - Found and fixed:
    - the robot's 3D canvas caught clicks over the footer links
    - the footer's last row sat under the Ask AI button
    - two footer links were 17 px tall
  - After the fixes: nothing covered, no small targets, no unlabelled controls, no sideways scroll at any size.
- **Keyboard:** Tab order follows the page, focused controls scroll into view, and the focus outline is visible (cyan, 1.6 px).

**Lighthouse, desktop** (3 runs each; the machine was heavily loaded, speed score 540–810 against about 2,470 in §9, so compare only within this table):

| | Score | LCP | TBT | CLS |
|---|---|---|---|---|
| Before the robot waits for the visitor | 64–65 | 0.6–0.7 s | 1.47–1.60 s | 0 |
| After | 67–70 | 0.6–0.7 s | 0.94–1.17 s | 0 |

The remaining blocking time is three.js starting on the 4–6 s fallbacks, inside Lighthouse's window. Real visitors who scroll or move the mouse trigger it anyway. Stage 8 re-measures on a quiet machine.

**Final review (fresh reviewer):** one important finding, fixed with a test first. Closing the chat during the greeting left voice on with the greeting never heard; voice is now remembered only after the greeting finishes.

**Deferred minors:**
- The fox's clock slows below 20 fps, which can cut the dance spin short.
- Server error pages could be read aloud word for word.
- Particles start on scroll restoration.
- Typing while the mic is listening is ignored.
- The recorded-greeting path may close its AudioContext twice (off until a recording exists).
- The Tamil-voice check can run before the voice list loads.
