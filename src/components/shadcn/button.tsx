/**
 * Button: React port of shadcn-solid's button (MIT, © hngngn,
 * https://github.com/hngngn/shadcn-solid, registry/ui/button.tsx). Same
 * classes and variants; native <button>/<Link> instead of Kobalte so it works
 * in server components and server-action forms. See THIRD_PARTY_NOTICES.md.
 */
import { cva, type VariantProps } from "class-variance-authority";
import Link from "next/link";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const buttonVariants = cva(
  [
    "inline-flex cursor-pointer items-center justify-center gap-2 whitespace-nowrap rounded-md text-sm font-medium transition-all [&_svg:not([class*=size-])]:size-4 shrink-0 outline-none",
    "disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0",
    "focus-visible:border-sc-ring focus-visible:ring-sc-ring/50 focus-visible:ring-[3px]",
    "aria-[invalid]:ring-sc-destructive/20 aria-[invalid]:border-sc-destructive",
  ],
  {
    variants: {
      variant: {
        default: "bg-sc-primary text-sc-primary-foreground shadow-xs hover:bg-sc-primary/90",
        destructive:
          "bg-sc-destructive text-white shadow-xs hover:bg-sc-destructive/90 focus-visible:ring-sc-destructive/20",
        outline:
          "border border-sc-border bg-sc-background shadow-xs hover:bg-sc-accent hover:text-sc-accent-foreground",
        secondary: "bg-sc-secondary text-sc-secondary-foreground hover:bg-sc-secondary/80",
        ghost: "hover:bg-sc-accent hover:text-sc-accent-foreground",
        link: "text-sc-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-9 px-4 py-2 has-[>svg]:px-3",
        sm: "h-8 rounded-md gap-1.5 px-3 has-[>svg]:px-2.5",
        lg: "h-10 rounded-md px-6 has-[>svg]:px-4",
        icon: "size-9",
        "icon-sm": "size-8",
        "icon-lg": "size-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

export type ButtonVariantProps = VariantProps<typeof buttonVariants>;

export function Button({
  className,
  variant,
  size,
  type = "button",
  ...props
}: ComponentProps<"button"> & ButtonVariantProps) {
  return (
    <button
      type={type}
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}

export function ButtonLink({
  className,
  variant,
  size,
  ...props
}: ComponentProps<typeof Link> & ButtonVariantProps) {
  return (
    <Link
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      {...props}
    />
  );
}
