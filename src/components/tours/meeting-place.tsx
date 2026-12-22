/*
 * "Barcelona al lado de Plaça de Catalunya" (translated): "Barcelona" plain,
 * the rest a link to the approved pin, dotted underline only under the
 * square's name. Takes `t` so it renders in server and client components.
 * Inside another link (a trip card) pass link={false}: plain text, no dots.
 */
import { MEETING_PIN_URL, SQUARE } from "@/lib/tours/meeting-place";

type T = (text: string, vars?: Record<string, string | number>) => string;

export function MeetingPlace({ t, link = true }: { t: T; link?: boolean }) {
  const phrase = t("al lado de Plaça de Catalunya");
  if (!link) return <>Barcelona {phrase}</>;
  return (
    <>
      Barcelona{" "}
      <a
        href={MEETING_PIN_URL}
        target="_blank"
        rel="noopener noreferrer"
        className="group/pin py-2"
      >
        {phrase.split(new RegExp(`(${SQUARE})`)).map((part, i) =>
          part === SQUARE ? (
            <span
              key={i}
              className="underline decoration-dotted underline-offset-4 group-hover/pin:decoration-solid"
            >
              {part}
            </span>
          ) : (
            part
          ),
        )}
      </a>
    </>
  );
}
