import { describe, expect, it } from "vitest";
import { normalizeStatus } from "./status";

describe("normalizeStatus", () => {
  it("maps supported Korean source statuses to normalized statuses", () => {
    expect(normalizeStatus("접수중")).toBe("OPEN");
    expect(normalizeStatus("접수예정")).toBe("UPCOMING");
    expect(normalizeStatus("마감")).toBe("CLOSED");
  });

  it("returns null for unsupported statuses", () => {
    expect(normalizeStatus("검토중")).toBeNull();
  });
});
