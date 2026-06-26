import { describe, expect, it } from "vitest";
import { authorizeCollectionRequest, parseAnnouncementQuery } from "./api";

describe("parseAnnouncementQuery", () => {
  it("rejects unsupported status filters", () => {
    const result = parseAnnouncementQuery(new URL("https://app.local/api/announcements?status=READY"));

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(400);
      expect(result.message).toBe("Invalid status");
    }
  });
});

describe("authorizeCollectionRequest", () => {
  it("rejects requests when the bearer token does not match the configured secret", () => {
    const result = authorizeCollectionRequest("Bearer wrong", "expected-secret");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(401);
      expect(result.message).toBe("Unauthorized");
    }
  });
});
