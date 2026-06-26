import { describe, expect, it } from "vitest";
import { dDayLabel, isClosingWithinDays } from "./dateDisplay";

describe("isClosingWithinDays", () => {
  it("returns true when the end date is within the configured number of days", () => {
    expect(isClosingWithinDays("2026-06-29", new Date("2026-06-26T00:00:00+09:00"), 3)).toBe(true);
  });

  it("returns false when the end date is farther away or already past", () => {
    expect(isClosingWithinDays("2026-06-30", new Date("2026-06-26T00:00:00+09:00"), 3)).toBe(false);
    expect(isClosingWithinDays("2026-06-25", new Date("2026-06-26T00:00:00+09:00"), 3)).toBe(false);
  });
});

describe("dDayLabel", () => {
  it("formats remaining days as D-Day labels", () => {
    expect(dDayLabel("2026-06-29", new Date("2026-06-26T00:00:00+09:00"))).toBe("D-3");
    expect(dDayLabel("2026-06-26", new Date("2026-06-26T00:00:00+09:00"))).toBe("D-0");
    expect(dDayLabel("2026-06-25", new Date("2026-06-26T00:00:00+09:00"))).toBe("마감");
    expect(dDayLabel(null, new Date("2026-06-26T00:00:00+09:00"))).toBe("-");
  });
});
