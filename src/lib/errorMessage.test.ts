import { describe, expect, it } from "vitest";
import { toErrorMessage } from "./errorMessage";

describe("toErrorMessage", () => {
  it("uses message from plain error-like objects", () => {
    expect(toErrorMessage({ message: "insert violates row-level security policy" })).toBe(
      "insert violates row-level security policy"
    );
  });
});
