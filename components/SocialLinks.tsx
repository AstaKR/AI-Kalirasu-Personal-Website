import type { SocialId, SocialLink } from "@/lib/social";

// Simple outline marks for each platform, drawn to match the site's line icons.
const marks: Record<SocialId, React.ReactNode> = {
  linkedin: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="3" />
      <path d="M8 10v7M8 7v.01M12 17v-4a2 2 0 0 1 4 0v4M12 10v7" />
    </>
  ),
  instagram: (
    <>
      <rect x="3" y="3" width="18" height="18" rx="5" />
      <circle cx="12" cy="12" r="4" />
      <path d="M17.5 6.5v.01" />
    </>
  ),
  facebook: <path d="M15 3h-2.5A3.5 3.5 0 0 0 9 6.5V10H6.5v3.5H9V21h3.5v-7.5H15l.5-3.5h-3V7a1 1 0 0 1 1-1H15z" />,
  youtube: (
    <>
      <rect x="2.5" y="5.5" width="19" height="13" rx="4" />
      <path d="m10 9 5 3-5 3z" />
    </>
  ),
};

/** Icon links to the social profiles that are set. Renders nothing when none are. */
export function SocialLinks({ links, className = "" }: { links: SocialLink[]; className?: string }) {
  if (!links.length) return null;
  return (
    <ul className={`flex items-center justify-center gap-2 ${className}`} aria-label="Social profiles">
      {links.map((l) => (
        <li key={l.id}>
          <a
            href={l.url}
            target="_blank"
            rel="noopener noreferrer me"
            aria-label={`Kalirasu on ${l.label} (opens in a new tab)`}
            title={l.label}
            className="glass grid h-11 w-11 place-items-center rounded-full text-snow/80 transition-colors hover:text-cyan"
          >
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth={1.7} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              {marks[l.id]}
            </svg>
          </a>
        </li>
      ))}
    </ul>
  );
}
