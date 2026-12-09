# Stage 5: Professional story and project experiences — design

Status: draft for approval · Branch: `redesign/digital-identity-3` · Builds on Stages 2–4.

## Intent

Turn the site's story sections into a premium, interactive account of Kalirasu's work, so a recruiter or client understands within a minute:
- what he runs today
- what he has built
- what he can do for them

Every word must be traceable to the existing site copy (`lib/profile.ts`) or his resume (`resume/Kalirasu_K_IT_Manager_Resume_2026.html`). Kalirasu chose to build now from existing facts and fill gaps (screenshots, challenges, measured results) later without code changes.

## Goals

1. **About:** an immersive personal introduction built from the portrait and the three existing About paragraphs.
2. **Expertise:** the six existing skills become interactive "skill objects".
3. **Career:** the Stage 4 pinned timeline, unchanged.
4. **Projects:** seven showcases in a switcher (option A, chosen by Kalirasu):
   - ASTA Desk
   - ASTA One
   - ASTA AI Translator
   - Multi-site IT infrastructure
   - Retail IT operations
   - Networking and cybersecurity
   - Cloud and automation
5. **Services:** the six existing services become interactive panels, each with an enquiry action.
6. **Products:** a LEVELUP SYSTEMS block showcasing the three ASTA products, linking to their showcases.
7. **Contact:** a premium contact block with working WhatsApp, email and resume links.
8. **One project data file** (`lib/projects.ts`), with explicit empty slots that Kalirasu can fill later.

## Non-goals

- New facts, metrics, customer names or certifications.
- AI chat changes (Stage 6).
- Device-tier tuning (Stage 7).
- New 3D scenes.
- Changes to the Hero (Stage 3) or the Experience timeline (Stage 4).

## Anti-goals (a failure even if it works)

- **Invented facts.**
  - Any sentence not backed by `profile.ts` or the resume.
  - Any "challenge" or "outcome" written as if verified when it isn't.
  - Any number not already published by Kalirasu.
- **Empty-looking showcases.** A missing fact means the block is left out, never shown as a placeholder on the live page.
- **Hidden content.** Any project, service or skill text missing from the server HTML, or unreadable without JavaScript.
- **Lost content.** Losing any current career or service content. The brief says "preserve existing career and service content".
- **Worse metrics.** Accessibility below 100, new console errors, or mobile performance worse than the Stage 4 five-run medians (Performance 88, TBT 445 ms, LCP 1.7 s), beyond normal noise. Judge on 5 runs, never 1.

## Constraints (carried forward)

- **Hydration-safe.**
  - Never branch on motion preferences in render.
  - Hidden states live in CSS under `no-preference`.
  - **No `<Suspense>` around sections:** `cacheComponents` outlines them into hidden blocks.
- **Facts.**
  - Server components by default.
  - Content lives in data files (`lib/profile.ts`, new `lib/projects.ts`). Components hold no copy.
- **Reuse.**
  - Motion uses the Stage 4 utilities (`Reveal`, `RevealWords`, `float-soft`, `HoverGlow`, framer for component transitions).
  - Hover effects only under `(hover: hover)`.
- **Links.**
  - WhatsApp links use `whatsappLink()`, email uses `emailLink()`, and the resume uses `profile.contact.resume`.
  - External links open in a new tab with `rel="noopener noreferrer"`.
- **Deployment.** Nothing merges to `main` or deploys before Stage 8.

## Approaches considered (project showcases)

| | What it is | Trade-off |
|---|---|---|
| **A. Switcher (chosen)** | A project list with one detail panel that crossfades on selection. | Compact, works on every device, and all text stays in the HTML. Needs a correct tabs pattern. |
| B. Card grid + pop-up | Seven cards, each opening a modal. | Modals add focus and scroll-lock complexity on phones, and the details aren't on the page until opened. |
| C. Second pinned scene | Reuses the Stage 4 pin with 7 steps. | About six screens of scroll right after the pinned Experience section. Too much forced movement. |

## Design

### 1. Project data (`lib/projects.ts`)

```ts
type Project = {
  id: string;                 // "asta-desk", used for the #projects-asta-desk deep link
  name: string;
  kind: "Product" | "Infrastructure";
  context: string;            // where and when, e.g. "LevelUp Systems · 2026 – present"
  status?: "Live" | "In development";
  intro: string;              // one sentence
  scope: string[];            // verified facts about scale and setting (shown as "Scope")
  challenge?: string;         // EMPTY until Kalirasu supplies it; the section is omitted when empty
  work: string[];             // what he did/built (shown as "What I did" / "What it does")
  stack: string[];
  outcomes?: string[];        // ONLY published results; omitted when empty
  screenshot?: { src: string; alt: string; width: number; height: number };  // empty until supplied
  link?: { href: string; label: string };
};
```

Content, every line sourced from the resume or `profile.ts`:

| Project | Scope / work (from source) | Stack | Outcomes (verified only) |
|---|---|---|---|
| **ASTA Desk** | Live SaaS for IT sales and service businesses: sales, quotations, customers, inventory, service, billing, follow-ups | React, Node.js, PostgreSQL | "Live" (status), link to levelupsystems.in/products |
| **ASTA One** | In development. Hospital management: connected patient, appointment, clinical and billing workflows for multi-branch hospitals | — (none published; omitted) | — |
| **ASTA AI Translator** | In development. Multilingual AI communication to help teams work across languages | — | — |
| **Multi-site IT infrastructure** | Deepam Hospitals, 14 branches. Dr.hms HMS (registration, OPD, IPD, billing, pharmacy, lab), user training and go-live support. Sophos site-to-site VPN to central HMS servers. Synology NAS backup and DR (RAID, scheduled backups, snapshots). Vendors, ISPs, AMC, procurement, assets. | Dr.hms, Sophos Firewall, Site-to-site VPN, Synology NAS, RAID | — (none published) |
| **Retail IT operations** | OTTO Clothing, 85+ EBO stores plus corporate office. Ginesys POS and ERP rollout and support (Live Sync, billing, promotions, reports). Store audits, new store onboarding, vendor/ISP SLAs, asset lifecycle, CCTV and internet provisioning. | Ginesys POS & ERP, Windows Server, Active Directory | "System availability above 99% across 85+ stores" |
| **Networking and cybersecurity** | Sophos Firewall, IPS/IDS, remote and site-to-site VPN (store-to-HQ at OTTO; branch-to-HMS at Deepam). Patching, hardening, access control. Managed switches, VLANs and Wi-Fi delivered via LevelUp projects. | Sophos, IPS/IDS, VPN, VLANs, Wi-Fi, AD/GPO, RBAC | — |
| **Cloud and automation** | Grafana and Prometheus centralized monitoring. Python and n8n automation of routine operations. AWS (EC2, S3, IAM), Mailcow email server, Rocket.Chat. | AWS, Grafana, Prometheus, Python, n8n, Mailcow, Rocket.Chat | "Centralized monitoring cut incident response time" (published, no number) |

`challenge` and `screenshot` are empty for all seven projects. A comment block at the top of the file tells Kalirasu how to fill them, and the image dimensions to use.

### 2. Projects switcher (`components/sections/Projects.tsx` + client `ProjectSwitcher`)

**Section:** a new section with `id="projects"`, placed after Experience. Today's `Products` section (`id="products"`) becomes the LEVELUP SYSTEMS block (§6).
- The nav "Projects" item points to `#projects`.
- A new "Products" link is **not** added; the nav stays at 6 items. The side rail gets `#projects`.

**Pattern:** ARIA tabs, one markup for every device.
- A `role="tablist"` of 7 buttons:
  - Desktop: a vertical list on the left (name plus kind/status chip).
  - Phones: a horizontally scrollable chip row above the panel.
- 7 `role="tabpanel"` elements. All are server-rendered with full text. Only the active one is visible; the others carry the `hidden` attribute.
- Keyboard: arrow keys, Home and End move between tabs, with roving `tabindex`.
- Deep links: `#projects-<id>` selects that project on load and on `hashchange`.

**No-JS:** a `<noscript>` style un-hides all panels and hides the tablist, so all seven read as stacked articles.

**Panel layout:**
- name, context and status
- intro
- **Scope** (bullets)
- **Challenge** (only if present)
- **What I did** / **What it does**
- **Stack** (chips)
- **Outcomes** (only if present, with a check icon)
- screenshot (only if present; `next/image` with fixed width and height, lazy)
- link (only if present)
- an "Ask the AI about this project" button, using the existing `openChat(prompt)`

**Motion:** the panel swap is a framer `AnimatePresence` crossfade (opacity plus 12 px), off under reduced motion through `MotionConfig`. The list uses `HoverGlow`.

### 3. About (`About.tsx`, server)

- **Two columns:** the portrait (`/avatar.webp`) in a glass frame with a slow `float-soft`, and the three existing paragraphs.
- **Reveals:** each paragraph is a `Reveal`, staggered. The first sentence of paragraph 1 is styled as a lead.
- **Fact row** from existing data: location, languages, `profile.stats` years ("10+ years"), and availability.
- **Education** list from `profile.education`.
- No new sentences.

### 4. Expertise skill objects (`Expertise` inside Panels, or its own section)

- The six existing `profile.expertise` items render as **skill objects**:
  - glass cards with the icon in a glowing orb
  - a 3D tilt toward the mouse (max 6°, under `(hover: hover) and (pointer: fine)`, off under reduced motion)
  - **expand on click or tap** (a button with `aria-expanded`) to show the description, tags and an "Ask the AI" button
- Collapsed cards still contain the description text in the HTML: it is visually clamped and announced in full.
- **The existing Panels "Core expertise" tile grid is kept as is.** The skill objects go in the About section's lower half, titled "What I'm strong at", so the home panel stays compact.

### 5. Services (`Cards.tsx` Services)

- The six existing services become **interactive panels**:
  - Hover or focus raises a glow, the icon animates, and the tags appear.
  - Each panel has a WhatsApp "Enquire" link, using `whatsappLink("Hi Kalirasu, I'm interested in <service title>.")`.
- The existing copy is unchanged.

### 6. Products / LEVELUP SYSTEMS (`Products.tsx`)

- **A company block:**
  - "LevelUp Systems", the one-line description from the resume ("software and IT services company for healthcare, retail and SMB clients")
  - the website link (`profile.contact.website`)
- **Three product tiles** from `profile.products`, each with:
  - its status chip
  - a "See the project" link to `#projects-<id>`
  - for ASTA Desk, the external "Visit" link
- No logos or screenshots until supplied.

### 7. Contact (`Hire.tsx` Hire + Contact)

- **Three hire options** (existing), each with its WhatsApp CTA (existing messages).
- **Contact block:**
  - WhatsApp (`whatsappLink` with a general message)
  - email (`emailLink("Enquiry from your website")`)
  - phone (`tel:`)
  - resume download
  - website
  All are visible as real links.
- **Tested:** a unit test asserts every href's exact form (`https://wa.me/918870146788?text=…`, `mailto:astakr108@gmail.com?subject=…`, `/Kalirasu_K_IT_Manager_Resume.pdf` exists in `public/`).

## Testing

**Unit tests:**
- **Every project:**
  - has `name`, `intro`, at least one `scope` and one `work` item
  - `outcomes` contain only strings from an allow-list of published claims (the 99% and incident-response lines)
  - no project has a `challenge` or `screenshot` yet. This test is updated by Kalirasu's fill-in.
- **Switcher server markup:**
  - all 7 names and intros appear once
  - exactly one panel without `hidden`
  - a tablist with 7 tabs, `aria-controls` and `aria-selected`
  - the noscript rule is present
- **Empty sections:** omitted when data is empty (no "Challenge" heading anywhere today).
- **Contact and enquiry hrefs:** exact form.
- **Copy kept:**
  - Services copy unchanged against `profile.services`.
  - About renders all three paragraphs verbatim.
- **Skill objects:**
  - description text is in the HTML
  - the toggle has `aria-expanded`
  - tilt CSS sits under `(hover: hover)` and `no-preference`

**Browser checks** (production build):
- **Switcher:**
  - click, arrow keys and a deep link `#projects-retail-it-operations`
  - no-JS: disable JS and check all seven are readable
  - phone chip row scrolls, with no overflow
- **Expanding:** skill objects expand by tap and keyboard.
- **Links:** WhatsApp, email and resume links have the right targets.

**Lighthouse:** mobile ×5, desktop ×1, and the console checks. The results go to `docs/SKILLS_ANALYSIS.md` §10.

## Left to the builder

- Exact visual styling within the design system.
- Icon choices for the new chips, from lucide or the existing `Icon` set.
- The tilt easing.
- Whether `ProjectSwitcher` uses framer `AnimatePresence` or a CSS crossfade, as long as reduced motion gets no movement.

## Resolved after the builder check (Claude's calls)

1. **Exact strings.** No sentence is written for the site: every `intro` is an existing sentence used verbatim, and every `context` is built only from existing names and periods.
   - **Kind decides the heading:** `kind: "Product"` → "What it does"; `"Infrastructure"` → "What I did".

   **ASTA Desk / ASTA One / ASTA AI Translator** are derived from `profile.products` (see #4):

   | Field | Value |
   |---|---|
   | context | `LevelUp Systems` |
   | status | the product's own status |
   | intro | the product's `description` |

   The other fields, per product:

   | Product | scope | work | stack |
   |---|---|---|---|
   | ASTA Desk | ["A live SaaS platform for IT sales and service businesses"] | ["Sales and quotations", "Customers and inventory", "Service and billing", "Follow-ups"] | React, Node.js, PostgreSQL |
   | ASTA One | ["Hospital management, for multi-branch hospitals"] | ["Connected patient, appointment, clinical and billing workflows"] | — |
   | ASTA AI Translator | ["Multilingual AI communication"] | ["Helps teams work across languages"] | — |

   **Multi-site IT infrastructure**

   | Field | Value |
   |---|---|
   | context | `Deepam Hospitals · Jul 2026 – Present` |
   | intro | profile highlight 1: "Lead IT infrastructure, networking, security and support across 14 hospital branches" |
   | stack | Dr.hms, Sophos Firewall, Site-to-site VPN, Synology NAS, RAID |

   - **scope:**
     - "14 hospital branches"
     - "Central HMS servers linked to every branch"
   - **work** (resume bullets, verbatim):
     - "Manage the workflow, configuration and implementation of the Dr.hms hospital management system, covering patient registration, OPD, IPD, billing, pharmacy and lab workflows, plus user training and go-live support at branches."
     - "Configure and maintain Sophos firewalls with site-to-site VPN connecting all branches to central HMS servers, with firewall policies, IPS and secure remote access."
     - "Run centralized backup and disaster recovery on Synology NAS (RAID, scheduled backups, snapshots) to protect patient and billing data."
     - "Coordinate with HMS vendors, ISPs and AMC partners. Handle IT procurement, asset tracking and SLA follow-up."

   **Retail IT operations**

   | Field | Value |
   |---|---|
   | context | `OTTO Clothing Pvt. Ltd. · May 2019 – Jun 2026` |
   | intro | profile highlight 1: "Ran end-to-end IT for 85+ Exclusive Brand Outlet stores and the corporate office at 99%+ availability" |
   | stack | Ginesys POS & ERP, Windows Server, Active Directory |

   - **scope:**
     - "85+ Exclusive Brand Outlet (EBO) stores and the corporate office"
   - **work** (resume, verbatim):
     - "Installed and supported Ginesys POS and ERP across the store network. Resolved Live Sync, billing and promotion issues, and delivered sales, stock and audit reports."
     - "Central IT point of contact for escalations, store audits and new store onboarding. Coordinated vendors and ISPs against SLA standards."
     - "Managed the IT asset lifecycle (procurement, allocation, inventory reconciliation), plus CCTV and internet provisioning."
   - **outcomes** (canonical, allow-listed): ["System availability above 99% across 85+ EBO stores and the corporate office"]

   **Networking and cybersecurity**

   | Field | Value |
   |---|---|
   | context | `OTTO Clothing · Deepam Hospitals · LevelUp Systems` |
   | intro | the expertise description: "Secure multi-branch networks with firewall policies, IPS and always-on VPN links." |
   | stack | Sophos Firewall, IPS/IDS, Site-to-site VPN, Remote VPN, VLANs, Wi-Fi, Active Directory & GPO, RBAC |

   - **scope:**
     - "Store-to-corporate links at OTTO Clothing"
     - "Branch-to-HMS links at Deepam Hospitals"
     - "Office networks for LevelUp Systems clients"
   - **work** (each attributed to its employer, verbatim):
     - "OTTO Clothing: Configured Sophos Firewall, IPS/IDS, remote VPN and site-to-site VPN for store-to-corporate connectivity. Enforced patching, hardening and access control."
     - "Deepam Hospitals: Sophos firewalls with site-to-site VPN connecting all branches to central HMS servers, with firewall policies, IPS and secure remote access."
     - "LevelUp Systems: Delivered office networks (managed switches, VLANs, Wi-Fi)."

   **Cloud and automation**

   | Field | Value |
   |---|---|
   | context | `OTTO Clothing Pvt. Ltd. · May 2019 – Jun 2026` |
   | intro | the expertise description: "Cloud workloads, monitoring dashboards and automations that remove repetitive work." |
   | stack | AWS, Grafana, Prometheus, Python, n8n, Mailcow, Rocket.Chat |

   - **scope:**
     - "Corporate office and 85+ store network"
   - **work** (resume, verbatim):
     - "Deployed centralized monitoring with Grafana and Prometheus."
     - "Automated routine operations with Python and n8n."
     - "Managed AWS (EC2, S3, IAM), the Mailcow email server and Rocket.Chat."
   - **outcomes:** ["Centralized monitoring with Grafana and Prometheus cut incident response time"]

2. **Scope vs work.** These are split exactly as listed in #1.
3. **Employer attribution and canonical outcomes.** Networking lines carry their employer, so nothing is pooled. The outcome strings are the canonical ones in #1, and the test allow-list holds exactly these two.
4. **No duplication for the three products.**
   - Add `id` (`asta-desk`, `asta-one`, `asta-ai-translator`) to `profile.products`.
   - `lib/projects.ts` builds the three product projects from `profile.products` plus the extra fields above.
   - Status casing stays as `profile.ts` has it ("In Development").
5. **Navigation.**
   - The nav "Projects" item points to `#projects`.
   - The side rail replaces its `products/Projects` entry with `projects/Projects` and adds `products/LevelUp`.
   - The top nav stays at 6 items.
6. **Deep links.**
   - Each panel is an `<article id="projects-<id>">`.
   - Product tiles use real anchors `href="#projects-<id>"`, so they work without JS, because all panels show under noscript.
   - With JS, a small client handler on those links prevents the default jump, dispatches a `select-project` event with the id, and scrolls to `#projects` through `getLenis()?.scrollTo` (offset −70), falling back to `scrollIntoView`.
   - `ProjectSwitcher` listens for that event. On load it also reads `location.hash`: if it matches `#projects-<id>`, it selects that project and scrolls to `#projects` after the pin has settled (afterLoadIdle).
7. **Services.**
   - The existing WhatsApp link and its message ("Hi Kalirasu, I saw your website. I need help with: <title>.") are kept, restyled into the panel.
   - No second link. The spec's "Enquire" wording is dropped.
8. **Contact.**
   - Kept: the existing messages ("Hi Kalirasu, I saw your website."), the email subject "Hello from your website" and the Ask AI button.
   - Added: the phone becomes a `tel:+918870146788` link.
   - The test asserts the exact `emailLink` output, including `&body=`.
9. **About copy.**
   - The current h2 and the `facts` values move into `profile.ts` verbatim (an `aboutHeading` field and an `aboutFacts` array). No wording changes.
   - Education stays as the existing abbreviated fact. There is no separate education list.
10. **No duplicate expertise.**
    - The skill objects **replace the tile grid inside the Panels "Core expertise" panel**: same six items, same panel.
    - Each tile is a skill object: tilt, and a press to select it. The selected skill's description, tags and an "Ask the AI" button show in a detail strip under the grid, in the same panel.
    - About does not get a second copy.
11. **Chat.** The chat is not changed (Stage 6).
    - **Prompts:** projects use `Tell me about Kalirasu's <name> work.`; skills keep today's `What experience does Kalirasu have in <title>?`.
    - The buttons are client islands (the existing `AskButton` pattern).
    - The chat already knows every experience bullet these projects are built from.
12. **No-JS tablist.** The noscript rule hides the tablist (`[data-project-tabs]{display:none}`) and shows every panel (`[data-project-panel][hidden]{display:block!important}`), so there are no dead buttons.
