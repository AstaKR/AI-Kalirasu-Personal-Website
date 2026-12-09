# Implementation Roadmap: Kalirasu Digital Identity 3.0

Each stage ends with: tests + lint + type check + production build passing, a preview check at 1440 / 1280 / 768 / 390 / 360 px, and a commit. **Nothing is deployed to Vercel until Stage 8 passes.** Work happens on a feature branch (`redesign/digital-identity-3`); `main` keeps serving the current live site.

| Stage | Deliverable | Depends on | Needs from Kalirasu |
|---|---|---|---|
| 0 (quick fixes, can ship now) | Real stat values in HTML; `robots.ts` + `sitemap.ts`; set `GROQ_API_KEY` on Vercel | none | Groq key entered on Vercel |
| 2 Design system | New tokens, typography scale, spacing, `Button` / `MagneticButton` / `GlassPanel` / `SectionShell`, nav restyle, loading transition | Stage 1 | Approve the tagline and the palette swap |
| 3 Hero | Server-rendered hero shell + lazy R3F scene (particles, globe, energy ring, servers, cloud/security icons) + GSAP 9-step intro + parallax + static fallback | 2 | **Background-removed real portrait**; confirm the subtitle wording ("Technology Architect") |
| 4 Motion engine | GSAP/ScrollTrigger + Lenis wiring, `RevealText`, `Reveal`, `CursorLight`, `Parallax`, `PinnedSection`, animated stats, reduced-motion handling | 2 | none |
| 5 Story & projects | About, 6 expertise objects, pinned career timeline, 7 project showcases, services, products, contact | 4 | **Challenge / solution / stack / verified outcomes per project; screenshots** |
| 6 AI companion | `lib/ai` provider layer (HF primary, Groq fallback), knowledge base from `content/`, Tamil + English, suggested questions, state hook, tests | none (can run parallel to 3–5) | `HF_TOKEN` added to `.env.local` and Vercel by Kalirasu; Tamil copy review |
| 7 Device optimisation | Device tiers, DPR caps, particle counts, scene pausing, image/texture compression, keyboard nav pass | 3–6 | none |
| 8 QA & deploy | `docs/FINAL_QA_REPORT.md`, full test matrix, Lighthouse, merge to `main`, Vercel deploy | 7 | Final approval to publish |

## Order and estimates (rough)
1. **Stage 0:** about 30 minutes. It fixes real production bugs and doesn't depend on the redesign, so I recommend shipping it first.
2. Stage 2: half a day.
3. Stage 3: the largest stage, 1–2 days of build and tuning.
4. Stage 4: half a day to 1 day.
5. Stage 5: 1 day. Most of it depends on content arriving.
6. Stage 6: half a day to 1 day. It can be built in parallel.
7. Stages 7–8: 1 day.

## Risks and mitigations
| Risk | Mitigation |
|---|---|
| No cut-out portrait, so the hero depth sequence isn't possible | Use the existing composite as a "plate" with 3D overlays; swap in the cut-out when it's provided |
| Project outcomes not supplied | Showcases render only verified fields; empty fields are hidden, never filled with placeholders |
| Three canvases hurt mobile performance | One shared canvas; mobile tier; pause off-screen scenes |
| HF model weak at Tamil | Model is set by env var; Groq fallback; test Tamil answers before the switch |
| GSAP/Lenis/framer conflicts | Single ticker; framer only for component-level motion |
