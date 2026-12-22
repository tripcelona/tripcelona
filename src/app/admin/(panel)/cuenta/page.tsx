import type { Metadata } from "next";
import { ChangePassword, MfaSetup } from "@/components/admin/account-security";
import { SettingsRow, SettingsTabs } from "@/components/admin/settings";
import { PageTitle, SectionHeader } from "@/components/admin/ui";
import { Flash } from "@/components/admin/flash";
import { ProfileForm } from "@/components/admin/profile-form";
import { teamRoleLabel } from "@/lib/auth/access";
import { saveProfile } from "@/lib/admin/profile-actions";
import { staffInitials } from "@/lib/admin/initials";
import { requireStaff } from "@/lib/auth/staff";

export const metadata: Metadata = { title: "Mi cuenta" };

export default async function AccountPage({ searchParams }: PageProps<"/admin/cuenta">) {
  const staff = await requireStaff();
  const { ok, error } = await searchParams;
  return (
    <>
      <PageTitle crumbs={[{ label: "Ajustes" }]}>Ajustes</PageTitle>
      <SettingsTabs current="/admin/cuenta" role={staff.role} />
      <SectionHeader title="Mi cuenta" description="Tu acceso al panel y su seguridad." />
      <Flash ok={ok} error={error} />
      <SettingsRow label="Perfil" description="Tu nombre, tu foto y el idioma del panel.">
        <ProfileForm
          name={staff.name ?? ""}
          email={staff.email}
          role={staff.role}
          roleLabel={teamRoleLabel(staff.role, staff.title)}
          avatar={staff.avatar}
          initials={staffInitials(staff)}
          save={saveProfile}
        />
      </SettingsRow>
      <SettingsRow label="Contraseña" description="Cámbiala cuando quieras.">
        <ChangePassword />
      </SettingsRow>
      <SettingsRow
        label="Verificación en dos pasos"
        description="Un código de tu app de autenticación además de la contraseña."
      >
        <MfaSetup />
      </SettingsRow>
    </>
  );
}
