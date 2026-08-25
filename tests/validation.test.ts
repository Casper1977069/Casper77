import { describe, expect, it } from "vitest";

import {
  bookingRequestSchema,
  quoteRequestSchema,
  reviewRequestSchema,
  toFieldErrors,
} from "@/lib/validation";

const validBooking = {
  serviceType: "deep",
  frequency: "biweekly",
  squareFeet: "2200",
  bedrooms: "4",
  bathrooms: "3",
  addOns: ["inside_fridge"],
  scheduledFor: "2026-09-01",
  customerName: "  Dana Reyes ",
  customerEmail: " Dana@Example.com ",
  customerPhone: "(512) 555-0134",
  addressLine1: "1200 Cedar Ln",
  addressLine2: "",
  city: "Austin",
  state: "tx",
  postalCode: "78701",
  notes: "",
};

describe("quoteRequestSchema", () => {
  it("coerces numeric strings and defaults add-ons", () => {
    const parsed = quoteRequestSchema.parse({
      serviceType: "residential",
      frequency: "one_time",
      squareFeet: "1500",
      bedrooms: "3",
      bathrooms: "2",
    });

    expect(parsed.squareFeet).toBe(1500);
    expect(parsed.addOns).toEqual([]);
  });

  it("rejects unknown enum values and out-of-range sizes", () => {
    expect(
      quoteRequestSchema.safeParse({
        serviceType: "yardwork",
        frequency: "one_time",
        squareFeet: 1500,
        bedrooms: 1,
        bathrooms: 1,
      }).success,
    ).toBe(false);

    expect(
      quoteRequestSchema.safeParse({
        serviceType: "residential",
        frequency: "one_time",
        squareFeet: 10,
        bedrooms: 1,
        bathrooms: 1,
      }).success,
    ).toBe(false);
  });
});

describe("bookingRequestSchema", () => {
  it("accepts a complete booking and trims text", () => {
    const parsed = bookingRequestSchema.parse(validBooking);

    expect(parsed.customerName).toBe("Dana Reyes");
    expect(parsed.customerEmail).toBe("Dana@Example.com");
    expect(parsed.state).toBe("tx");
  });

  it.each([
    ["email", { customerEmail: "not-an-email" }],
    ["phone", { customerPhone: "call me" }],
    ["state", { state: "Texas" }],
    ["postal code", { postalCode: "7870" }],
    ["date", { scheduledFor: "not-a-date" }],
    ["name", { customerName: "D" }],
  ])("rejects an invalid %s", (_label, override) => {
    const result = bookingRequestSchema.safeParse({ ...validBooking, ...override });

    expect(result.success).toBe(false);
  });

  it("allows the optional apartment line and notes to be omitted", () => {
    const { addressLine2, notes, ...withoutOptional } = validBooking;
    void addressLine2;
    void notes;

    expect(bookingRequestSchema.safeParse(withoutOptional).success).toBe(true);
  });
});

describe("reviewRequestSchema", () => {
  it("accepts a review without a booking", () => {
    const parsed = reviewRequestSchema.parse({
      customerName: "Sam",
      rating: "5",
      comment: "They made the new build spotless.",
    });

    expect(parsed.rating).toBe(5);
    expect(parsed.bookingId).toBeUndefined();
  });

  it.each([
    ["rating above 5", { rating: 6 }],
    ["rating below 1", { rating: 0 }],
    ["fractional rating", { rating: 4.5 }],
    ["short comment", { comment: "good" }],
  ])("rejects a %s", (_label, override) => {
    const result = reviewRequestSchema.safeParse({
      customerName: "Sam",
      rating: 5,
      comment: "They made the new build spotless.",
      ...override,
    });

    expect(result.success).toBe(false);
  });
});

describe("toFieldErrors", () => {
  it("flattens issues into field/message pairs", () => {
    const result = reviewRequestSchema.safeParse({ customerName: "S", rating: 9, comment: "hi" });
    expect(result.success).toBe(false);

    const errors = toFieldErrors(result.error!);
    expect(errors.map((error) => error.field).sort()).toEqual([
      "comment",
      "customerName",
      "rating",
    ]);
    expect(errors.every((error) => error.message.length > 0)).toBe(true);
  });
});
