import type { AnnouncementRecord, NewAnnouncementRecord, ParsedAnnouncement } from "./types";

export type MergeResult = {
  newRecords: NewAnnouncementRecord[];
  updatedRecords: AnnouncementRecord[];
  newCount: number;
  statusChangedCount: number;
};

export type CloseExpiredResult = {
  closedRecords: AnnouncementRecord[];
  statusChangedCount: number;
};

export function mergeAnnouncements(
  existingRecords: AnnouncementRecord[],
  parsedAnnouncements: ParsedAnnouncement[],
  now: string
): MergeResult {
  const existingByUrl = new Map(existingRecords.map((record) => [record.detail_url, record]));
  const newRecords: NewAnnouncementRecord[] = [];
  const updatedRecords: AnnouncementRecord[] = [];
  let statusChangedCount = 0;

  for (const announcement of parsedAnnouncements) {
    const existing = existingByUrl.get(announcement.detail_url);
    if (!existing) {
      newRecords.push({
        ...announcement,
        first_seen_at: now,
        last_seen_at: now,
        status_changed_at: null
      });
      continue;
    }

    const statusChanged = existing.normalized_status !== announcement.normalized_status;
    if (statusChanged) {
      statusChangedCount += 1;
    }

    updatedRecords.push({
      ...existing,
      title: announcement.title,
      organization: announcement.organization,
      raw_status: announcement.raw_status,
      normalized_status: announcement.normalized_status,
      application_start_date: announcement.application_start_date,
      application_end_date: announcement.application_end_date,
      last_seen_at: now,
      status_changed_at: statusChanged ? now : existing.status_changed_at,
      updated_at: now
    });
  }

  return {
    newRecords,
    updatedRecords,
    newCount: newRecords.length,
    statusChangedCount
  };
}

export function closeExpiredAnnouncements(
  records: AnnouncementRecord[],
  today: string,
  now: string
): CloseExpiredResult {
  const closedRecords = records
    .filter(
      (record) =>
        record.normalized_status === "OPEN" &&
        record.application_end_date !== null &&
        record.application_end_date < today
    )
    .map((record) => ({
      ...record,
      raw_status: "접수마감",
      normalized_status: "CLOSED" as const,
      status_changed_at: now,
      updated_at: now
    }));

  return {
    closedRecords,
    statusChangedCount: closedRecords.length
  };
}
