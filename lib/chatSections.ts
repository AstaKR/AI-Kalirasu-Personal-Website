// The page sections the chat can be told about, in page order. Shared by the chat (client) and the
// chat route (server). Only these names are ever passed to the AI, so a visitor cannot use this
// field to send it instructions.
export const CHAT_SECTIONS = {
  top: "Opening introduction",
  stats: "Key numbers",
  about: "About",
  experience: "Career journey",
  projects: "Projects",
  services: "Services for clients",
  products: "LevelUp products (ASTA)",
  hire: "Ways to work together",
  contact: "Contact",
} as const;

export type ChatSection = keyof typeof CHAT_SECTIONS;

/** The readable name of a known section, or undefined for anything else. */
export function sectionLabel(id: unknown): string | undefined {
  return typeof id === "string" && Object.hasOwn(CHAT_SECTIONS, id) ? CHAT_SECTIONS[id as ChatSection] : undefined;
}
