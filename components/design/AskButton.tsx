"use client";

import { openChat } from "@/components/nav";
import { Button, type ButtonSize, type ButtonVariant } from "./Button";
import type { ReactNode } from "react";

/** Opens the AI chat (optionally with a question). Lets the surrounding section stay a server component. */
export function AskButton({
  question,
  variant = "secondary",
  size = "md",
  icon,
  className,
  children,
}: {
  question?: string;
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  className?: string;
  children: ReactNode;
}) {
  return (
    <Button variant={variant} size={size} icon={icon} className={className} onClick={() => openChat(question)}>
      {children}
    </Button>
  );
}
