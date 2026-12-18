"use client";

/**
 * Home page editor: one card per section, one row per item (title + text)
 * with add / move / remove buttons and an icon picker for the reasons,
 * live character counters, a Google result preview and a sticky save bar.
 * Lists travel to the server action as JSON in hidden fields.
 */
import {
  ArrowDown,
  ArrowUp,
  ExternalLink,
  Plus,
  RotateCcw,
  Trash2,
  type LucideIcon,
} from "lucide-react";
import { useEffect, useId, useMemo, useState, type ReactNode } from "react";
import { useFormStatus } from "react-dom";
import { adminButtonClasses, Button } from "@/components/admin/button";
import { adminControl } from "@/components/admin/fields";
import { textareaClass } from "@/components/shadcn/form";
import { cn } from "@/lib/cn";
import { REASON_ICONS, reasonIconKey } from "@/lib/home-icons";
import {
  HOME_LIMITS,
  REASON_ICON_KEYS,
  type HomeContent,
  type Pair,
  type ReasonIconKey,
} from "@/lib/site-content-shared";

type Props = {
  initial: HomeContent;
  save: (fd: FormData) => void | Promise<void>;
  reset: (fd: FormData) => void | Promise<void>;
};

const SITE_URL = "https://www.tripcelona.com";

const SECTIONS = [
  { id: "portada", label: "Portada" },
  { id: "por-que", label: "Por qué Tripcelona" },
  { id: "como-funciona", label: "Cómo funciona" },
  { id: "grupos", label: "Grupos" },
  { id: "google", label: "Google (SEO)" },
] as const;

/** Reasons get their launch icon written in, so moving one keeps its icon. */
const withIcons = (reasons: Pair[]): Pair[] =>
  reasons.map((r, i) => ({ ...r, icon: reasonIconKey(r.icon, i) }));

export function HomeEditor({ initial, save, reset }: Props) {
  const start = useMemo(() => ({ ...initial, reasons: withIcons(initial.reasons) }), [initial]);
  const [c, setC] = useState<HomeContent>(start);
  const dirty = JSON.stringify(c) !== JSON.stringify(start);
  const set = <K extends keyof HomeContent>(k: K, v: HomeContent[K]) =>
    setC((prev) => ({ ...prev, [k]: v }));

  const [active, setActive] = useState<string>(SECTIONS[0].id);
  useEffect(() => {
    const io = new IntersectionObserver(
      (entries) => {
        const hit = entries.find((e) => e.isIntersecting);
        if (hit) setActive(hit.target.id);
      },
      { rootMargin: "-20% 0px -70% 0px" },
    );
    SECTIONS.forEach((s) => {
      const el = document.getElementById(s.id);
      if (el) io.observe(el);
    });
    return () => io.disconnect();
  }, []);

  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  return (
    <form action={save} className="pb-28">
      <input type="hidden" name="reasonsJson" value={JSON.stringify(c.reasons)} />
      <input type="hidden" name="stepsJson" value={JSON.stringify(c.steps)} />
      <input type="hidden" name="groupPointsJson" value={JSON.stringify(c.groupPoints)} />

      <div className="grid grid-cols-[minmax(0,1fr)] gap-8 lg:grid-cols-[200px_minmax(0,1fr)]">
        <nav aria-label="Secciones" className="min-w-0 lg:sticky lg:top-6 lg:self-start">
          <ul className="-mx-1 flex gap-1 overflow-x-auto pb-1 lg:mx-0 lg:flex-col lg:overflow-visible">
            {SECTIONS.map((s) => (
              <li key={s.id} className="shrink-0">
                <a
                  href={`#${s.id}`}
                  aria-current={active === s.id ? "true" : undefined}
                  className={cn(
                    "block rounded-md px-3 py-2 text-sm font-semibold whitespace-nowrap hover:bg-primary_hover hover:text-secondary",
                    active === s.id ? "bg-secondary text-secondary" : "text-tertiary",
                  )}
                >
                  {s.label}
                </a>
              </li>
            ))}
          </ul>
          <div className="mt-4 hidden border-t border-secondary pt-4 lg:block">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className={adminButtonClasses({ variant: "secondary", size: "sm" }, "w-full")}
            >
              <ExternalLink aria-hidden />
              Ver la página
            </a>
            <button
              type="submit"
              formAction={reset}
              formNoValidate
              onClick={(e) => {
                if (!window.confirm("¿Volver a los textos originales? Se pierden tus cambios."))
                  e.preventDefault();
              }}
              className={adminButtonClasses({ variant: "tertiary", size: "sm" }, "mt-2 w-full")}
            >
              <RotateCcw aria-hidden />
              Restaurar textos originales
            </button>
          </div>
        </nav>

        <div className="flex max-w-3xl min-w-0 flex-col gap-6">
          <Card
            id="portada"
            title="Portada"
            description="Lo primero que ve el visitante, sobre el vídeo."
          >
            <TextField
              label="Título principal"
              name="heroTitle"
              value={c.heroTitle}
              max={100}
              onChange={(v) => set("heroTitle", v)}
            />
            <TextField
              label="Texto bajo el título"
              name="heroLead"
              value={c.heroLead}
              max={320}
              rows={3}
              onChange={(v) => set("heroLead", v)}
            />
          </Card>

          <Card
            id="por-que"
            title="Por qué Tripcelona"
            description="El título de la sección y los motivos, cada uno con su icono."
          >
            <TextField
              label="Título de la sección"
              name="whyTitle"
              value={c.whyTitle}
              max={120}
              onChange={(v) => set("whyTitle", v)}
            />
            <PairList
              items={c.reasons}
              onChange={(v) => set("reasons", v)}
              limits={HOME_LIMITS.reasons}
              noun="Motivo"
              addLabel="Añadir motivo"
              withIcon
            />
          </Card>

          <Card
            id="como-funciona"
            title="Cómo funciona"
            description="Los pasos para reservar, en orden."
          >
            <TextField
              label="Título de la sección"
              name="stepsTitle"
              value={c.stepsTitle}
              max={100}
              onChange={(v) => set("stepsTitle", v)}
            />
            <PairList
              items={c.steps}
              onChange={(v) => set("steps", v)}
              limits={HOME_LIMITS.steps}
              noun="Paso"
              addLabel="Añadir paso"
            />
          </Card>

          <Card
            id="grupos"
            title="Grupos"
            description="Bloque azul para empresas, colegios y amigos."
          >
            <TextField
              label="Título del bloque"
              name="groupsTitle"
              value={c.groupsTitle}
              max={100}
              onChange={(v) => set("groupsTitle", v)}
            />
            <PointList items={c.groupPoints} onChange={(v) => set("groupPoints", v)} />
          </Card>

          <Card
            id="google"
            title="Google (SEO)"
            description="Cómo aparece la página de inicio en los resultados de Google."
          >
            <TextField
              label="Título en Google"
              name="seoTitle"
              value={c.seoTitle}
              max={70}
              ideal={[30, 60]}
              onChange={(v) => set("seoTitle", v)}
            />
            <TextField
              label="Descripción en Google"
              name="seoDescription"
              value={c.seoDescription}
              max={170}
              ideal={[120, 160]}
              rows={3}
              onChange={(v) => set("seoDescription", v)}
            />
            <GooglePreview title={c.seoTitle} description={c.seoDescription} />
          </Card>

          <div className="flex flex-wrap gap-2 lg:hidden">
            <a
              href="/"
              target="_blank"
              rel="noreferrer"
              className={adminButtonClasses({ variant: "secondary", size: "sm" })}
            >
              <ExternalLink aria-hidden />
              Ver la página
            </a>
            <button
              type="submit"
              formAction={reset}
              formNoValidate
              onClick={(e) => {
                if (!window.confirm("¿Volver a los textos originales? Se pierden tus cambios."))
                  e.preventDefault();
              }}
              className={adminButtonClasses({ variant: "tertiary", size: "sm" })}
            >
              <RotateCcw aria-hidden />
              Restaurar textos originales
            </button>
          </div>
        </div>
      </div>

      <SaveBar dirty={dirty} onDiscard={() => setC(start)} />
    </form>
  );
}

function Card({
  id,
  title,
  description,
  children,
}: {
  id: string;
  title: string;
  description: string;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={`${id}-title`}
      className="scroll-mt-6 rounded-xl bg-primary shadow-xs ring-1 ring-secondary ring-inset"
    >
      <header className="border-b border-secondary px-4 py-4 md:px-6">
        <h2 id={`${id}-title`} className="text-md font-semibold text-primary">
          {title}
        </h2>
        <p className="mt-0.5 text-sm text-tertiary">{description}</p>
      </header>
      <div className="flex flex-col gap-5 px-4 py-5 md:px-6">{children}</div>
    </section>
  );
}

function Counter({ n, max, ideal }: { n: number; max: number; ideal?: [number, number] }) {
  const over = n > max;
  const off = ideal && n > 0 && (n < ideal[0] || n > ideal[1]);
  return (
    <span
      aria-live="polite"
      className={cn(
        "text-xs tabular-nums",
        over
          ? "font-semibold text-error-primary"
          : off
            ? "text-warning-primary"
            : "text-quaternary",
      )}
    >
      {n}/{max}
    </span>
  );
}

function TextField({
  label,
  name,
  value,
  max,
  rows,
  ideal,
  hideLabel,
  placeholder,
  onChange,
}: {
  label: string;
  name?: string;
  value: string;
  max: number;
  rows?: number;
  ideal?: [number, number];
  hideLabel?: boolean;
  placeholder?: string;
  onChange: (v: string) => void;
}) {
  const id = useId();
  const common = {
    id,
    name,
    value,
    required: true,
    maxLength: max,
    placeholder,
    onChange: (e: { target: { value: string } }) => onChange(e.target.value),
  };
  return (
    <div className="flex flex-col gap-1.5">
      <div className="flex items-baseline justify-between gap-3">
        <label
          htmlFor={id}
          className={cn("text-sm font-medium text-secondary", hideLabel && "sr-only")}
        >
          {label}
        </label>
        <Counter n={value.length} max={max} ideal={ideal} />
      </div>
      {rows ? (
        <textarea {...common} rows={rows} className={cn(textareaClass, "resize-y")} />
      ) : (
        <input {...common} className={adminControl} />
      )}
    </div>
  );
}

function IconButton({
  icon: Icon,
  label,
  onClick,
  disabled,
  danger,
}: {
  icon: LucideIcon;
  label: string;
  onClick: () => void;
  disabled?: boolean;
  danger?: boolean;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      disabled={disabled}
      aria-label={label}
      title={label}
      className={cn(
        "flex size-8 items-center justify-center rounded-md text-fg-quaternary hover:bg-primary_hover disabled:pointer-events-none disabled:opacity-30",
        danger ? "hover:text-error-primary" : "hover:text-fg-secondary",
      )}
    >
      <Icon aria-hidden className="size-4" />
    </button>
  );
}

const move = <T,>(list: T[], from: number, to: number) => {
  const next = [...list];
  const [item] = next.splice(from, 1);
  next.splice(to, 0, item);
  return next;
};

function ListFooter({
  count,
  limits: [min, max],
  addLabel,
  onAdd,
}: {
  count: number;
  limits: readonly [number, number];
  addLabel: string;
  onAdd: () => void;
}) {
  return (
    <div className="flex flex-wrap items-center justify-between gap-3">
      <Button variant="secondary" size="sm" onClick={onAdd} disabled={count >= max}>
        <Plus aria-hidden />
        {addLabel}
      </Button>
      <span className="text-sm text-tertiary">{`${count} de ${max} (mínimo ${min})`}</span>
    </div>
  );
}

function PairList({
  items,
  onChange,
  limits,
  noun,
  addLabel,
  withIcon,
}: {
  items: Pair[];
  onChange: (v: Pair[]) => void;
  limits: readonly [number, number];
  noun: string;
  addLabel: string;
  withIcon?: boolean;
}) {
  const [min, max] = limits;
  const [picking, setPicking] = useState<number | null>(null);
  const update = (i: number, patch: Partial<Pair>) =>
    onChange(items.map((p, j) => (j === i ? { ...p, ...patch } : p)));
  const unused = REASON_ICON_KEYS.find((k) => !items.some((p) => p.icon === k)) ?? "star";
  return (
    <div className="flex flex-col gap-3">
      <ol className="flex flex-col gap-3">
        {items.map((p, i) => {
          const icon = withIcon ? REASON_ICONS[reasonIconKey(p.icon, i)] : null;
          return (
            <li
              key={i}
              className="rounded-lg bg-secondary p-3 ring-1 ring-secondary ring-inset md:p-4"
            >
              <div className="flex items-center gap-3">
                {icon ? (
                  <button
                    type="button"
                    onClick={() => setPicking(picking === i ? null : i)}
                    aria-expanded={picking === i}
                    aria-label={`Cambiar icono (${icon.label})`}
                    title="Cambiar icono"
                    className="flex size-10 shrink-0 items-center justify-center rounded-lg bg-brand-solid text-white shadow-xs hover:opacity-90"
                  >
                    <icon.Icon aria-hidden className="size-5" />
                  </button>
                ) : (
                  <span className="flex size-8 shrink-0 items-center justify-center rounded-full bg-brand-solid text-sm font-semibold text-white">
                    {i + 1}
                  </span>
                )}
                <p className="flex-1 text-sm font-semibold text-secondary">{`${noun} ${i + 1}`}</p>
                <div className="flex items-center">
                  <IconButton
                    icon={ArrowUp}
                    label="Subir"
                    disabled={i === 0}
                    onClick={() => onChange(move(items, i, i - 1))}
                  />
                  <IconButton
                    icon={ArrowDown}
                    label="Bajar"
                    disabled={i === items.length - 1}
                    onClick={() => onChange(move(items, i, i + 1))}
                  />
                  <IconButton
                    icon={Trash2}
                    label="Quitar"
                    danger
                    disabled={items.length <= min}
                    onClick={() => onChange(items.filter((_, j) => j !== i))}
                  />
                </div>
              </div>
              {withIcon && picking === i && (
                <IconPicker
                  value={reasonIconKey(p.icon, i)}
                  onPick={(k) => {
                    update(i, { icon: k });
                    setPicking(null);
                  }}
                />
              )}
              <div className="mt-3 flex flex-col gap-3">
                <TextField
                  label="Título"
                  value={p.title}
                  max={80}
                  placeholder="Ej.: Guía local"
                  onChange={(v) => update(i, { title: v })}
                />
                <TextField
                  label="Texto"
                  value={p.body}
                  max={240}
                  rows={2}
                  onChange={(v) => update(i, { body: v })}
                />
              </div>
            </li>
          );
        })}
      </ol>
      <ListFooter
        count={items.length}
        limits={limits}
        addLabel={addLabel}
        onAdd={() =>
          items.length < max &&
          onChange([
            ...items,
            withIcon ? { title: "", body: "", icon: unused } : { title: "", body: "" },
          ])
        }
      />
    </div>
  );
}

function IconPicker({
  value,
  onPick,
}: {
  value: ReasonIconKey;
  onPick: (k: ReasonIconKey) => void;
}) {
  return (
    <div
      role="radiogroup"
      aria-label="Icono"
      className="mt-3 flex flex-wrap gap-1.5 rounded-lg bg-primary p-2 ring-1 ring-secondary ring-inset"
    >
      {REASON_ICON_KEYS.map((k) => {
        const { Icon, label } = REASON_ICONS[k];
        const on = k === value;
        return (
          <button
            key={k}
            type="button"
            role="radio"
            aria-checked={on}
            aria-label={label}
            title={label}
            onClick={() => onPick(k)}
            className={cn(
              "flex size-10 items-center justify-center rounded-md",
              on
                ? "bg-brand-solid text-white"
                : "text-fg-tertiary hover:bg-primary_hover hover:text-fg-secondary",
            )}
          >
            <Icon aria-hidden className="size-5" />
          </button>
        );
      })}
    </div>
  );
}

function PointList({ items, onChange }: { items: string[]; onChange: (v: string[]) => void }) {
  const [min, max] = HOME_LIMITS.groupPoints;
  return (
    <div className="flex flex-col gap-3">
      <p className="text-sm font-medium text-secondary">Puntos de la lista</p>
      <ol className="flex flex-col gap-2">
        {items.map((p, i) => (
          <li key={i} className="flex items-center gap-2">
            <div className="min-w-0 flex-1">
              <TextField
                label={`Punto ${i + 1}`}
                hideLabel
                value={p}
                max={160}
                onChange={(v) => onChange(items.map((x, j) => (j === i ? v : x)))}
              />
            </div>
            <div className="flex shrink-0 items-center">
              <IconButton
                icon={ArrowUp}
                label="Subir"
                disabled={i === 0}
                onClick={() => onChange(move(items, i, i - 1))}
              />
              <IconButton
                icon={ArrowDown}
                label="Bajar"
                disabled={i === items.length - 1}
                onClick={() => onChange(move(items, i, i + 1))}
              />
              <IconButton
                icon={Trash2}
                label="Quitar"
                danger
                disabled={items.length <= min}
                onClick={() => onChange(items.filter((_, j) => j !== i))}
              />
            </div>
          </li>
        ))}
      </ol>
      <ListFooter
        count={items.length}
        limits={HOME_LIMITS.groupPoints}
        addLabel="Añadir punto"
        onAdd={() => items.length < max && onChange([...items, ""])}
      />
    </div>
  );
}

function GooglePreview({ title, description }: { title: string; description: string }) {
  const cut = (s: string, n: number) => (s.length > n ? `${s.slice(0, n - 1).trimEnd()}…` : s);
  return (
    <div>
      <p className="mb-1.5 text-sm font-medium text-secondary">Vista previa en Google</p>
      <div
        data-no-translate
        className="rounded-lg bg-white p-4 font-[arial,sans-serif] ring-1 ring-secondary ring-inset"
      >
        <div className="flex items-center gap-3">
          <span className="flex size-7 items-center justify-center rounded-full bg-[#f1f3f4]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src="/icon.png" alt="" className="size-[18px] rounded-full" />
          </span>
          <div className="leading-tight">
            <p className="text-sm text-[#202124]">Tripcelona</p>
            <p className="text-xs text-[#4d5156]">{SITE_URL}</p>
          </div>
        </div>
        <p className="mt-2 text-xl leading-snug text-[#1a0dab]">{cut(title, 60) || "…"}</p>
        <p className="mt-1 text-sm leading-relaxed text-[#4d5156]">
          {cut(description, 160) || "…"}
        </p>
      </div>
    </div>
  );
}

function SaveBar({ dirty, onDiscard }: { dirty: boolean; onDiscard: () => void }) {
  const { pending } = useFormStatus();
  return (
    <div className="fixed inset-x-0 bottom-0 z-20 border-t border-secondary bg-primary/95 px-4 py-3 backdrop-blur lg:left-(--sidebar-offset)">
      <div className="mx-auto flex max-w-[1180px] items-center md:px-4 justify-between gap-3">
        <p className="flex items-center gap-2 text-sm whitespace-nowrap text-tertiary">
          <span
            aria-hidden
            className={cn("size-2 rounded-full", dirty ? "bg-warning-solid" : "bg-success-solid")}
          />
          {dirty ? "Cambios sin guardar" : "Todo guardado"}
        </p>
        <div className="flex items-center gap-2">
          <Button variant="secondary" onClick={onDiscard} disabled={!dirty || pending}>
            Descartar
          </Button>
          <Button type="submit" disabled={!dirty || pending}>
            {pending ? "Guardando…" : "Guardar cambios"}
          </Button>
        </div>
      </div>
    </div>
  );
}
