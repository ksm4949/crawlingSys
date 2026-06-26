import { describe, expect, it } from "vitest";
import { paginateItems } from "./pagination";

describe("paginateItems", () => {
  it("returns the items for the requested page and page size", () => {
    expect(paginateItems([1, 2, 3, 4, 5], 1, 2)).toEqual([3, 4]);
  });

  it("falls back to the first page when the page is out of range", () => {
    expect(paginateItems([1, 2, 3], 3, 2)).toEqual([1, 2]);
  });
});
