/**
 * Admin buttons: the shadcn-solid Button variants (React port in
 * src/components/shadcn/button.tsx) behind the admin's older variant names,
 * so every page keeps working. Native <button>/<Link> for server actions.
 */
import Link from "next/link";
import type { ComponentProps } from "react";
import { buttonVariants } from "@/components/shadcn/button";
import { cn } from "@/lib/cn";

export type ButtonVariant =
  | "primary"
  | "secondary"
  | "outline"
  | "tertiary"
  | "ghost"
  | "link"
  | "danger"
  | "danger-outline"
  | "whatsapp";
type Size = "sm" | "md" | "lg";

const VARIANTS = {
  primary: "default",
  secondary: "outline",
  outline: "outline",
  tertiary: "ghost",
  ghost: "ghost",
  link: "link",
  danger: "destructive",
  whatsapp: "default",
  "danger-outline": "outline",
} as const;
const SIZES = { sm: "sm", md: "default", lg: "lg" } as const;

type StyleProps = { variant?: ButtonVariant; size?: Size };

export function adminButtonClasses(
  { variant = "primary", size = "md" }: StyleProps = {},
  extra?: string,
) {
  return cn(
    buttonVariants({ variant: VARIANTS[variant], size: SIZES[size] }),
    variant === "danger-outline" && "text-sc-destructive hover:text-sc-destructive",
    variant === "link" && "h-auto px-0 has-[>svg]:px-0",
    extra,
  );
}

export function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentProps<"button"> & StyleProps) {
  return (
    <button type={type} className={adminButtonClasses({ variant, size }, className)} {...props} />
  );
}

export function ButtonLink({
  variant,
  size,
  className,
  ...props
}: ComponentProps<typeof Link> & StyleProps) {
  return <Link className={adminButtonClasses({ variant, size }, className)} {...props} />;
}
export const buttonClasses = adminButtonClasses;
