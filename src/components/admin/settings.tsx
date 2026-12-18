/**
 * Settings page parts, recreated after the Untitled UI settings page
 * pattern: link tabs with an underline, a section header with actions, and
 * label-left / fields-right rows split by dividers.
 */
import { LinkTabsList } from "@/components/shadcn/tabs";
import Link from "next/link";
import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

const TABS = [
  { href: "/admin/cuenta", label: "Mi cuenta" },
  { href: "/admin/equipo", label: "Equipo", ownerOnly: true },
  { href: "/admin/ajustes", label: "Empresa", ownerOnly: true },
];

export function SettingsTabs({ current, role }: { current: string; role: "owner" | "editor" }) {
  return (
    <LinkTabsList
      label="Ajustes"
      className="-mt-2 mb-8"
      tabs={TABS.filter((t) => role === "owner" || !t.ownerOnly).map((t) => ({
        href: t.href,
        label: t.label,
        active: t.href === current,
      }))}
    />
  );
}

/** One settings row: label and help on the left, the fields on the right. */
export function SettingsRow({
  label,
  description,
  children,
}: {
  label: string;
  description?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="grid gap-4 border-b border-sc-border py-5 lg:grid-cols-[minmax(200px,280px)_minmax(0,512px)] lg:gap-8">
      <div>
        <p className="text-sm font-medium">{label}</p>
        {description && <p className="mt-0.5 text-sm text-sc-muted-foreground">{description}</p>}
      </div>
      <div className="flex flex-col gap-4">{children}</div>
    </div>
  );
}
