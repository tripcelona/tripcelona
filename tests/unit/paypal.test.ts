import { describe, expect, it } from "vitest";
import {
  approveUrl,
  buildOrderRequest,
  fromPaypalAmount,
  interpretOrder,
  orderIdFromEvent,
  toPaypalAmount,
} from "@/lib/payments/paypal";

describe("paypal amounts", () => {
  it("writes and reads euros", () => {
    expect(toPaypalAmount(3500)).toBe("35.00");
    expect(toPaypalAmount(7)).toBe("0.07");
    expect(fromPaypalAmount("35.00")).toBe(3500);
    expect(fromPaypalAmount("12.5")).toBe(1250);
    expect(fromPaypalAmount("abc")).toBeNull();
    expect(fromPaypalAmount(35)).toBeNull();
  });
});

describe("buildOrderRequest", () => {
  it("creates one EUR unit tagged with our order and PayPal's redirect settings", () => {
    const body = buildOrderRequest({
      order: "A1B2C3D4E5F6",
      amountCents: 7000,
      description: "TRP-1 · Andorra",
      locale: "fr",
      returnUrl: "https://www.tripcelona.com/api/pagos/paypal/retorno?id=x",
      cancelUrl: "https://www.tripcelona.com/es/reservar/pendiente?id=x&pago=error",
    });
    expect(body.intent).toBe("CAPTURE");
    expect(body.purchase_units[0]).toMatchObject({
      reference_id: "A1B2C3D4E5F6",
      custom_id: "A1B2C3D4E5F6",
      amount: { currency_code: "EUR", value: "70.00" },
    });
    expect(body.payment_source.paypal.experience_context).toMatchObject({
      locale: "fr-FR",
      shipping_preference: "NO_SHIPPING",
      user_action: "PAY_NOW",
    });
  });
});

describe("approveUrl", () => {
  it("prefers the payer-action link", () => {
    expect(
      approveUrl({
        links: [
          { rel: "self", href: "a" },
          { rel: "payer-action", href: "b" },
        ],
      }),
    ).toBe("b");
    expect(approveUrl({ links: [] })).toBeNull();
  });
});

const order = (status: string, value = "35.00") => ({
  id: "5O190127TN364715T",
  status: "COMPLETED",
  purchase_units: [
    {
      reference_id: "A1B2C3D4E5F6",
      custom_id: "A1B2C3D4E5F6",
      payments: {
        captures: [{ id: "3C679366HH908993F", status, amount: { currency_code: "EUR", value } }],
      },
    },
  ],
});

describe("interpretOrder", () => {
  it("confirms a completed capture with its amount", () => {
    expect(interpretOrder(order("COMPLETED"))).toMatchObject({
      order: "A1B2C3D4E5F6",
      eventKey: "3C679366HH908993F:COMPLETED",
      authorized: true,
      amountCents: 3500,
      payload: { capture_id: "3C679366HH908993F", amount: "35.00" },
    });
  });
  it("fails a declined capture", () => {
    expect(interpretOrder(order("DECLINED"))?.authorized).toBe(false);
  });
  it("waits on a pending capture and on orders without one", () => {
    expect(interpretOrder(order("PENDING"))).toBeNull();
    expect(interpretOrder({ id: "X", status: "APPROVED", purchase_units: [{}] })).toBeNull();
  });
});

describe("orderIdFromEvent", () => {
  it("finds the order on order and capture events", () => {
    expect(orderIdFromEvent({ resource_type: "checkout-order", resource: { id: "ORDER1" } })).toBe(
      "ORDER1",
    );
    expect(
      orderIdFromEvent({
        resource_type: "capture",
        resource: { id: "CAP", supplementary_data: { related_ids: { order_id: "ORDER2" } } },
      }),
    ).toBe("ORDER2");
    expect(orderIdFromEvent({ resource_type: "refund", resource: {} })).toBeNull();
  });
});
