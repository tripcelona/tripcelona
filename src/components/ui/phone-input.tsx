"use client";

/*
 * Phone field with a country picker (flag + dial code) in front of the number.
 * Spain (+34) is selected by default. The list starts with Spain and the most
 * likely visitor countries, then every other country in alphabetical order.
 *
 * The visible input only holds the national number; a hidden input named
 * `name` carries the full international number (E.164, e.g. +34612345678),
 * so server actions keep receiving one `phone` value.
 */
import { Check, ChevronDown, Search } from "lucide-react";
import {
  AsYouType,
  getCountries,
  getCountryCallingCode,
  getExampleNumber,
  parsePhoneNumberFromString,
  validatePhoneNumberLength,
  type CountryCode,
} from "libphonenumber-js/min";
import mobileExamples from "libphonenumber-js/examples.mobile.json";
import { useEffect, useId, useMemo, useRef, useState, type ComponentProps } from "react";
import { cn } from "@/lib/cn";
import { useLocale, useT } from "@/components/i18n/provider";
import { controlClasses } from "./field";

/** Shown first, in this order (owner request): Spain, then the countries our
 * travellers most often come from. Every other country follows A-Z. */
const PRIORITY: CountryCode[] = [
  "ES",
  "FR",
  "GB",
  "IT",
  "DE",
  "PT",
  "NL",
  "BE",
  "IE",
  "CH",
  "US",
  "CN",
  "IN",
  "MA",
  "AD",
  "AR",
  "MX",
  "CO",
];

/**
 * Grey hint in the number box (owner request): the first digit of a mobile
 * number of the chosen country four times, then a star for each remaining
 * digit. Spain: "666 6** ***" (9 digits), so people see how many to type.
 */
function examplePlaceholder(country: CountryCode) {
  const digits = getExampleNumber(country, mobileExamples)?.nationalNumber ?? "";
  if (digits.length < 5) return "";
  const mask = digits[0].repeat(4) + "*".repeat(digits.length - 4);
  // Groups of 3 ("666 6** ***"); a last lone digit joins the group before it.
  const groups = mask.match(/.{1,3}/g) ?? [mask];
  if (groups.length > 1 && groups[groups.length - 1].length === 1) {
    groups[groups.length - 2] += groups.pop();
  }
  return groups.join(" ");
}

function flag(code: string) {
  return String.fromCodePoint(...[...code].map((c) => 0x1f1e6 + c.charCodeAt(0) - 65));
}

/** Split a stored value ("+212612345678", "612345678") into country + national digits. */
function splitValue(value: string | undefined, fallback: CountryCode) {
  const raw = (value ?? "").trim();
  if (!raw) return { country: fallback, national: "" };
  const intl = raw.startsWith("00") ? `+${raw.slice(2)}` : raw;
  if (intl.startsWith("+")) {
    const parsed = parsePhoneNumberFromString(intl);
    if (parsed) {
      return {
        country: (parsed.country ??
          countryForDial(parsed.countryCallingCode, fallback)) as CountryCode,
        national: parsed.nationalNumber,
      };
    }
  }
  return { country: fallback, national: raw.replace(/\D/g, "") };
}

function countryForDial(dial: string, fallback: CountryCode): CountryCode {
  if (getCountryCallingCode(fallback) === dial) return fallback;
  return getCountries().find((c) => getCountryCallingCode(c) === dial) ?? fallback;
}

export function PhoneInput({
  label,
  name,
  hint,
  error,
  required,
  defaultValue,
  autoComplete = "tel",
  defaultCountry = "ES",
  className,
}: {
  label: string;
  name: string;
  hint?: string;
  error?: string;
  required?: boolean;
  defaultValue?: string | null;
  autoComplete?: ComponentProps<"input">["autoComplete"];
  defaultCountry?: CountryCode;
  className?: string;
}) {
  const id = useId();
  const t = useT();
  const locale = useLocale();
  const initial = useMemo(
    () => splitValue(defaultValue ?? undefined, defaultCountry),
    // Only on first render: later the user owns the value.
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [],
  );
  const [country, setCountry] = useState<CountryCode>(initial.country);
  const [national, setNational] = useState(initial.national);
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const [touched, setTouched] = useState(false);
  const wrapRef = useRef<HTMLDivElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const numberRef = useRef<HTMLInputElement>(null);

  const names = useMemo(() => {
    try {
      return new Intl.DisplayNames([locale, "es"], { type: "region" });
    } catch {
      return null;
    }
  }, [locale]);
  const nameOf = (c: CountryCode) => names?.of(c) ?? c;

  const countries = useMemo(() => {
    const all = getCountries();
    const rest = all
      .filter((c) => !PRIORITY.includes(c))
      .sort((a, b) => nameOf(a).localeCompare(nameOf(b), locale));
    return { priority: PRIORITY.filter((c) => all.includes(c)), rest };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [names, locale]);

  const dial = getCountryCallingCode(country);
  // Drop a leading trunk 0 ("0612…" in Morocco/France) so the number is E.164.
  const digits = national.replace(/\D/g, "").replace(/^0+/, "");
  const full = digits ? `+${dial}${digits}` : "";
  const lengthIssue = digits ? validatePhoneNumberLength(digits, country) : undefined;
  const invalid = Boolean(digits) && lengthIssue !== undefined;
  const localError =
    touched && invalid ? t("Revisa el número: le faltan o le sobran cifras.") : undefined;
  const shownError = error ?? localError;

  // Block native submit while the number has the wrong length for its country.
  useEffect(() => {
    numberRef.current?.setCustomValidity(
      invalid ? t("Revisa el número: le faltan o le sobran cifras.") : "",
    );
  }, [invalid, t]);

  useEffect(() => {
    if (!open) return;
    searchRef.current?.focus();
    const onDown = (e: MouseEvent | TouchEvent) => {
      if (!wrapRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onDown);
    document.addEventListener("touchstart", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDown);
      document.removeEventListener("touchstart", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  const q = query.trim().toLowerCase().replace(/^\+/, "");
  const match = (c: CountryCode) =>
    !q ||
    nameOf(c).toLowerCase().includes(q) ||
    c.toLowerCase() === q ||
    getCountryCallingCode(c).startsWith(q);

  const pick = (c: CountryCode) => {
    setCountry(c);
    setOpen(false);
    setQuery("");
    numberRef.current?.focus();
  };

  const onNumberChange = (value: string) => {
    // Pasted/autofilled international number: switch the country to match.
    const v = value.trim();
    if (v.startsWith("+") || v.startsWith("00")) {
      const next = splitValue(v, country);
      setCountry(next.country);
      setNational(next.national);
      return;
    }
    setNational(value.replace(/[^\d\s().-]/g, ""));
  };

  const display = useMemo(() => {
    if (!national) return "";
    // Format as you type only when the user typed digits (keeps caret sane).
    return new AsYouType(country).input(national.replace(/[^\d]/g, ""));
  }, [national, country]);

  const describedBy = shownError ? `${id}-error` : hint ? `${id}-hint` : undefined;

  const option = (c: CountryCode) => (
    <li key={c}>
      <button
        type="button"
        role="option"
        aria-selected={c === country}
        onClick={() => pick(c)}
        className={cn(
          "flex w-full items-center gap-3 px-3 py-2.5 text-left text-md text-primary hover:bg-secondary",
          c === country && "bg-secondary font-medium",
        )}
      >
        <span className="text-xl leading-none" aria-hidden>
          {flag(c)}
        </span>
        <span className="min-w-0 flex-1 leading-snug">{nameOf(c)}</span>
        <span className="text-tertiary tabular-nums">+{getCountryCallingCode(c)}</span>
        {c === country && <Check className="size-4 text-brand-secondary" aria-hidden />}
      </button>
    </li>
  );

  const shownPriority = countries.priority.filter(match);
  const shownRest = countries.rest.filter(match);

  return (
    <div className={cn("flex flex-col gap-1.5", className)}>
      <label htmlFor={id} className="text-sm font-medium text-secondary">
        {label}
        {required && (
          <span className="ml-0.5 text-error-primary" aria-hidden>
            *
          </span>
        )}
      </label>
      <div ref={wrapRef} className="relative flex gap-2">
        <button
          type="button"
          aria-haspopup="listbox"
          aria-expanded={open}
          aria-label={`${t("País")}: ${nameOf(country)} +${dial}`}
          onClick={() => setOpen((o) => !o)}
          className={cn(
            controlClasses,
            "flex w-auto shrink-0 items-center gap-1.5 px-3",
            open && "ring-2 ring-brand",
          )}
        >
          <span className="text-xl leading-none" aria-hidden>
            {flag(country)}
          </span>
          <span className="tabular-nums">+{dial}</span>
          <ChevronDown className="size-4 text-quaternary" aria-hidden />
        </button>
        <input
          ref={numberRef}
          id={id}
          type="tel"
          inputMode="tel"
          autoComplete={autoComplete === "tel" ? "tel-national" : autoComplete}
          required={required}
          value={display}
          placeholder={examplePlaceholder(country)}
          onChange={(e) => onNumberChange(e.target.value)}
          onBlur={() => setTouched(true)}
          aria-invalid={shownError ? true : undefined}
          aria-describedby={describedBy}
          className={cn(controlClasses, "min-w-0 flex-1 tabular-nums")}
        />
        <input type="hidden" name={name} value={full} />

        {open && (
          <div className="absolute top-full left-0 z-50 mt-1.5 w-60 max-w-full overflow-hidden rounded-lg bg-primary shadow-lg ring-1 ring-secondary">
            <div className="flex items-center gap-2 border-b border-secondary px-3">
              <Search className="size-4 text-quaternary" aria-hidden />
              <input
                ref={searchRef}
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={t("Buscar país o prefijo")}
                aria-label={t("Buscar país o prefijo")}
                className="h-11 w-full bg-transparent text-md text-primary outline-none placeholder:text-placeholder"
              />
            </div>
            <ul role="listbox" aria-label={t("País")} className="max-h-72 overflow-y-auto py-1">
              {shownPriority.map(option)}
              {shownPriority.length > 0 && shownRest.length > 0 && (
                <li role="separator" className="my-1 border-t border-secondary" />
              )}
              {shownRest.map(option)}
              {shownPriority.length + shownRest.length === 0 && (
                <li className="px-3 py-3 text-sm text-tertiary">{t("No hay resultados.")}</li>
              )}
            </ul>
          </div>
        )}
      </div>
      {shownError ? (
        <p id={`${id}-error`} className="text-sm text-error-primary" role="alert">
          {shownError}
        </p>
      ) : hint ? (
        <p id={`${id}-hint`} className="text-sm text-tertiary">
          {hint}
        </p>
      ) : null}
    </div>
  );
}
