import type { Metadata } from "next";
import { Check, ChevronDown, Minus } from "lucide-react";
import { Flash } from "@/components/admin/flash";
import { SettingsTabs } from "@/components/admin/settings";
import { CountBadge, PageTitle, Panel, Table, td, th } from "@/components/admin/ui";
import { InitialsAvatar, Pill } from "@/components/admin/dashboard-cards";
import { Input } from "@/components/admin/fields";
import { TeamAccessForm } from "@/components/admin/team-access-form";
import {
  AREAS,
  canAccess,
  normaliseAccess,
  TEAM_ROLES,
  teamRoleLabel,
  type Area,
} from "@/lib/auth/access";
import { inviteStaff, setStaffRole } from "@/lib/admin/team-actions";
import { requireStaff } from "@/lib/auth/staff";
import { createClient } from "@/lib/supabase/server";

export const metadata: Metadata = { title: "Equipo" };

type Member = {
  id: string;
  email: string;
  name: string;
  role: "owner" | "editor";
  title: string | null;
  access: Area[];
  lastSignIn: string | null;
};

const dateFmt = new Intl.DateTimeFormat("es-ES", { dateStyle: "short", timeZone: "Europe/Madrid" });

export default async function TeamPage({ searchParams }: PageProps<"/admin/equipo">) {
  const me = await requireStaff("owner");
  const { ok, error } = await searchParams;
  const db = await createClient();
  const { data } = await db.rpc("team_members");
  const members: Member[] = (data ?? []).map((m) => ({
    id: m.id,
    email: m.email,
    name: m.full_name || m.email,
    role: m.role,
    title: m.team_title,
    access: m.role === "owner" ? [] : normaliseAccess(m.admin_access),
    lastSignIn: m.last_sign_in_at,
  }));
  // Owners first, then by job.
  members.sort((a, b) => (a.role === b.role ? 0 : a.role === "owner" ? -1 : 1));

  return (
    <>
      <PageTitle crumbs={[{ label: "Ajustes" }]}>Ajustes</PageTitle>
      <SettingsTabs current="/admin/equipo" role="owner" />
      <Flash ok={ok} error={error} />

      <Panel
        title="Personas con acceso"
        description="Cada persona ve solo las pestañas de su rol. Cambia el rol o marca pestañas sueltas."
        badge={<CountBadge>{members.length}</CountBadge>}
      >
        <ul className="divide-y divide-secondary">
          {members.map((m) => (
            <li key={m.id} className="py-3 first:pt-0 last:pb-0">
              <details className="group">
                <summary className="flex cursor-pointer list-none flex-wrap items-center gap-3 rounded-lg outline-focus-ring focus-visible:outline-2 [&::-webkit-details-marker]:hidden">
                  <InitialsAvatar name={m.name} />
                  <div className="min-w-0 flex-1">
                    <p className="truncate font-medium text-primary">
                      {m.name}
                      {m.id === me.id && <span className="ml-1.5 text-tertiary">(tú)</span>}
                    </p>
                    <p className="truncate text-xs text-tertiary">
                      {m.email} ·{" "}
                      {m.lastSignIn
                        ? `último acceso ${dateFmt.format(new Date(m.lastSignIn))}`
                        : "aún no ha entrado"}
                    </p>
                  </div>
                  <Pill
                    className={
                      m.role === "owner"
                        ? "bg-brand-50 text-brand-700"
                        : "bg-secondary text-secondary"
                    }
                  >
                    {teamRoleLabel(m.role, m.title)}
                  </Pill>
                  <span className="text-xs text-tertiary">
                    {m.role === "owner" ? "todas las pestañas" : `${m.access.length} pestañas`}
                  </span>
                  {m.lastSignIn ? null : (
                    <Pill className="bg-warning-50 text-warning-700">Invitado</Pill>
                  )}
                  {m.id !== me.id && (
                    <span className="inline-flex items-center gap-1 text-sm font-semibold text-brand-secondary">
                      Editar
                      <ChevronDown
                        aria-hidden
                        className="size-4 transition-transform group-open:rotate-180"
                      />
                    </span>
                  )}
                </summary>
                {m.id === me.id ? (
                  <p className="mt-3 text-sm text-tertiary">
                    No puedes cambiar tu propio rol. Otro propietario puede hacerlo.
                  </p>
                ) : (
                  <div className="mt-4 rounded-xl bg-secondary/40 p-4">
                    <TeamAccessForm
                      action={setStaffRole.bind(null, m.id)}
                      initialRole={m.role === "owner" ? "owner" : (m.title ?? "personalizado")}
                      initialAreas={m.access}
                      submitLabel="Guardar cambios"
                      allowRemove
                    />
                  </div>
                )}
              </details>
            </li>
          ))}
        </ul>
      </Panel>

      <Panel
        title="Quién ve qué"
        description="Resumen de las pestañas de cada persona. Pagos, claves, Tablero CEO, Equipo y Empresa son solo del propietario."
      >
        <Table>
          <thead>
            <tr>
              <th className={th}>Pestaña</th>
              {members.map((m) => (
                <th key={m.id} className={`${th} text-center`}>
                  <span className="block max-w-28 truncate">{m.name.split(/[ @]/)[0]}</span>
                  <span className="block text-[11px] font-normal normal-case">
                    {teamRoleLabel(m.role, m.title)}
                  </span>
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {AREAS.map((a) => (
              <tr key={a.key}>
                <td className={td}>
                  <span className="font-medium text-primary">{a.label}</span>
                </td>
                {members.map((m) => (
                  <td key={m.id} className={`${td} text-center`}>
                    {canAccess(m, a.key) ? (
                      <Check aria-label="Sí" className="mx-auto size-4 text-success-600" />
                    ) : (
                      <Minus aria-label="No" className="mx-auto size-4 text-quaternary" />
                    )}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </Table>
      </Panel>

      <Panel
        title="Invitar a alguien"
        description="Recibe un email para crear su contraseña. Entra en /admin y solo ve sus pestañas."
      >
        <TeamAccessForm
          action={inviteStaff}
          initialRole="marketing"
          initialAreas={[...TEAM_ROLES[0].areas]}
          submitLabel="Enviar invitación"
        >
          <div className="grid max-w-2xl gap-3 md:grid-cols-2">
            <Input label="Email" name="email" type="email" required />
            <Input label="Nombre" name="fullName" />
          </div>
        </TeamAccessForm>
      </Panel>
    </>
  );
}
