import { describe, expect, it } from "vitest";
import { llmsTourLine } from "@/lib/seo/llms";
import type { TourSummary } from "@/lib/tours/types";

const tour = (departures: TourSummary["departures"]): TourSummary => ({
  slug: "andorra",
  title: "Andorra",
  area: "Andorra",
  areaSlug: null,
  difficulty: null,
  durationMinutes: 810,
  priceFromCents: 3600,
  summary: null,
  image: null,
  departures,
});

describe("llmsTourLine", () => {
  it("adds price, next open departure in Madrid time and duration", () => {
    const line = llmsTourLine(
      tour([
        {
          id: "a",
          startsAt: "2026-12-27T07:00:00Z",
          endsAt: "2026-12-27T20:30:00Z",
          seatsLeft: 0,
          priceCents: 3600,
          status: "sold_out",
        },
        {
          id: "b",
          startsAt: "2027-01-03T07:00:00Z",
          endsAt: "2027-01-03T20:30:00Z",
          seatsLeft: 25,
          priceCents: 3600,
          status: "open",
        },
      ]),
      "https://www.tripcelona.com",
    );
    expect(line).toContain("36 € / persona.");
    expect(line).toContain("3 de enero de 2027, 08:00–21:30 (25 plazas libres)");
    expect(line).toContain("Duración: 13 h 30 min.");
    expect(line).not.toContain("27 de diciembre");
  });

  it("says new dates soon when nothing is bookable", () => {
    expect(llmsTourLine(tour([]), "https://x")).toContain("Nuevas fechas próximamente.");
  });
});
