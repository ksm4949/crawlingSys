import type { AnnouncementRecord, NewAnnouncementRecord, ParsedAnnouncement } from "./types";

export type MergeResult = {
  newRecords: NewAnnouncementRecord[];
  updatedRecords: AnnouncementRecord[];
  newCount: number;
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
        support_amount_text: announcement.support_amount_text ?? null,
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
      support_amount_text: announcement.support_amount_text ?? existing.support_amount_text,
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
