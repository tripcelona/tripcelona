"use client";

/** "Mi cuenta" profile card: photo with live preview, name, email, role and admin language. */
import { Camera, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useFormStatus } from "react-dom";
import { Button } from "@/components/admin/button";
import { adminControl } from "@/components/admin/fields";
import { selectClass } from "@/components/shadcn/form";
import { useAdminLang } from "@/components/admin/admin-language";
import { cn } from "@/lib/cn";

type Props = {
  name: string;
  email: string;
  role: "owner" | "editor";
  /** "Propietario", "Marketing / anuncios"... */
  roleLabel?: string;
  avatar: string | null;
  initials: string;
  save: (fd: FormData) => void | Promise<void>;
};

function SaveButton() {
  const { pending } = useFormStatus();
  return (
    <Button type="submit" disabled={pending}>
      {pending ? "Guardando…" : "Guardar perfil"}
    </Button>
  );
}

export function ProfileForm({ name, email, role, roleLabel, avatar, initials, save }: Props) {
  const { lang, setLang } = useAdminLang();
  const [preview, setPreview] = useState<string | null>(avatar);
  const [removed, setRemoved] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  return (
    <form action={save} className="flex flex-col gap-5">
      <input type="hidden" name="removePhoto" value={removed ? "1" : "0"} />
      <div className="flex flex-wrap items-center gap-4">
        <span className="relative flex size-20 shrink-0 items-center justify-center overflow-hidden rounded-full bg-sc-muted text-2xl font-medium text-sc-foreground">
          {preview ? (
            // eslint-disable-next-line @next/next/no-img-element -- local preview / data URL
            <img src={preview} alt="" className="size-full object-cover" />
          ) : (
            initials
          )}
        </span>
        <div className="flex flex-col gap-2">
          <div className="flex flex-wrap gap-2">
            <Button variant="secondary" size="sm" onClick={() => fileRef.current?.click()}>
              <Camera aria-hidden />
              {preview ? "Cambiar foto" : "Subir foto"}
            </Button>
            {preview && (
              <Button
                variant="tertiary"
                size="sm"
                onClick={() => {
                  setPreview(null);
                  setRemoved(true);
                  if (fileRef.current) fileRef.current.value = "";
                }}
              >
                <Trash2 aria-hidden />
                Quitar
              </Button>
            )}
          </div>
          <p className="text-sm text-tertiary">JPG, PNG o WebP. Se recorta en cuadrado.</p>
        </div>
        <input
          ref={fileRef}
          type="file"
          name="photo"
          accept="image/jpeg,image/png,image/webp,image/avif,image/gif"
          className="sr-only"
          tabIndex={-1}
          aria-label="Foto de perfil"
          onChange={(e) => {
            const f = e.target.files?.[0];
            if (!f) return;
            setPreview(URL.createObjectURL(f));
            setRemoved(false);
          }}
        />
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-name" className="text-sm font-medium text-secondary">
            Nombre
          </label>
          <input
            id="profile-name"
            name="name"
            defaultValue={name}
            required
            minLength={2}
            maxLength={80}
            autoComplete="name"
            className={adminControl}
          />
          <p className="text-sm text-tertiary">Sale en el saludo del panel y en el menú.</p>
        </div>
        <div className="flex flex-col gap-1.5">
          <label htmlFor="profile-lang" className="text-sm font-medium text-secondary">
            Idioma del panel
          </label>
          <select
            id="profile-lang"
            name="lang"
            value={lang}
            onChange={(e) => setLang(e.target.value === "en" ? "en" : "es")}
            className={selectClass}
          >
            <option value="es">Español</option>
            <option value="en">English</option>
          </select>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-secondary">Email</span>
          <p className="flex h-11 items-center rounded-lg bg-secondary px-3.5 text-md text-tertiary ring-1 ring-secondary ring-inset">
            {email}
          </p>
        </div>
        <div className="flex flex-col gap-1.5">
          <span className="text-sm font-medium text-secondary">Rol</span>
          <p className="flex h-11 items-center rounded-lg bg-secondary px-3.5 text-md text-tertiary ring-1 ring-secondary ring-inset">
            {roleLabel ?? (role === "owner" ? "Propietario" : "Editor")}
          </p>
        </div>
      </div>
      <div className="flex justify-end">
        <SaveButton />
      </div>
    </form>
  );
}
