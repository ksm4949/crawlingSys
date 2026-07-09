import { describe, expect, it } from "vitest";
import { isUserRole, parseBearerToken } from "./auth";

describe("parseBearerToken", () => {
  it("returns token when authorization header is a bearer token", () => {
    const result = parseBearerToken("Bearer access-token");

    expect(result).toEqual({ ok: true, value: "access-token" });
  });

  it("rejects missing bearer tokens", () => {
    const result = parseBearerToken(null);

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(401);
      expect(result.message).toBe("Unauthorized");
    }
  });
});

describe("isUserRole", () => {
  it("accepts only supported account roles", () => {
    expect(isUserRole("admin")).toBe(true);
    expect(isUserRole("user")).toBe(true);
    expect(isUserRole("owner")).toBe(false);
  });
});
