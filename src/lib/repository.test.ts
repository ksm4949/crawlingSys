import { describe, expect, it } from "vitest";
import { RECENT_COLLECTION_RUN_LIMIT, sortAnnouncementsByDeadline } from "./repository";
import type { AnnouncementRecord } from "./types";

describe("RECENT_COLLECTION_RUN_LIMIT", () => {
  it("keeps the admin collection log list to the latest 10 runs", () => {
    expect(RECENT_COLLECTION_RUN_LIMIT).toBe(10);
  });
});

describe("sortAnnouncementsByDeadline", () => {
  it("orders active deadlines closest to today before expired deadlines", () => {
    const records = [
      announcement("expired-old", "2026-07-01"),
      announcement("d-day-5", "2026-07-12"),
      announcement("no-deadline", null),
      announcement("d-day-1", "2026-07-08"),
      announcement("expired-new", "2026-07-06"),
      announcement("d-day-0", "2026-07-07")
    ];

    const sorted = sortAnnouncementsByDeadline(records, "2026-07-07");

    expect(sorted.map((record) => record.id)).toEqual([
      "d-day-0",
      "d-day-1",
      "d-day-5",
      "expired-new",
      "expired-old",
      "no-deadline"
    ]);
  });
});

function announcement(id: string, applicationEndDate: string | null): AnnouncementRecord {
  return {
    id,
    source: "SMART_FACTORY",
    title: id,
    organization: null,
    raw_status: "접수중",
    normalized_status: applicationEndDate && applicationEndDate < "2026-07-07" ? "CLOSED" : "OPEN",
    application_start_date: null,
    application_end_date: applicationEndDate,
    detail_url: `https://example.com/${id}`,
    first_seen_at: "2026-07-01T00:00:00.000Z",
    last_seen_at: "2026-07-01T00:00:00.000Z",
    status_changed_at: null,
    created_at: "2026-07-01T00:00:00.000Z",
    updated_at: "2026-07-01T00:00:00.000Z"
  };
}
