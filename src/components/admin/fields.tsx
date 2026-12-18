/**
 * Admin form fields built on the shadcn-solid controls (React ports in
 * src/components/shadcn/form.tsx). Native controls, same API as
 * @/components/ui/field, so they work in server-action forms without JS.
 */
import { ChevronDown } from "lucide-react";
import { useId, type ComponentProps, type ReactNode } from "react";
import {
  checkboxClass,
  inputClass,
  selectClass,
  switchClass,
  textareaClass,
} from "@/components/shadcn/form";
import { cn } from "@/lib/cn";

export const adminControl = inputClass;

type FieldProps = { label: string; hint?: ReactNode; error?: string; hideLabel?: boolean };

function Required({ show }: { show?: boolean }) {
  return show ? (
    <span className="ml-0.5 text-sc-destructive" aria-hidden>
      *
    </span>
  ) : null;
}

function Message({ id, hint, error }: { id: string; hint?: ReactNode; error?: string }) {
  if (error)
    return (
      <p id={`${id}-error`} className="text-sm text-sc-destructive" role="alert">
        {error}
      </p>
    );
  if (hint)
    return (
      <p id={`${id}-hint`} className="text-sm text-sc-muted-foreground">
        {hint}
      </p>
    );
  return null;
}

function Shell({
  id,
  label,
  hint,
  error,
  hideLabel,
  required,
  className,
  children,
}: FieldProps & { id: string; required?: boolean; className?: string; children: ReactNode }) {
  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label
        htmlFor={id}
        className={cn(
          "text-sm leading-none font-medium text-sc-foreground",
          hideLabel && "sr-only",
        )}
      >
        {label}
        <Required show={required} />
      </label>
      {children}
      <Message id={id} hint={hint} error={error} />
    </div>
  );
}

const describedBy = (id: string, hint?: ReactNode, error?: string) =>
  error ? `${id}-error` : hint ? `${id}-hint` : undefined;

export function Input({
  label,
  hint,
  error,
  hideLabel,
  id,
  className,
  required,
  ...props
}: FieldProps & ComponentProps<"input">) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Shell {...{ id: fieldId, label, hint, error, hideLabel, required, className }}>
      <input
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={inputClass}
        {...props}
      />
    </Shell>
  );
}

export function Select({
  label,
  hint,
  error,
  hideLabel,
  id,
  className,
  required,
  children,
  ...props
}: FieldProps & ComponentProps<"select">) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Shell {...{ id: fieldId, label, hint, error, hideLabel, required, className }}>
      <div className="relative">
        <select
          id={fieldId}
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className={selectClass}
          {...props}
        >
          {children}
        </select>
        <ChevronDown
          aria-hidden
          className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-50"
        />
      </div>
    </Shell>
  );
}

export function Textarea({
  label,
  hint,
  error,
  hideLabel,
  id,
  className,
  required,
  ...props
}: FieldProps & ComponentProps<"textarea">) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <Shell {...{ id: fieldId, label, hint, error, hideLabel, required, className }}>
      <textarea
        id={fieldId}
        required={required}
        aria-invalid={error ? true : undefined}
        aria-describedby={describedBy(fieldId, hint, error)}
        className={cn(textareaClass, "min-h-24")}
        {...props}
      />
    </Shell>
  );
}

type ChoiceProps = Omit<ComponentProps<"input">, "type"> & {
  label: ReactNode;
  hint?: ReactNode;
  error?: string;
};

/** Untitled UI checkbox: 16px box, brand fill and a white tick when checked. */
export function Checkbox({ label, hint, error, id, className, required, ...props }: ChoiceProps) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <div className="flex flex-col gap-1">
      <label
        htmlFor={fieldId}
        className="flex cursor-pointer items-start gap-3 has-disabled:cursor-not-allowed has-disabled:opacity-60"
      >
        <input
          id={fieldId}
          type="checkbox"
          required={required}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy(fieldId, hint, error)}
          className={cn(checkboxClass, "mt-0.5", className)}
          {...props}
        />
        <span className="min-w-0 text-sm font-medium text-sc-foreground">
          {label}
          <Required show={required} />
        </span>
      </label>
      <Message id={fieldId} hint={hint} error={error} />
    </div>
  );
}

/** Untitled UI toggle (36×20, brand when on). A native checkbox with role="switch". */
export function Switch({ label, hint, id, className, ...props }: Omit<ChoiceProps, "error">) {
  const autoId = useId();
  const fieldId = id ?? autoId;
  return (
    <label
      htmlFor={fieldId}
      className="flex cursor-pointer items-start gap-3 has-disabled:cursor-not-allowed has-disabled:opacity-60"
    >
      <input
        id={fieldId}
        type="checkbox"
        role="switch"
        aria-describedby={hint ? `${fieldId}-hint` : undefined}
        className={cn(switchClass, "mt-0.5", className)}
        {...props}
      />
      <span className="min-w-0">
        <span className="block text-sm font-medium text-sc-foreground">{label}</span>
        {hint && (
          <span id={`${fieldId}-hint`} className="block text-sm text-sc-muted-foreground">
            {hint}
          </span>
        )}
      </span>
    </label>
  );
}
