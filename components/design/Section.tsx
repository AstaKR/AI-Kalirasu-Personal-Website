import { Fragment, isValidElement, type ReactNode } from "react";
import { Reveal } from "@/components/motion/Reveal";
import { RevealWords } from "@/components/motion/RevealWords";

export function Eyebrow({ children, className = "" }: { children: ReactNode; className?: string }) {
  return <p className={`eyebrow ${className}`.trim()}>{children}</p>;
}

/** Shared section shell: anchor id, vertical rhythm, the page container and a seam that draws in at the top. */
export function Section({ id, className = "", children }: { id: string; className?: string; children: ReactNode }) {
  return (
    <section id={id} className={`section-y relative ${className}`.trim()}>
      <Reveal className="section-seam-wrap">
        <span aria-hidden="true" className="section-seam" />
      </Reveal>
      <div className="container-x">{children}</div>
    </section>
  );
}

/** The title as plain text if it is only text (a string, or a fragment of strings); otherwise null. */
function plainText(node: ReactNode): string | null {
  if (typeof node === "string") return node;
  if (Array.isArray(node)) {
    const parts = node.map(plainText);
    return parts.every((p) => p !== null) ? parts.join("") : null;
  }
  if (isValidElement<{ children?: ReactNode }>(node) && node.type === Fragment) return plainText(node.props.children);
  return null;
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
  const text = plainText(title);
  return (
    <div className={`mb-12 max-w-3xl ${center ? "mx-auto text-center" : ""}`}>
      <Eyebrow className="mb-4">{eyebrow}</Eyebrow>
      {text !== null ? (
        <RevealWords as="h2" text={text} className="text-h2 text-snow" />
      ) : (
        <Reveal>
          <h2 className="text-h2 text-snow">{title}</h2>
        </Reveal>
      )}
      {intro && <p className={`mt-5 max-w-2xl text-mist sm:text-lg ${center ? "mx-auto" : ""}`}>{intro}</p>}
    </div>
  );
}
