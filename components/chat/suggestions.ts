// Starter questions shown in an empty chat. Every answer comes from lib/profile and lib/projects.
export type SuggestionGroup = {
  label: "Recruiter" | "Technical" | "Projects" | "ASTA products" | "Freelance";
  questions: string[];
};

export const suggestionGroups: SuggestionGroup[] = [
  {
    label: "Recruiter",
    questions: [
      "Why should we hire Kalirasu?",
      "Why is Kalirasu a good fit for an IT Manager role?",
      "What hospital IT experience does he have?",
      "Is he available to join, and where?",
      "Kalirasu-வின் அனுபவம் என்ன?",
    ],
  },
  {
    label: "Technical",
    questions: [
      "Can he manage multi-location IT infrastructure?",
      "How does he run backup and disaster recovery?",
      "What network security does he set up for branches?",
    ],
  },
  {
    label: "Projects",
    questions: ["Tell me about his multi-site hospital IT work.", "What did he do for 85+ retail stores?"],
  },
  { label: "ASTA products", questions: ["What is ASTA Desk?", "What is ASTA One?"] },
  {
    label: "Freelance",
    questions: [
      "How can I start a project with him?",
      "Can he set up a firewall and VPN for my branches?",
      "I need NAS backup for my clinic. Can he help?",
    ],
  },
];
