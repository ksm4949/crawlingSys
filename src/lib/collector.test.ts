import { describe, expect, it } from "vitest";
import { closeExpiredAnnouncements, mergeAnnouncements } from "./collector";
import type { AnnouncementRecord, ParsedAnnouncement } from "./types";

const now = "2026-06-26T09:00:00.000Z";

function existing(overrides: Partial<AnnouncementRecord> = {}): AnnouncementRecord {
  return {
    id: "existing-id",
    source: "SMART_FACTORY",
    title: "기존 공고",
    organization: "스마트공장사업관리시스템",
    raw_status: "접수중",
    normalized_status: "OPEN",
    application_start_date: "2026-06-01",
    application_end_date: "2026-06-30",
    detail_url: "https://example.com/notice/1",
    first_seen_at: "2026-06-25T09:00:00.000Z",
    last_seen_at: "2026-06-25T09:00:00.000Z",
    status_changed_at: null,
    created_at: "2026-06-25T09:00:00.000Z",
    updated_at: "2026-06-25T09:00:00.000Z",
    ...overrides
  };
}

function parsed(overrides: Partial<ParsedAnnouncement> = {}): ParsedAnnouncement {
  return {
    source: "SMART_FACTORY",
    title: "새 공고",
    organization: "스마트공장사업관리시스템",
    raw_status: "접수중",
    normalized_status: "OPEN",
    application_start_date: "2026-06-01",
    application_end_date: "2026-06-30",
    detail_url: "https://example.com/notice/2",
    ...overrides
  };
}

describe("mergeAnnouncements", () => {
  it("creates a new announcement when detail_url is not stored", () => {
    const result = mergeAnnouncements([], [parsed()], now);

    expect(result.newRecords).toHaveLength(1);
    expect(result.updatedRecords).toHaveLength(0);
    expect(result.newCount).toBe(1);
    expect(result.statusChangedCount).toBe(0);
    expect(result.newRecords[0]).toMatchObject({
      detail_url: "https://example.com/notice/2",
      first_seen_at: now,
      last_seen_at: now,
      status_changed_at: null
    });
  });

  it("updates last_seen_at when detail_url is already stored", () => {
    const result = mergeAnnouncements([existing()], [parsed({ detail_url: "https://example.com/notice/1" })], now);

    expect(result.newCount).toBe(0);
    expect(result.statusChangedCount).toBe(0);
    expect(result.updatedRecords).toHaveLength(1);
    expect(result.updatedRecords[0]).toMatchObject({
      id: "existing-id",
      last_seen_at: now,
      normalized_status: "OPEN",
      status_changed_at: null
    });
  });

  it("updates status and status_changed_at when normalized status changes", () => {
    const result = mergeAnnouncements(
      [existing()],
      [parsed({ detail_url: "https://example.com/notice/1", raw_status: "마감", normalized_status: "CLOSED" })],
      now
    );

    expect(result.newCount).toBe(0);
    expect(result.statusChangedCount).toBe(1);
    expect(result.updatedRecords[0]).toMatchObject({
      normalized_status: "CLOSED",
      raw_status: "마감",
      status_changed_at: now
    });
  });

  it("closes open announcements whose application end date has passed", () => {
    const result = closeExpiredAnnouncements(
      [
        existing({ id: "expired-id", application_end_date: "2026-06-30" }),
        existing({ id: "today-id", application_end_date: "2026-07-01" }),
        existing({ id: "closed-id", normalized_status: "CLOSED", application_end_date: "2026-06-30" })
      ],
      "2026-07-01",
      now
    );

    expect(result.closedRecords).toHaveLength(1);
    expect(result.closedRecords[0]).toMatchObject({
      id: "expired-id",
      raw_status: "접수마감",
      normalized_status: "CLOSED",
      status_changed_at: now,
      updated_at: now
    });
    expect(result.statusChangedCount).toBe(1);
  });
});
