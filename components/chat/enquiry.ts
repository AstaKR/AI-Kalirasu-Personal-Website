import { profile } from "@/lib/profile";

// "Start a project": a few answers turned into a WhatsApp or email message the visitor reviews and
// sends themselves. Nothing is sent to or stored by this website.
export const ENQUIRY_NEEDS = [...profile.services.map((s) => s.title), "Something else"];
export const ENQUIRY_ORGS = ["Hospital", "Clinic", "Retail chain", "Office or business", "Other"];

export type Enquiry = { need: string; org: string; sites: string; details: string };

const MAX_SITES = 20;
export const MAX_DETAILS = 300;

export function enquiryMessage(e: Enquiry): string {
  const sites = e.sites.trim().slice(0, MAX_SITES);
  const details = e.details.trim().slice(0, MAX_DETAILS);
  return [
    "Hi Kalirasu, I saw your website and would like to start a project.",
    `Need: ${e.need}`,
    `Organisation: ${e.org}`,
    sites && `Sites or branches: ${sites}`,
    details && `Details: ${details}`,
  ]
    .filter(Boolean)
    .join("\n");
}
