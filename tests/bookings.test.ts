import { describe, expect, it } from "vitest";

import {
  formatServiceAddress,
  parseAddOns,
  serializeAddOns,
  toBookingRecord,
} from "@/lib/bookings";
import { calculateQuote } from "@/lib/pricing";
import { bookingRequestSchema } from "@/lib/validation";

const request = bookingRequestSchema.parse({
  serviceType: "move",
  frequency: "one_time",
  squareFeet: 1800,
  bedrooms: 3,
  bathrooms: 2,
  addOns: ["interior_windows", "garage"],
  scheduledFor: "2026-09-12",
  customerName: "Dana Reyes",
  customerEmail: "Dana@Example.com",
  customerPhone: "512-555-0134",
  addressLine1: "1200 Cedar Ln",
  addressLine2: "Apt 4",
  city: "Austin",
  state: "tx",
  postalCode: "78701",
  notes: "Gate code 1234",
});

describe("toBookingRecord", () => {
  it("normalizes the customer email and state", () => {
    const record = toBookingRecord(request);

    expect(record.customerEmail).toBe("dana@example.com");
    expect(record.state).toBe("TX");
  });

  it("stores the quoted total from the pricing rules", () => {
    const record = toBookingRecord(request);

    expect(record.quotedCents).toBe(calculateQuote(request).totalCents);
  });

  it("serializes add-ons and parses the date", () => {
    const record = toBookingRecord(request);

    expect(record.addOns).toBe("interior_windows,garage");
    expect(record.scheduledFor.toISOString()).toBe("2026-09-12T00:00:00.000Z");
  });

  it("turns blank optional fields into null", () => {
    const record = toBookingRecord({ ...request, addressLine2: "", notes: "" });

    expect(record.addressLine2).toBeNull();
    expect(record.notes).toBeNull();
  });
});

describe("add-on serialization", () => {
  it("round trips", () => {
    expect(parseAddOns(serializeAddOns(["laundry", "garage"]))).toEqual([
      "laundry",
      "garage",
    ]);
  });

  it("handles empty and messy values", () => {
    expect(serializeAddOns([])).toBe("");
    expect(parseAddOns("")).toEqual([]);
    expect(parseAddOns(null)).toEqual([]);
    expect(parseAddOns(undefined)).toEqual([]);
    expect(parseAddOns(" laundry , ,garage ")).toEqual(["laundry", "garage"]);
  });
});

describe("formatServiceAddress", () => {
  it("includes the second line when present", () => {
    expect(
      formatServiceAddress({
        addressLine1: "1200 Cedar Ln",
        addressLine2: "Apt 4",
        city: "Austin",
        state: "TX",
        postalCode: "78701",
      }),
    ).toBe("1200 Cedar Ln, Apt 4, Austin, TX 78701");
  });

  it("omits a missing second line", () => {
    expect(
      formatServiceAddress({
        addressLine1: "1200 Cedar Ln",
        addressLine2: null,
        city: "Austin",
        state: "TX",
        postalCode: "78701",
      }),
    ).toBe("1200 Cedar Ln, Austin, TX 78701");
  });
});
