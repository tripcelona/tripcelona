"use client";

/**
 * Alerts and toast notifications, recreated after the Untitled UI alert and
 * notification patterns (featured icon, title, supporting text, close button).
 * The toast does not hide itself on a timer (WCAG 2.2.1).
 */
import { AlertCircle, CheckCircle, InfoCircle, X } from "@untitledui/icons";
import { useState, type ReactNode } from "react";
import { alertVariants, AlertDescription, AlertTitle } from "@/components/shadcn/misc";
import { cn } from "@/lib/cn";

type Tone = "brand" | "success" | "warning" | "error" | "gray";
const ICONS = {
  brand: InfoCircle,
  gray: InfoCircle,
  success: CheckCircle,
  warning: AlertCircle,
  error: AlertCircle,
};

export function Alert({
  tone = "brand",
  title,
  children,
  action,
  dismissible = false,
  className,
}: {
  tone?: Tone;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  dismissible?: boolean;
  className?: string;
}) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div
      role={tone === "error" ? "alert" : "status"}
      className={cn(
        alertVariants({
          variant:
            tone === "error"
              ? "destructive"
              : tone === "success"
                ? "success"
                : tone === "warning"
                  ? "warning"
                  : "default",
        }),
        "pr-12",
        className,
      )}
    >
      {(() => {
        const Icon = ICONS[tone];
        return <Icon aria-hidden />;
      })()}
      <AlertTitle>{title}</AlertTitle>
      {children && <AlertDescription>{children}</AlertDescription>}
      {action && <div className="col-start-2 mt-2 flex flex-wrap gap-3">{action}</div>}
      {dismissible && (
        <button
          type="button"
          onClick={() => setOpen(false)}
          aria-label="Cerrar aviso"
          className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-md text-sc-muted-foreground hover:bg-sc-accent hover:text-sc-foreground"
        >
          <X aria-hidden className="size-4" />
        </button>
      )}
    </div>
  );
}

/** Floating success notification (bottom right), dismissed by the person. */
export function Toast({ message }: { message: string }) {
  const [open, setOpen] = useState(true);
  if (!open) return null;
  return (
    <div
      role="status"
      className="fixed inset-x-4 bottom-4 z-50 mx-auto flex max-w-sm items-start gap-4 rounded-lg border border-sc-border bg-sc-popover p-4 text-sc-popover-foreground shadow-lg sm:right-6 sm:bottom-6 sm:left-auto sm:mx-0"
    >
      <CheckCircle aria-hidden className="mt-0.5 size-4 shrink-0 text-sc-success" />
      <div className="min-w-0 flex-1 pt-0.5 pr-6">
        <p className="text-sm font-semibold">Hecho</p>
        <p className="mt-1 text-sm text-sc-muted-foreground">{message}</p>
      </div>
      <button
        type="button"
        onClick={() => setOpen(false)}
        aria-label="Cerrar aviso"
        className="absolute top-2 right-2 flex size-8 items-center justify-center rounded-md text-sc-muted-foreground hover:bg-sc-accent hover:text-sc-foreground"
      >
        <X aria-hidden className="size-4" />
      </button>
    </div>
  );
}
