/**
 * Form controls: React ports of shadcn-solid text-field (input/textarea/label),
 * select trigger, checkbox and switch (MIT, © hngngn,
 * https://github.com/hngngn/shadcn-solid). Same classes; native elements so
 * they post in server-action forms without client JS.
 */
import { ChevronDown } from "lucide-react";
import type { ComponentProps } from "react";
import { cn } from "@/lib/cn";

const control = [
  "placeholder:text-sc-muted-foreground selection:bg-sc-primary selection:text-sc-primary-foreground border-sc-input w-full min-w-0 rounded-md border bg-transparent px-3 py-1 text-base shadow-xs transition-[color,box-shadow] outline-none disabled:pointer-events-none disabled:cursor-not-allowed disabled:opacity-50 md:text-sm",
  "focus-visible:border-sc-ring focus-visible:ring-sc-ring/50 focus-visible:ring-[3px]",
  "aria-invalid:ring-sc-destructive/20 aria-invalid:border-sc-destructive",
];
export const inputClass = cn(
  control,
  "flex h-9 file:text-sc-foreground file:inline-flex file:h-7 file:border-0 file:bg-transparent file:text-sm file:font-medium",
);
export const textareaClass = cn(control, "flex min-h-16 py-2");
export const selectClass = cn(
  control,
  "flex h-9 cursor-pointer appearance-none items-center justify-between bg-sc-background pr-8 whitespace-nowrap",
);

export function Input({ className, ...props }: ComponentProps<"input">) {
  return <input data-slot="input" className={cn(inputClass, className)} {...props} />;
}

export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return <textarea data-slot="textarea" className={cn(textareaClass, className)} {...props} />;
}

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={cn(
        "flex items-center gap-2 text-sm leading-none font-medium select-none peer-disabled:cursor-not-allowed peer-disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

/** Select trigger look on a native <select> (keeps forms and phones simple). */
export function NativeSelect({ className, ...props }: ComponentProps<"select">) {
  return (
    <div className="relative w-full" data-slot="select-wrapper">
      <select data-slot="select" className={cn(selectClass, className)} {...props} />
      <ChevronDown
        aria-hidden
        className="pointer-events-none absolute top-1/2 right-3 size-4 -translate-y-1/2 opacity-50"
      />
    </div>
  );
}

export const checkboxClass =
  "peer relative size-4 shrink-0 cursor-pointer appearance-none rounded-[4px] border border-sc-input shadow-xs transition-shadow outline-none checked:border-sc-primary checked:bg-sc-primary focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 disabled:cursor-not-allowed disabled:opacity-50 checked:after:absolute checked:after:top-[1px] checked:after:left-[4px] checked:after:h-[8px] checked:after:w-[5px] checked:after:rotate-45 checked:after:border-r-2 checked:after:border-b-2 checked:after:border-sc-primary-foreground checked:after:content-['']";

export function Checkbox({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      data-slot="checkbox"
      className={cn(checkboxClass, className)}
      {...props}
    />
  );
}

export const switchClass =
  "peer relative inline-flex h-[1.15rem] w-8 shrink-0 cursor-pointer appearance-none items-center rounded-full border border-transparent bg-sc-input shadow-xs transition-all outline-none checked:bg-sc-primary focus-visible:border-sc-ring focus-visible:ring-[3px] focus-visible:ring-sc-ring/50 disabled:cursor-not-allowed disabled:opacity-50 before:pointer-events-none before:absolute before:left-px before:size-4 before:rounded-full before:bg-sc-background before:transition-transform before:content-[''] checked:before:translate-x-[calc(100%-2px)]";

export function Switch({ className, ...props }: Omit<ComponentProps<"input">, "type">) {
  return (
    <input
      type="checkbox"
      role="switch"
      data-slot="switch"
      className={cn(switchClass, className)}
      {...props}
    />
  );
}

export function FieldDescription({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-sc-muted-foreground", className)} {...props} />;
}

export function FieldError({ className, ...props }: ComponentProps<"p">) {
  return <p className={cn("text-sm text-sc-destructive", className)} {...props} />;
}
