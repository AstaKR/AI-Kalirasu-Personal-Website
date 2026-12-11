"use client";

import { Mail, MessageCircle, X } from "lucide-react";
import { useEffect, useId, useRef, useState } from "react";
import { emailLink, whatsappLink } from "@/lib/profile";
import { ENQUIRY_NEEDS, ENQUIRY_ORGS, MAX_DETAILS, enquiryMessage } from "./enquiry";

const field =
  "mt-1 min-h-11 w-full rounded-xl border border-cyan/20 bg-bg/70 px-3 text-sm text-snow focus:border-cyan/60 focus:outline-none";
const action = "btn inline-flex min-h-11 flex-1 items-center justify-center gap-2 rounded-xl px-3 text-sm font-semibold";

/** A short "Start a project" form inside the chat. It only builds a message; the visitor sends it. */
export default function ProjectEnquiry({ onClose }: { onClose: () => void }) {
  const id = useId();
  const [need, setNeed] = useState("");
  const [org, setOrg] = useState("");
  const [sites, setSites] = useState("");
  const [details, setDetails] = useState("");
  const first = useRef<HTMLSelectElement>(null);
  // Opening the form moves keyboard focus to its first question.
  useEffect(() => first.current?.focus(), []);
  const ready = !!need && !!org;
  const message = enquiryMessage({ need, org, sites, details });

  return (
    <section aria-labelledby={`${id}-title`} className="min-h-0 flex-1 overflow-y-auto border-t border-cyan/15 px-4 py-3 text-sm">
      <div className="flex items-center justify-between">
        <h3 id={`${id}-title`} className="font-display font-semibold text-snow">
          Start a project
        </h3>
        <button
          type="button"
          onClick={onClose}
          aria-label="Close the project form"
          className="grid h-9 w-9 cursor-pointer place-items-center rounded-full text-snow/70 hover:text-snow"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>
      <div className="grid grid-cols-2 gap-2">
        <label className="col-span-2 text-xs text-snow/80">
          What do you need?
          <select ref={first} value={need} onChange={(e) => setNeed(e.target.value)} className={field} required>
            <option value="">Choose…</option>
            {ENQUIRY_NEEDS.map((n) => (
              <option key={n}>{n}</option>
            ))}
          </select>
        </label>
        <label className="text-xs text-snow/80">
          Type of organisation
          <select value={org} onChange={(e) => setOrg(e.target.value)} className={field} required>
            <option value="">Choose…</option>
            {ENQUIRY_ORGS.map((o) => (
              <option key={o}>{o}</option>
            ))}
          </select>
        </label>
        <label className="text-xs text-snow/80">
          Number of sites or branches (optional)
          <input value={sites} onChange={(e) => setSites(e.target.value.slice(0, 20))} inputMode="numeric" className={field} />
        </label>
        <label className="col-span-2 text-xs text-snow/80">
          Details (optional)
          <textarea
            value={details}
            onChange={(e) => setDetails(e.target.value.slice(0, MAX_DETAILS))}
            rows={2}
            maxLength={MAX_DETAILS}
            className={`${field} py-2`}
          />
        </label>
      </div>
      <p className="mt-2 text-xs text-mist">Nothing is saved on this website. This opens WhatsApp or email with your answers, so you can check them and send.</p>
      <div className="mt-2 flex gap-2">
        {ready ? (
          <a href={whatsappLink(message)} target="_blank" rel="noopener noreferrer" className={`${action} btn-primary`}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Open in WhatsApp
          </a>
        ) : (
          <button type="button" disabled className={`${action} btn-primary cursor-not-allowed opacity-50`}>
            <MessageCircle className="h-4 w-4" aria-hidden="true" /> Open in WhatsApp
          </button>
        )}
        {ready && (
          <a href={emailLink(`Project enquiry: ${need}`, message)} className={`${action} btn-secondary`}>
            <Mail className="h-4 w-4" aria-hidden="true" /> Email
          </a>
        )}
      </div>
      {!ready && <p className="mt-1 text-xs text-mist">Choose what you need and your organisation type to continue.</p>}
    </section>
  );
}
