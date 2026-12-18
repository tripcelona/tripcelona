/** Badge: React port of shadcn-solid registry/ui/badge.tsx (MIT, © hngngn). */
import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

export const badgeVariants = cva(
  "inline-flex items-center justify-center rounded-md border px-2 py-0.5 text-xs font-medium w-fit whitespace-nowrap shrink-0 [&>svg]:size-3 gap-1 [&>svg]:pointer-events-none focus-visible:border-sc-ring focus-visible:ring-sc-ring/50 focus-visible:ring-[3px] transition-[color,box-shadow] overflow-hidden",
  {
    variants: {
      variant: {
        default:
          "border-transparent bg-sc-primary text-sc-primary-foreground [a&]:hover:bg-sc-primary/90",
        secondary:
          "border-transparent bg-sc-secondary text-sc-secondary-foreground [a&]:hover:bg-sc-secondary/90",
        destructive:
          "border-transparent bg-sc-destructive text-white [a&]:hover:bg-sc-destructive/90",
        outline:
          "border-sc-border text-sc-foreground [a&]:hover:bg-sc-accent [a&]:hover:text-sc-accent-foreground",
      },
    },
    defaultVariants: { variant: "default" },
  },
);

export function Badge({
  className,
  variant,
  ...props
}: ComponentProps<"span"> & VariantProps<typeof badgeVariants>) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant }), className)} {...props} />
  );
}
