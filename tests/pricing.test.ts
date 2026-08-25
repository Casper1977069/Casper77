import { describe, expect, it } from "vitest";

import {
  BATHROOM_CENTS,
  BEDROOM_CENTS,
  QuoteError,
  addOnLabels,
  calculateQuote,
  formatCents,
} from "@/lib/pricing";
import { getService } from "@/lib/services";

const base = {
  serviceType: "residential",
  frequency: "one_time",
  squareFeet: 1000,
  bedrooms: 0,
  bathrooms: 0,
  addOns: [] as string[],
};

describe("calculateQuote", () => {
  it("charges the base rate plus square footage", () => {
    const service = getService("residential")!;
    const quote = calculateQuote(base);

    expect(quote.totalCents).toBe(service.baseCents + 1000 * service.perSquareFootCents);
    expect(quote.discountCents).toBe(0);
    expect(quote.lineItems).toHaveLength(2);
  });

  it("adds room and add-on line items", () => {
    const quote = calculateQuote({
      ...base,
      bedrooms: 3,
      bathrooms: 2,
      addOns: ["inside_oven", "garage"],
    });

    expect(quote.lineItems.map((item) => item.amountCents)).toContain(3 * BEDROOM_CENTS);
    expect(quote.lineItems.map((item) => item.amountCents)).toContain(2 * BATHROOM_CENTS);
    expect(quote.lineItems.map((item) => item.label)).toEqual(
      expect.arrayContaining(["Inside the oven", "Garage sweep out"]),
    );
    expect(quote.subtotalCents).toBe(
      quote.lineItems.reduce((sum, item) => sum + item.amountCents, 0),
    );
  });

  it("ignores duplicate add-ons", () => {
    const once = calculateQuote({ ...base, addOns: ["laundry"] });
    const twice = calculateQuote({ ...base, addOns: ["laundry", "laundry"] });

    expect(twice.totalCents).toBe(once.totalCents);
  });

  it("applies the recurring discount", () => {
    const oneTime = calculateQuote(base);
    const weekly = calculateQuote({ ...base, frequency: "weekly" });

    expect(weekly.discountCents).toBe(Math.round(oneTime.subtotalCents * 0.15));
    expect(weekly.totalCents).toBe(oneTime.subtotalCents - weekly.discountCents);
  });

  it("prices post construction above residential for the same job", () => {
    const residential = calculateQuote(base);
    const postConstruction = calculateQuote({ ...base, serviceType: "post_construction" });

    expect(postConstruction.totalCents).toBeGreaterThan(residential.totalCents);
  });

  it("returns whole cents", () => {
    const quote = calculateQuote({ ...base, squareFeet: 1333, frequency: "monthly" });

    expect(Number.isInteger(quote.totalCents)).toBe(true);
    expect(Number.isInteger(quote.discountCents)).toBe(true);
  });

  it.each([
    ["unknown service", { ...base, serviceType: "helicopter" }],
    ["unknown frequency", { ...base, frequency: "hourly" }],
    ["unknown add-on", { ...base, addOns: ["window_tint"] }],
    ["fractional square feet", { ...base, squareFeet: 100.5 }],
    ["square feet below minimum", { ...base, squareFeet: 100 }],
    ["square feet above maximum", { ...base, squareFeet: 25000 }],
    ["negative bedrooms", { ...base, bedrooms: -1 }],
    ["negative bathrooms", { ...base, bathrooms: -2 }],
  ])("rejects %s", (_label, input) => {
    expect(() => calculateQuote(input)).toThrow(QuoteError);
  });
});

describe("formatCents", () => {
  it("formats whole and fractional dollars", () => {
    expect(formatCents(0)).toBe("$0.00");
    expect(formatCents(12000)).toBe("$120.00");
    expect(formatCents(12345)).toBe("$123.45");
  });
});

describe("addOnLabels", () => {
  it("maps ids to names and drops unknown ids", () => {
    expect(addOnLabels(["laundry", "nope", "garage"])).toEqual([
      "Laundry (wash, dry, fold)",
      "Garage sweep out",
    ]);
    expect(addOnLabels([])).toEqual([]);
  });
});
