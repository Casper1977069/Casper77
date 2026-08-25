import { describe, expect, it } from "vitest";

import { starString, summarizeReviews } from "@/lib/reviews";

describe("summarizeReviews", () => {
  it("returns zeros with no reviews", () => {
    const summary = summarizeReviews([]);

    expect(summary).toEqual({
      count: 0,
      average: 0,
      distribution: { 1: 0, 2: 0, 3: 0, 4: 0, 5: 0 },
    });
  });

  it("averages to one decimal place", () => {
    const summary = summarizeReviews([{ rating: 5 }, { rating: 4 }, { rating: 4 }]);

    expect(summary.count).toBe(3);
    expect(summary.average).toBe(4.3);
  });

  it("counts each rating bucket", () => {
    const summary = summarizeReviews([
      { rating: 5 },
      { rating: 5 },
      { rating: 3 },
      { rating: 1 },
    ]);

    expect(summary.distribution).toEqual({ 1: 1, 2: 0, 3: 1, 4: 0, 5: 2 });
  });

  it("clamps out-of-range ratings into the 1-5 buckets", () => {
    const summary = summarizeReviews([{ rating: 0 }, { rating: 9 }, { rating: 4.6 }]);

    expect(summary.distribution[1]).toBe(1);
    expect(summary.distribution[5]).toBe(2);
    expect(summary.average).toBe(3.7);
  });
});

describe("starString", () => {
  it("renders filled and empty stars", () => {
    expect(starString(0)).toBe("☆☆☆☆☆");
    expect(starString(4.3)).toBe("★★★★☆");
    expect(starString(5)).toBe("★★★★★");
    expect(starString(12)).toBe("★★★★★");
    expect(starString(-3)).toBe("☆☆☆☆☆");
  });
});
