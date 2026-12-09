import type { ReactNode } from "react";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`.trim()}>{children}</p>;
}

/** Shared section shell: anchor id, vertical rhythm and the page container. */
export function Section({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`section-y relative ${className}`.trim()}>
      <div className="container-x">{children}</div>
    </section>
  );
}

/** Eyebrow, then H2, then intro: the one heading pattern used by every section. */
export function SectionHeading({
  eyebrow,
  title,
  intro,
  align = "center",
}: {
  eyebrow: string;
  title: ReactNode;
  intro?: ReactNode;
  align?: "center" | "left";
}) {
  const center = align === "center";
  return (
    <div className={`mb-12 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
      <h2 className="text-h2 text-snow">{title}</h2>
      {intro && <p className={`mt-5 max-w-2xl text-mist sm:text-lg ${center ? "mx-auto" : ""}`}>{intro}</p>}
    </div>
  );
}
