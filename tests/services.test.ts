import { describe, expect, it } from "vitest";

import {
  ADD_ONS,
  FREQUENCIES,
  SERVICES,
  getAddOn,
  getFrequency,
  getService,
} from "@/lib/services";

describe("catalog", () => {
  it("has unique ids", () => {
    const ids = [
      ...SERVICES.map((service) => service.id),
      ...FREQUENCIES.map((frequency) => frequency.id),
      ...ADD_ONS.map((addOn) => addOn.id),
    ];

    expect(new Set(ids).size).toBe(ids.length);
  });

  it("prices every service and add-on above zero", () => {
    expect(SERVICES.every((service) => service.baseCents > 0)).toBe(true);
    expect(SERVICES.every((service) => service.perSquareFootCents > 0)).toBe(true);
    expect(ADD_ONS.every((addOn) => addOn.priceCents > 0)).toBe(true);
  });

  it("keeps frequency discounts between 0 and 1 with a zero-discount one-time option", () => {
    expect(FREQUENCIES.every((f) => f.discount >= 0 && f.discount < 1)).toBe(true);
    expect(getFrequency("one_time")?.discount).toBe(0);
  });

  it("looks up by id and returns undefined for unknown ids", () => {
    expect(getService("commercial")?.name).toBe("Business & Office");
    expect(getAddOn("inside_fridge")?.priceCents).toBe(3500);
    expect(getService("nope")).toBeUndefined();
    expect(getFrequency("nope")).toBeUndefined();
    expect(getAddOn("nope")).toBeUndefined();
  });
});
