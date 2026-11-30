import { describe, expect, it } from "vitest";
import { summarizeRatings } from "@/lib/review-stats";

describe("summarizeRatings", () => {
  it("counts, averages and gives the share at 4 or 5 stars", () => {
    const summary = summarizeRatings([5, 5, 4, 5, 3, 2]);
    expect(summary.count).toBe(6);
    expect(summary.average).toBeCloseTo(4);
    expect(summary.satisfiedShare).toBeCloseTo(4 / 6);
  });

  it("has no average without reviews", () => {
    expect(summarizeRatings([])).toEqual({ count: 0, average: null, satisfiedShare: 0 });
  });
});
