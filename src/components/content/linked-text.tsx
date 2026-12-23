/*
 * FAQ answers are plain text from the admin. A link can be written as
 * [text](https://…) (owner, 2026-12-23: "Google Maps" linking to the meeting
 * pin); everything else stays plain text.
 */
import { Fragment } from "react";
import { LINK_RE } from "@/lib/content/linked-text";

export function LinkedText({ text }: { text: string }) {
  const parts: React.ReactNode[] = [];
  let last = 0;
  for (const m of text.matchAll(LINK_RE)) {
    const i = m.index ?? 0;
    if (i > last) parts.push(text.slice(last, i));
    parts.push(
      <a
        key={i}
        href={m[2]}
        target="_blank"
        rel="noopener noreferrer"
        className="font-semibold text-brand-secondary underline underline-offset-4 hover:no-underline"
      >
        {m[1]}
      </a>,
    );
    last = i + m[0].length;
  }
  if (last < text.length) parts.push(text.slice(last));
  return <Fragment>{parts}</Fragment>;
}
