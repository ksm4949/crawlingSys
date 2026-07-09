import { describe, expect, it } from "vitest";
import { authorizeCollectionRequest, parseAnnouncementQuery, parseCollectionTargetInput, parseFavoriteInput, parseSourceQuery } from "./api";

describe("parseAnnouncementQuery", () => {
  it("uses all sources when source is not provided", () => {
    const result = parseAnnouncementQuery(new URL("https://app.local/api/announcements"));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.source).toBeNull();
    }
  });

  it("trims the provided announcement source value", () => {
    const result = parseAnnouncementQuery(new URL("https://app.local/api/announcements?source=%20NIPA%20"));

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.source).toBe("NIPA");
    }
  });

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
  it("allows local development requests without exposing the collection secret", () => {
    const result = authorizeCollectionRequest(null, "expected-secret", {
      allowLocalDevelopment: true,
      requestHost: "localhost:3000"
    });

    expect(result.ok).toBe(true);
  });

  it("rejects requests when the bearer token does not match the configured secret", () => {
    const result = authorizeCollectionRequest("Bearer wrong", "expected-secret");

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.status).toBe(401);
      expect(result.message).toBe("Unauthorized");
    }
  });
});

describe("parseSourceQuery", () => {
  it("uses 스마트공장 when source is not provided", () => {
    const result = parseSourceQuery(new URL("https://app.local/api/collections/runs"));

    expect(result).toBe("스마트공장");
  });

  it("trims the provided source value", () => {
    const result = parseSourceQuery(new URL("https://app.local/api/collections/runs?source=%20NIPA%20"));

    expect(result).toBe("NIPA");
  });
});

describe("parseCollectionTargetInput", () => {
  it("parses a valid collection target", () => {
    const result = parseCollectionTargetInput({
      name: "NIPA 공고",
      list_url: "https://example.com/list",
      max_pages: 3,
      enabled: true,
      memo: "테스트 대상"
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.name).toBe("NIPA 공고");
      expect(result.value.list_url).toBe("https://example.com/list");
    }
  });

  it("rejects a target without a valid URL", () => {
    const result = parseCollectionTargetInput({
      name: "NIPA 공고",
      list_url: "not-a-url",
      max_pages: 3,
      enabled: true,
      memo: ""
    });

    expect(result.ok).toBe(false);
  });
});

describe("parseFavoriteInput", () => {
  it("parses a favorite memo without trimming memo text", () => {
    const result = parseFavoriteInput({
      announcement_id: " announcement-id ",
      memo: "  확인 후 담당자에게 문의\n"
    });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value).toEqual({
        announcement_id: "announcement-id",
        memo: "  확인 후 담당자에게 문의\n"
      });
    }
  });

  it("uses an empty memo when only the favorite id is provided", () => {
    const result = parseFavoriteInput({ announcement_id: "announcement-id" });

    expect(result.ok).toBe(true);
    if (result.ok) {
      expect(result.value.memo).toBe("");
    }
  });

  it("rejects a non-string favorite memo", () => {
    const result = parseFavoriteInput({ announcement_id: "announcement-id", memo: 1 });

    expect(result.ok).toBe(false);
    if (!result.ok) {
      expect(result.message).toBe("Invalid memo");
    }
  });
});
