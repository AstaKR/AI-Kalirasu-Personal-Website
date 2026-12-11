// Project showcases. Every line here is quoted from lib/profile.ts or the resume;
// tests/projects.test.ts checks that. Do not add wording that isn't published.
//
// To fill in later (no component changes needed):
//   challenge:  one or two sentences on the problem, in Kalirasu's own words.
//   outcomes:   add the claim to PUBLISHED_OUTCOMES first, then to the project.
//   screenshot: put the image in public/projects/, e.g.
//               { src: "/projects/asta-desk.webp", alt: "ASTA Desk dashboard", width: 1600, height: 1000 }
//               (16:10, at least 1600 px wide, WebP).
// Then update the "no challenge or screenshot" test.

import { profile, type Product } from "@/lib/profile";

export type Project = {
  id: string;
  name: string;
  kind: "Product" | "Infrastructure";
  context: string;
  status?: string;
  intro: string;
  scope: string[];
  challenge?: string;
  work: string[];
  stack: string[];
  outcomes?: string[];
  screenshot?: { src: string; alt: string; width: number; height: number };
  link?: { href: string; label: string };
};

export const PUBLISHED_OUTCOMES = [
  "System availability above 99% across 85+ EBO stores and the corporate office",
  "Centralized monitoring with Grafana and Prometheus cut incident response time",
] as const;

const product = (
  p: Product,
  extra: Pick<Project, "scope" | "work" | "stack">,
): Project => ({
  id: p.id,
  name: p.name,
  kind: "Product",
  context: "LevelUp Systems",
  status: p.status,
  intro: p.description,
  ...extra,
  ...(p.link ? { link: { href: p.link, label: `Visit ${p.name}` } } : {}),
});

const [desk, one, translator] = profile.products;
const deepam = profile.experience[0].highlights;
const otto = profile.experience[2].highlights;
const [, network, , cloud] = profile.expertise;

export const projects: Project[] = [
  product(desk, {
    scope: ["A live SaaS platform for IT sales and service businesses"],
    work: ["Sales", "Quotations", "Customers", "Inventory", "Service", "Billing", "Follow-ups"],
    stack: ["React", "Node.js", "PostgreSQL"],
  }),
  product(one, {
    scope: ["Hospital management, for multi-branch hospitals"],
    work: ["Connected patient, appointment, clinical and billing workflows"],
    stack: [],
  }),
  product(translator, {
    scope: ["Multilingual AI communication"],
    work: ["Help teams work across languages"],
    stack: [],
  }),
  {
    id: "multi-site-it-infrastructure",
    name: "Multi-site IT infrastructure",
    kind: "Infrastructure",
    context: "Deepam Hospitals · Jul 2026 – Present",
    intro: deepam[0],
    scope: ["14 hospital branches", "Central HMS servers linked to every branch"],
    work: [
      "Manage the workflow, configuration and implementation of the Dr.hms hospital management system, covering patient registration, OPD, IPD, billing, pharmacy and lab workflows, plus user training and go-live support at branches.",
      "Configure and maintain Sophos firewalls with site-to-site VPN connecting all branches to central HMS servers, with firewall policies, IPS and secure remote access.",
      "Run centralized backup and disaster recovery on Synology NAS (RAID, scheduled backups, snapshots) to protect patient and billing data.",
      "Coordinate with HMS vendors, ISPs and AMC partners. Handle IT procurement, asset tracking and SLA follow-up.",
    ],
    stack: ["Dr.hms", "Sophos Firewall", "Site-to-site VPN", "Synology NAS", "RAID"],
  },
  {
    id: "retail-it-operations",
    name: "Retail IT operations",
    kind: "Infrastructure",
    context: "OTTO Clothing Pvt. Ltd. · May 2019 – Jun 2026",
    intro: otto[0],
    scope: ["85+ Exclusive Brand Outlet (EBO) stores and the corporate office"],
    work: [
      "Installed and supported Ginesys POS and ERP across the store network. Resolved Live Sync, billing and promotion issues, and delivered sales, stock and audit reports.",
      "Central IT point of contact for escalations, store audits and new store onboarding. Coordinated vendors and ISPs against SLA standards.",
      "Managed the IT asset lifecycle (procurement, allocation, inventory reconciliation), plus CCTV and internet provisioning.",
    ],
    stack: ["Ginesys POS & ERP", "Windows Server", "Active Directory"],
    outcomes: [PUBLISHED_OUTCOMES[0]],
  },
  {
    id: "networking-and-cybersecurity",
    name: "Networking and cybersecurity",
    kind: "Infrastructure",
    context: "OTTO Clothing · Deepam Hospitals · LevelUp Systems",
    intro: network.description,
    scope: [
      "Store-to-corporate links at OTTO Clothing",
      "Branch-to-HMS links at Deepam Hospitals",
      "Office networks for LevelUp Systems clients",
    ],
    work: [
      "OTTO Clothing: Configured Sophos Firewall, IPS/IDS, remote VPN and site-to-site VPN for store-to-corporate connectivity. Enforced patching, hardening and access control.",
      "Deepam Hospitals: Sophos firewalls with site-to-site VPN connecting all branches to central HMS servers, with firewall policies, IPS and secure remote access.",
      "LevelUp Systems: Office networks (managed switches, VLANs, Wi-Fi)",
    ],
    stack: ["Sophos Firewall", "IPS/IDS", "Site-to-site VPN", "Remote VPN", "VLANs", "Wi-Fi", "Active Directory & GPO", "RBAC"],
  },
  {
    id: "cloud-and-automation",
    name: "Cloud and automation",
    kind: "Infrastructure",
    context: "OTTO Clothing Pvt. Ltd. · May 2019 – Jun 2026",
    intro: cloud.description,
    scope: ["Corporate office and 85+ store network"],
    work: [
      "Deployed centralized monitoring with Grafana and Prometheus.",
      "Automated routine operations with Python and n8n.",
      "Managed AWS (EC2, S3, IAM), the Mailcow email server and Rocket.Chat.",
    ],
    stack: ["AWS", "Grafana", "Prometheus", "Python", "n8n", "Mailcow", "Rocket.Chat"],
    outcomes: [PUBLISHED_OUTCOMES[1]],
  },
];

export const workHeading = (p: Project) => (p.kind === "Product" ? "What it does" : "What I did");
