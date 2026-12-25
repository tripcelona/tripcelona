import { describe, expect, it, vi } from "vitest";

vi.mock("server-only", () => ({}));
vi.mock("@/lib/push/send", () => ({ pushToStaff: vi.fn() }));
vi.mock("@/lib/supabase/admin", () => ({ createAdminClient: vi.fn() }));

const { bookingPushMessage } = await import("@/lib/push/booking-push");

describe("bookingPushMessage", () => {
  it("says who booked, how many seats and how many are left", () => {
    const m = bookingPushMessage(
      { id: "b1", customerName: "Ana María López García", travellers: 3 },
      { title: "Andorra", startsAt: "2027-01-03T07:00:00Z", capacity: 55, sold: 41, left: 14 },
    );
    expect(m.title).toBe("Tripcelona · Nueva reserva (3 plazas)");
    expect(m.body).toContain("Ana María ha reservado 3 plazas");
    expect(m.body).toContain("Andorra · dom, 3 ene");
    expect(m.body).toContain("Vendidas 41 de 55 · quedan 14");
    expect(m.url).toBe("/admin/reservas/b1");
  });

  it("uses the singular for one seat", () => {
    const m = bookingPushMessage(
      { id: "b2", customerName: "Leo", travellers: 1 },
      { title: "Núria", startsAt: "2027-01-10T07:00:00Z", capacity: 55, sold: 1, left: 54 },
    );
    expect(m.title).toContain("(1 plaza)");
    expect(m.body).toContain("Leo ha reservado 1 plaza\n");
  });
});
