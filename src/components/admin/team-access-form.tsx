"use client";

/**
 * Role + tab picker for one team member (Ajustes > Equipo). Picking a job
 * ticks its tabs; changing a tick by hand turns the job into "Personalizado".
 * Posts `role` (owner | team | none), `title` and one `areas` value per tick.
 */
import { useState } from "react";
import { AREAS, OWNER_ONLY_PAGES, TEAM_ROLES, type Area } from "@/lib/auth/access";
import { cn } from "@/lib/cn";
import { Button } from "./button";

type Props = {
  action: (form: FormData) => void | Promise<void>;
  /** "owner", a TEAM_ROLES key, or "none" (no access yet / remove). */
  initialRole: string;
  initialAreas: Area[];
  submitLabel: string;
  allowRemove?: boolean;
  /** Extra fields (email, name) for the invite form. */
  children?: React.ReactNode;
};

const OWNER_LABELS: Record<(typeof OWNER_ONLY_PAGES)[number], string> = {
  ceo: "Tablero CEO",
  pagos: "Pagos y claves",
  equipo: "Equipo",
  ajustes: "Empresa",
};

export function TeamAccessForm({
  action,
  initialRole,
  initialAreas,
  submitLabel,
  allowRemove,
  children,
}: Props) {
  const [role, setRole] = useState(initialRole);
  const [areas, setAreas] = useState<Set<Area>>(new Set(initialAreas));
  const owner = role === "owner";
  const none = role === "none";

  function pickRole(next: string) {
    setRole(next);
    const preset = TEAM_ROLES.find((r) => r.key === next);
    if (preset && preset.key !== "personalizado") setAreas(new Set(preset.areas));
  }

  function toggle(area: Area) {
    const next = new Set(areas);
    if (next.has(area)) next.delete(area);
    else next.add(area);
    setAreas(next);
    if (!owner && !none) setRole("personalizado");
  }

  return (
    <form action={action} className="grid gap-4">
      {children}
      <fieldset>
        <legend className="mb-2 text-sm font-medium text-secondary">Rol</legend>
        <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
          <RoleOption
            value="owner"
            current={role}
            onPick={pickRole}
            label="Propietario"
            description="Todo, incluidos pagos, claves, Tablero CEO y equipo."
          />
          {TEAM_ROLES.map((r) => (
            <RoleOption
              key={r.key}
              value={r.key}
              current={role}
              onPick={pickRole}
              label={r.label}
              description={r.description}
            />
          ))}
          {allowRemove && (
            <RoleOption
              value="none"
              current={role}
              onPick={pickRole}
              label="Quitar acceso"
              description="Ya no puede entrar en el panel."
              danger
            />
          )}
        </div>
        <input type="hidden" name="role" value={role} />
      </fieldset>

      {!none && (
        <fieldset>
          <legend className="mb-2 text-sm font-medium text-secondary">
            Pestañas que puede abrir
            <span className="ml-2 font-normal text-tertiary">
              {owner ? "todas" : `${areas.size} de ${AREAS.length}`}
            </span>
          </legend>
          <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            <TabBox label="Panel y Mi cuenta" hint="Siempre" checked disabled />
            {AREAS.map((a) => (
              <TabBox
                key={a.key}
                label={a.label}
                hint={a.hint}
                checked={owner || areas.has(a.key)}
                disabled={owner}
                onChange={() => toggle(a.key)}
                name={owner ? undefined : "areas"}
                value={a.key}
              />
            ))}
            {OWNER_ONLY_PAGES.map((k) => (
              <TabBox
                key={k}
                label={OWNER_LABELS[k]}
                hint="Solo propietario"
                checked={owner}
                disabled
              />
            ))}
          </div>
        </fieldset>
      )}

      <div>
        <Button type="submit" variant={none ? "secondary" : "primary"} className="h-10">
          {submitLabel}
        </Button>
      </div>
    </form>
  );
}

function RoleOption({
  value,
  current,
  onPick,
  label,
  description,
  danger,
}: {
  value: string;
  current: string;
  onPick: (v: string) => void;
  label: string;
  description: string;
  danger?: boolean;
}) {
  const active = value === current;
  return (
    <button
      type="button"
      aria-pressed={active}
      onClick={() => onPick(value)}
      className={cn(
        "rounded-xl p-3 text-left ring-1 transition-colors outline-focus-ring ring-inset focus-visible:outline-2",
        active
          ? danger
            ? "bg-error-50 ring-2 ring-error-500"
            : "bg-brand-50 ring-2 ring-brand-600"
          : "bg-primary ring-secondary hover:bg-secondary",
      )}
    >
      <span
        className={cn(
          "block text-sm font-semibold",
          danger ? "text-error-700" : active ? "text-brand-700" : "text-primary",
        )}
      >
        {label}
      </span>
      <span className="mt-0.5 block text-xs text-tertiary">{description}</span>
    </button>
  );
}

function TabBox({
  label,
  hint,
  checked,
  disabled,
  onChange,
  name,
  value,
}: {
  label: string;
  hint: string;
  checked: boolean;
  disabled?: boolean;
  onChange?: () => void;
  name?: string;
  value?: string;
}) {
  return (
    <label
      className={cn(
        "flex items-start gap-2.5 rounded-lg p-2.5 ring-1 ring-secondary ring-inset",
        disabled ? "bg-secondary/60 text-tertiary" : "cursor-pointer hover:bg-secondary",
        checked && !disabled && "bg-brand-50/60 ring-brand-200",
      )}
    >
      <input
        type="checkbox"
        className="mt-0.5 size-4 accent-brand-600"
        checked={checked}
        disabled={disabled}
        onChange={onChange}
        name={name}
        value={value}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-primary">{label}</span>
        <span className="block text-xs text-tertiary">{hint}</span>
      </span>
    </label>
  );
}
