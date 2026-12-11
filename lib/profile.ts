// All website content lives here. Edit this file to update the site and the AI's knowledge.

export type Experience = {
  role: string;
  company: string;
  period: string;
  location: string;
  highlights: string[];
};

export type Card = { title: string; description: string; tags: string[]; icon: IconKey };

export type IconKey =
  | "health" | "shield" | "server" | "cloud" | "code" | "leadership"
  | "hospital" | "lock" | "database" | "wrench" | "zap" | "laptop";

export type Product = { id: string; name: string; status: string; category: string; description: string; link?: string };

export type AboutFact = { icon: "pin" | "languages" | "education" | "clock"; label: string; value: string };

export type HireOption = { title: string; description: string; cta: string; message: string };

export const profile = {
  name: "Kalirasu K",
  role: "IT Manager",
  headline: "Healthcare & Multi-Site IT Infrastructure",
  heroHeadline: "I BUILD. I MANAGE. I TRANSFORM TECHNOLOGY.",
  heroSubtitle: "IT Manager | Technology Architect | Founder, LEVELUP SYSTEMS",
  tagline:
    "I keep hospitals and retail networks running: 14 hospital branches, 85+ stores, secure, backed up and always on.",
  location: "Chennai, Tamil Nadu, India",
  languages: ["Tamil", "English"],
  availability: "Open to full-time IT Manager roles, part-time engagements and freelance projects",
  contact: {
    phone: "+91 88701 46788",
    whatsapp: "918870146788",
    email: "astakr108@gmail.com",
    website: "https://www.levelupsystems.in",
    resume: "/Kalirasu_K_IT_Manager_Resume.pdf",
  },
  photo: "/avatar.webp",
  stats: [
    { value: 10, suffix: "+", label: "Years in IT" },
    { value: 14, suffix: "", label: "Hospital branches managed" },
    { value: 85, suffix: "+", label: "Retail stores supported" },
    { value: 99, suffix: "%+", label: "Retail store uptime" },
  ],
  aboutHeading: "I keep every branch online, so the people inside can focus on patients and customers.",
  aboutFacts: [
    { icon: "pin", label: "Based in", value: "Chennai, Tamil Nadu" },
    { icon: "languages", label: "Languages", value: "Tamil and English" },
    { icon: "education", label: "Education", value: "Diploma in Computer Engg.; B.Sc. CS (pursuing)" },
    { icon: "clock", label: "Availability", value: "Full-time, part-time or freelance" },
  ] satisfies AboutFact[],
  about: [
    "I'm an IT Manager from Chennai with 10+ years of hands-on experience running IT across many sites at once, first in retail and now in healthcare.",
    "Today I lead IT for Deepam Hospitals' 14-branch network, covering the Dr.hms hospital management system, Sophos firewalls with site-to-site VPN, and Synology NAS backup that protects patient and billing data.",
    "I also founded LevelUp Systems, where I build software products like ASTA Desk and deliver IT infrastructure projects for clinics, hospitals and businesses.",
  ],
  experience: [
    {
      role: "IT Manager",
      company: "Deepam Hospitals (Multi-Specialty, 14 Branches)",
      period: "Jul 2026 – Present",
      location: "Chennai",
      highlights: [
        "Lead IT infrastructure, networking, security and support across 14 hospital branches",
        "Manage the workflow, configuration and implementation of the Dr.hms hospital management system (registration, OPD, IPD, billing, pharmacy, lab)",
        "Run Sophos firewalls with site-to-site VPN linking every branch to central HMS servers",
        "Centralized backup and disaster recovery on Synology NAS for patient and billing data",
        "Coordinate HMS vendors, ISPs and AMC partners; IT procurement and asset tracking",
      ],
    },
    {
      role: "Founder",
      company: "LevelUp Systems",
      period: "2026 – Present",
      location: "Chennai",
      highlights: [
        "Software and IT services company for healthcare, retail and SMB clients",
        "Launched ASTA Desk, a live SaaS for IT sales and service businesses (React, Node.js, PostgreSQL)",
        "Building ASTA One (hospital management) and ASTA AI Translator",
        "Delivered healthcare IT infrastructure, office networks and NAS backup projects",
      ],
    },
    {
      role: "Senior Executive – IT & EBO Operations",
      company: "OTTO Clothing Pvt. Ltd.",
      period: "May 2019 – Jun 2026",
      location: "Chennai",
      highlights: [
        "Ran end-to-end IT for 85+ Exclusive Brand Outlet stores and the corporate office at 99%+ availability",
        "Windows Server, Active Directory, Linux, VMware ESXi and disaster recovery",
        "Sophos Firewall, IPS/IDS, remote and site-to-site VPN for store-to-HQ connectivity",
        "Ginesys POS and ERP rollout and support across the store network",
        "Grafana and Prometheus monitoring; Python and n8n automation; AWS (EC2, S3, IAM)",
      ],
    },
    {
      role: "Project Coordinator",
      company: "SINX Technology Pvt. Ltd.",
      period: "Dec 2018 – Apr 2019",
      location: "Mumbai",
      highlights: ["Coordinated IT infrastructure deployments and hardware rollouts across project sites"],
    },
    {
      role: "Lab Technician",
      company: "Kalasalingam Institute of Technology",
      period: "Jun 2013 – Jun 2017",
      location: "Watrap",
      highlights: ["Managed lab infrastructure of 100+ systems: LAN, OS installs, hardware and user support"],
    },
  ] satisfies Experience[],
  expertise: [
    {
      icon: "health",
      title: "Healthcare IT & HMS",
      description: "Hospital management system rollout, workflows, user training and go-live support across branches.",
      tags: ["Dr.hms", "OPD / IPD", "Billing", "Pharmacy", "Lab"],
    },
    {
      icon: "shield",
      title: "Network & Security",
      description: "Secure multi-branch networks with firewall policies, IPS and always-on VPN links.",
      tags: ["Sophos Firewall", "Site-to-Site VPN", "IPS/IDS", "VLANs", "Wi-Fi"],
    },
    {
      icon: "server",
      title: "Servers & Storage",
      description: "Windows and Linux servers, virtualization, and backup that you can actually restore from.",
      tags: ["Windows Server", "Active Directory", "VMware ESXi", "Synology NAS", "RAID"],
    },
    {
      icon: "cloud",
      title: "Cloud & Automation",
      description: "Cloud workloads, monitoring dashboards and automations that remove repetitive work.",
      tags: ["AWS", "Grafana", "Prometheus", "Python", "n8n"],
    },
    {
      icon: "code",
      title: "Software Products",
      description: "Building business software for real operations: sales, service, billing and hospitals.",
      tags: ["React", "Node.js", "PostgreSQL", "SaaS"],
    },
    {
      icon: "leadership",
      title: "IT Leadership",
      description: "Vendor, ISP and AMC management, SLAs, asset lifecycle and a single point of contact for escalations.",
      tags: ["Vendors & AMC", "SLA", "Asset Mgmt", "Audits"],
    },
  ] satisfies Card[],
  services: [
    {
      icon: "hospital",
      title: "Hospital & Clinic IT Setup",
      description: "Network, workstations, HMS readiness and support for new or growing hospitals and clinics.",
      tags: ["New branch setup", "HMS rollout"],
    },
    {
      icon: "lock",
      title: "Firewall & VPN",
      description: "Sophos firewall setup, branch-to-branch VPN, secure remote access and hardening.",
      tags: ["Sophos", "VPN"],
    },
    {
      icon: "database",
      title: "NAS Backup & Disaster Recovery",
      description: "Synology NAS, RAID, scheduled backups and snapshots, so your data survives anything.",
      tags: ["Synology", "DR plan"],
    },
    {
      icon: "wrench",
      title: "IT Support & AMC",
      description: "Remote and on-site support, preventive maintenance, asset and licence tracking.",
      tags: ["AMC", "Remote support"],
    },
    {
      icon: "zap",
      title: "Business Automation",
      description: "Automate follow-ups, reports and notifications with n8n, Python and AI.",
      tags: ["n8n", "AI workflows"],
    },
    {
      icon: "laptop",
      title: "Custom Software",
      description: "Web apps, dashboards and ERP-style modules built for how your business actually works.",
      tags: ["Web apps", "Dashboards"],
    },
  ] satisfies Card[],
  products: [
    {
      id: "asta-desk",
      name: "ASTA Desk",
      status: "Live",
      category: "IT Sales & Service Management",
      description: "One workspace for sales, quotations, customers, inventory, service, billing and follow-ups.",
      link: "https://www.levelupsystems.in/products",
    },
    {
      id: "asta-one",
      name: "ASTA One",
      status: "In Development",
      category: "Hospital Management",
      description: "Connected patient, appointment, clinical and billing workflows for multi-branch hospitals.",
    },
    {
      id: "asta-ai-translator",
      name: "ASTA AI Translator",
      status: "In Development",
      category: "AI Communication",
      description: "Multilingual AI communication to help teams work across languages.",
    },
  ] satisfies Product[],
  hireOptions: [
    {
      title: "Full-time",
      description: "IT Manager / Head of IT for hospitals, healthcare groups and multi-location businesses.",
      cta: "Hire me full-time",
      message: "Hi Kalirasu, I saw your website and would like to discuss a full-time IT Manager role.",
    },
    {
      title: "Part-time",
      description: "Fractional IT manager: a few days a month to run, audit or fix your IT.",
      cta: "Discuss part-time",
      message: "Hi Kalirasu, I saw your website and I'm interested in a part-time IT engagement.",
    },
    {
      title: "Freelance project",
      description: "Fixed-scope projects: network, firewall, NAS backup, HMS setup or custom software.",
      cta: "Start a project",
      message: "Hi Kalirasu, I saw your website and have an IT project I'd like to discuss.",
    },
  ] satisfies HireOption[],
  education: [
    "B.Sc. Computer Science (pursuing), Manipal University Online",
    "Diploma in Computer Engineering, Ramakrishna Mission Polytechnic College, Chennai (2010–2013)",
  ],
};

export type Profile = typeof profile;

export const whatsappLink = (message: string) =>
  `https://wa.me/${profile.contact.whatsapp}?text=${encodeURIComponent(message)}`;

export const emailLink = (subject: string, body = "") =>
  `mailto:${profile.contact.email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
