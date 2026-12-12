// Extra detail for each service page. Written from the skills and work already on this site:
// no prices, timelines, client names or numbers. Edit freely; tests check the rules above.
import { profile, type IconKey } from "./profile";
import { projects } from "./projects";

export type Point = { title: string; text: string };
export type Faq = { q: string; a: string };
export type ServiceDetails = {
  audiences: Point[];
  includes: Point[];
  steps: Point[];
  tools: string[];
  faqs: Faq[];
};

const PRICE_ANSWER =
  "It depends on your sites, users and current setup. Share a few details on WhatsApp or email and Kalirasu will discuss the scope and cost with you directly.";

const DETAILS: Record<string, ServiceDetails> = {
  hospital: {
    audiences: [
      { title: "New hospitals and clinics", text: "Getting the network, systems and HMS ready before the first patient walks in." },
      { title: "Growing hospital groups", text: "Adding a new branch that must connect cleanly to central servers." },
      { title: "Clinics outgrowing ad-hoc IT", text: "Replacing scattered PCs and cables with a setup that is planned and documented." },
    ],
    includes: [
      { title: "Network planning", text: "Cabling, switches, Wi-Fi and VLANs laid out for each department." },
      { title: "Workstations and printers", text: "Reception, OPD, pharmacy, lab and billing desks set up and tested." },
      { title: "HMS readiness", text: "Registration, OPD, IPD, billing, pharmacy and lab workflows configured and tested." },
      { title: "Branch connectivity", text: "Secure site-to-site VPN from the branch to central HMS servers." },
      { title: "Backup from day one", text: "Patient and billing data backed up to a central NAS." },
      { title: "Handover and support", text: "Documentation, staff walkthrough and ongoing support options." },
    ],
    steps: [
      { title: "Discuss", text: "Your departments, number of desks and the HMS you plan to use." },
      { title: "Site survey", text: "Walk the building, plan cabling, racks and Wi-Fi coverage." },
      { title: "Set up and test", text: "Install, configure and test every desk and HMS module." },
      { title: "Go live and support", text: "Be there for launch, then hand over with documentation." },
    ],
    tools: ["Dr.hms", "Sophos Firewall", "Synology NAS", "Windows Server", "VLANs", "Wi-Fi"],
    faqs: [
      { q: "Can you set up IT for a new hospital branch?", a: "Yes. Network, workstations, HMS readiness and the secure link to central servers are the core of this service." },
      { q: "Do you work with our existing HMS vendor?", a: "Yes. Kalirasu coordinates HMS vendors, ISPs and AMC partners as part of his current IT Manager role." },
      { q: "Which HMS modules have you configured?", a: "Registration, OPD, IPD, billing, pharmacy and lab, on the Dr.hms hospital management system." },
      { q: "How much does it cost?", a: PRICE_ANSWER },
      { q: "Do you work outside Chennai?", a: "He is based in Chennai. For other locations, share your requirement and he will tell you what is possible." },
    ],
  },
  lock: {
    audiences: [
      { title: "Multi-branch hospitals", text: "Every branch needs a safe, always-on link to central servers." },
      { title: "Retail chains", text: "Stores that must reach head office systems securely." },
      { title: "Offices with remote staff", text: "People who need safe access to files and systems from outside." },
    ],
    includes: [
      { title: "Firewall setup", text: "Sophos firewall installed, licensed and configured for your network." },
      { title: "Rules and policies", text: "Clear rules for who and what can reach each part of the network." },
      { title: "Site-to-site VPN", text: "Encrypted links between branches and the main office." },
      { title: "Remote access VPN", text: "Secure access for staff working away from the office." },
      { title: "Intrusion prevention", text: "IPS/IDS turned on and tuned to block known attacks." },
      { title: "Network segmentation", text: "VLANs that keep guest Wi-Fi, staff and servers apart." },
    ],
    steps: [
      { title: "Discuss", text: "Your sites, users and what needs to talk to what." },
      { title: "Review", text: "Check the current network, internet links and weak spots." },
      { title: "Configure and test", text: "Set up the firewall, VPN tunnels and rules, then test every link." },
      { title: "Hand over", text: "Document the setup and agree how it will be monitored and supported." },
    ],
    tools: ["Sophos Firewall", "Site-to-site VPN", "Remote VPN", "IPS/IDS", "VLANs"],
    faqs: [
      { q: "Can you connect all our branches to one central server?", a: "Yes. He runs Sophos site-to-site VPN that links every branch to central HMS servers in his current role." },
      { q: "Can staff work securely from home?", a: "Yes, with a remote access VPN so they reach office systems over an encrypted connection." },
      { q: "Do you only work with Sophos?", a: "Sophos is what he has run in production. For other brands, share the details and he will tell you honestly whether he can help." },
      { q: "How much does it cost?", a: PRICE_ANSWER },
    ],
  },
  database: {
    audiences: [
      { title: "Hospitals and clinics", text: "Patient and billing data that cannot be lost." },
      { title: "Small and medium businesses", text: "Files and accounts kept only on one PC or one server." },
      { title: "Teams with no recovery plan", text: "If a disk failed today, nobody is sure what would happen." },
    ],
    includes: [
      { title: "NAS setup", text: "Synology NAS installed with the right RAID level for your data." },
      { title: "Scheduled backups", text: "Servers and key PCs backed up automatically." },
      { title: "Snapshots", text: "Point-in-time copies to roll back mistakes or ransomware damage." },
      { title: "Access control", text: "Shared folders with the right permissions for each team." },
      { title: "Recovery plan", text: "A written disaster recovery plan: what to restore first and how." },
      { title: "Restore test", text: "A real test restore, so the backup is proven, not assumed." },
    ],
    steps: [
      { title: "Discuss", text: "What data you have, where it lives and how much you can afford to lose." },
      { title: "Plan", text: "Choose the NAS, disks, RAID and backup schedule." },
      { title: "Set up and back up", text: "Install, configure jobs and take the first full backup." },
      { title: "Test and document", text: "Run a test restore and hand over the recovery plan." },
    ],
    tools: ["Synology NAS", "RAID", "Windows Server", "VMware ESXi"],
    faqs: [
      { q: "Why a NAS instead of an external hard disk?", a: "A NAS runs backups automatically, keeps snapshots and protects data with RAID, so one failed disk does not lose everything." },
      { q: "Have you run this for a hospital?", a: "Yes. He runs centralized backup and disaster recovery on Synology NAS for patient and billing data in his current role." },
      { q: "Can backups protect us from ransomware?", a: "Snapshots and separate backup copies make recovery possible after an attack. He will explain the options for your setup." },
      { q: "How much does it cost?", a: PRICE_ANSWER },
    ],
  },
  wrench: {
    audiences: [
      { title: "Clinics and small hospitals", text: "No full-time IT person, but systems that cannot go down." },
      { title: "Offices and retail stores", text: "Day-to-day issues that keep interrupting work." },
      { title: "Businesses with many vendors", text: "Too many AMC contracts and nobody coordinating them." },
    ],
    includes: [
      { title: "Remote support", text: "Quick fixes over a secure remote connection." },
      { title: "On-site visits", text: "Hands-on help when something needs to be fixed in person." },
      { title: "Preventive maintenance", text: "Regular checks of PCs, servers, network and backups." },
      { title: "Asset tracking", text: "A clear list of hardware, warranties and who uses what." },
      { title: "Licence tracking", text: "Software licences and renewals kept up to date." },
      { title: "Vendor coordination", text: "One point of contact for ISPs, AMC partners and software vendors." },
    ],
    steps: [
      { title: "Discuss", text: "Your sites, users and the problems that keep coming back." },
      { title: "Audit", text: "List assets, licences, vendors and risks." },
      { title: "Agree the plan", text: "Decide what is covered, how to raise issues and how often visits happen." },
      { title: "Support and review", text: "Ongoing support with regular reviews of what to improve." },
    ],
    tools: ["Windows Server", "Active Directory", "Grafana", "Prometheus"],
    faqs: [
      { q: "What is an AMC?", a: "An Annual Maintenance Contract: regular, planned support for your IT instead of calling someone only when things break." },
      { q: "Can you manage our existing vendors?", a: "Yes. Coordinating HMS vendors, ISPs and AMC partners, plus procurement and asset tracking, is part of his current IT Manager role." },
      { q: "Do you offer on-site support?", a: "Yes, alongside remote support. Share your location and he will confirm what is practical." },
      { q: "How much does it cost?", a: PRICE_ANSWER },
    ],
  },
  zap: {
    audiences: [
      { title: "Sales and service teams", text: "Follow-ups and reminders that are easy to forget." },
      { title: "Managers who need reports", text: "The same report copied together by hand every week." },
      { title: "Teams with repetitive tasks", text: "Copying data between tools, emails and sheets." },
    ],
    includes: [
      { title: "Process review", text: "Find the repetitive steps worth automating first." },
      { title: "Automated follow-ups", text: "Reminders and messages sent on time, every time." },
      { title: "Scheduled reports", text: "Reports built and delivered automatically." },
      { title: "Notifications", text: "Alerts when something needs attention." },
      { title: "AI-assisted steps", text: "AI used where it helps, such as drafting or sorting messages." },
      { title: "Documentation", text: "Each workflow written down, so your team understands it." },
    ],
    steps: [
      { title: "Discuss", text: "Walk through the task as your team does it today." },
      { title: "Design", text: "Map the workflow and agree what is automated." },
      { title: "Build and test", text: "Build it with n8n or Python and test it with real examples." },
      { title: "Hand over", text: "Document it and adjust after your team has used it." },
    ],
    tools: ["n8n", "Python", "AWS", "Grafana"],
    faqs: [
      { q: "What is n8n?", a: "A workflow automation tool that connects apps and runs steps automatically, like follow-ups, reports and notifications." },
      { q: "Have you automated real operations?", a: "Yes. He automated routine IT operations with Python and n8n at OTTO Clothing." },
      { q: "Will automation replace my staff?", a: "The aim is to remove repetitive work so your team can focus on customers and decisions." },
      { q: "How much does it cost?", a: PRICE_ANSWER },
    ],
  },
  laptop: {
    audiences: [
      { title: "Businesses running on spreadsheets", text: "Sales, stock or service tracked across many sheets." },
      { title: "Teams with a unique workflow", text: "Off-the-shelf software forces you to work its way, not yours." },
      { title: "Owners who need visibility", text: "A dashboard to see the numbers that matter." },
    ],
    includes: [
      { title: "Requirement study", text: "Understand how your team actually works before writing code." },
      { title: "Web application", text: "A browser-based app your team can use from any desk." },
      { title: "Dashboards", text: "The key numbers on one screen." },
      { title: "User roles", text: "Each person sees and does only what they should." },
      { title: "ERP-style modules", text: "Quotations, customers, inventory, service and billing, as needed." },
      { title: "Training and support", text: "Your team is shown how to use it, with support after launch." },
    ],
    steps: [
      { title: "Discuss", text: "Your process, users and what must improve." },
      { title: "Plan", text: "Agree the screens, data and first version." },
      { title: "Build and review", text: "Build in stages and review each one with you." },
      { title: "Launch and support", text: "Go live, train users and keep improving." },
    ],
    tools: ["React", "Node.js", "PostgreSQL", "RBAC", "AWS"],
    faqs: [
      { q: "Have you built software that is actually in use?", a: "Yes. ASTA Desk is a live SaaS for IT sales and service businesses, built with React, Node.js and PostgreSQL." },
      { q: "Can it include quotations, inventory and billing?", a: "Yes. These are the kinds of modules ASTA Desk covers, and they can be shaped around your workflow." },
      { q: "Do I own the software?", a: "Ownership and hosting are agreed before work starts. Ask about it when you share your requirement." },
      { q: "How much does it cost?", a: PRICE_ANSWER },
    ],
  },
};

export function serviceDetails(icon: IconKey): ServiceDetails {
  return DETAILS[icon] ?? DETAILS.wrench;
}

// Words that pick the matching lines from real experience, quoted unchanged.
const PROOF_WORDS: Record<string, RegExp> = {
  hospital: /hospital|HMS|healthcare/i,
  lock: /Sophos|VPN/i,
  database: /backup|NAS|disaster recovery/i,
  wrench: /support|AMC|asset|availability/i,
  zap: /n8n|automation|Python/i,
  laptop: /ASTA|SaaS|Software and IT services/i,
};

export type ProofLine = { text: string; where: string };

/** "Deepam Hospitals: Configured…" names its employer; otherwise use the first name in the project context. */
function employerOf(text: string, context: string) {
  const named = text.match(/^([A-Z][A-Za-z. ]+): /)?.[1];
  return named ?? context.split(" · ")[0];
}

export function serviceProof(icon: IconKey, max = 4): ProofLine[] {
  const re = PROOF_WORDS[icon] ?? PROOF_WORDS.wrench;
  const fromJobs = profile.experience.flatMap((e) => e.highlights.map((text) => ({ text, where: e.company.split(" (")[0] })));
  const fromProjects = projects
    .filter((p) => p.kind !== "Product")
    .flatMap((p) => [...p.work, ...(p.outcomes ?? [])].map((text) => ({ text, where: employerOf(text, p.context) })));
  const seen = new Set<string>();
  return [...fromJobs, ...fromProjects]
    .filter((x) => re.test(x.text) && !seen.has(x.text) && seen.add(x.text))
    .slice(0, max);
}
