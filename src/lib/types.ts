export const DEFAULT_SOURCE = "스마트공장";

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
  first_seen_at: string;
  last_seen_at: string;
  status_changed_at: string | null;
  created_at: string;
  updated_at: string;
};

export type NewAnnouncementRecord = Omit<AnnouncementRecord, "id" | "created_at" | "updated_at">;

export type FavoriteAnnouncement = {
  readonly announcement_id: string;
  readonly memo: string;
};

export type ParsedAnnouncement = {
  source: string;
  title: string;
  organization: string | null;
  raw_status: string;
  normalized_status: NormalizedStatus;
  application_start_date: string | null;
  application_end_date: string | null;
  detail_url: string;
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

export type CollectionTarget = {
  readonly source: string;
  readonly name: string;
  readonly list_url: string;
  readonly max_pages: number;
  readonly enabled: boolean;
  readonly memo: string;
};

export type NewCollectionTarget = Omit<CollectionTarget, "source">;

export type AnnouncementQuery = {
  keyword: string;
  status: NormalizedStatus | null;
  source: string | null;
};
