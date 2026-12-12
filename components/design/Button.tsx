import type { AnchorHTMLAttributes, ButtonHTMLAttributes, ReactNode } from "react";

export type ButtonVariant = "primary" | "sunset" | "secondary" | "ghost";
export type ButtonSize = "md" | "lg";

type Common = {
  variant?: ButtonVariant;
  size?: ButtonSize;
  icon?: ReactNode;
  iconRight?: ReactNode;
  className?: string;
  children: ReactNode;
};
type AsLink = Common & { href: string; external?: boolean; download?: boolean } & Omit<AnchorHTMLAttributes<HTMLAnchorElement>, "children" | "className">;
type AsButton = Common & { href?: undefined } & Omit<ButtonHTMLAttributes<HTMLButtonElement>, "children" | "className">;
export type ButtonProps = AsLink | AsButton;

export function buttonClasses(variant: ButtonVariant = "primary", size: ButtonSize = "md", className = "") {
  return `btn btn-${variant} btn-${size} ${className}`.trim();
}

/** Server-safe button: an <a> when given an href, otherwise a <button type="button">. */
export function Button(props: ButtonProps) {
  const { variant, size, icon, iconRight, className, children } = props;
  const cls = buttonClasses(variant, size, className);
  const inner = (
    <>
      {icon}
      {children}
      {iconRight}
    </>
  );
  if (props.href !== undefined) {
    // eslint-disable-next-line @typescript-eslint/no-unused-vars
    const { variant: _v, size: _s, icon: _i, iconRight: _r, className: _c, children: _ch, external, ...rest } = props;
    const ext = external ? { target: "_blank", rel: "noopener noreferrer" } : {};
    return (
      <a {...rest} {...ext} className={cls}>
        {inner}
      </a>
    );
  }
  // eslint-disable-next-line @typescript-eslint/no-unused-vars
  const { variant: _v, size: _s, icon: _i, iconRight: _r, className: _c, children: _ch, href: _h, ...rest } = props;
  return (
    <button type="button" {...rest} className={cls}>
      {inner}
    </button>
  );
}
