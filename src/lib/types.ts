export const DEFAULT_SOURCE = "SMART_FACTORY";

export type NormalizedStatus = "OPEN" | "UPCOMING" | "CLOSED";
export type CollectionRunStatus = "SUCCESS" | "FAILED";

export type AnnouncementRecord = {
  id: string;
  source: string;
  title: string;
  organization: string | null;
  raw_status: string;
  normalized_status: NormalizedStatus;
  application_start_date: string | null;
  application_end_date: string | null;
  detail_url: string;
  support_amount_text: string | null;
  first_seen_at: string;
  last_seen_at: string;
  status_changed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewAnnouncementRecord = Omit<AnnouncementRecord, "id" | "created_at" | "updated_at">;

export type ParsedAnnouncement = {
  source: string;
  title: string;
  organization: string | null;
  raw_status: string;
  normalized_status: NormalizedStatus;
  application_start_date: string | null;
  application_end_date: string | null;
  detail_url: string;
  support_amount_text?: string | null;
};

export type CollectionRun = {
  id: string;
  source: string;
  started_at: string;
  finished_at: string | null;
  status: CollectionRunStatus;
  found_count: number;
  new_count: number;
  status_changed_count: number;
  error_message: string | null;
};

export type AnnouncementQuery = {
  keyword: string;
  status: NormalizedStatus | null;
  source: string;
};
