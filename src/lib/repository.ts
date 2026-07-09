import { DEFAULT_SOURCE, type AnnouncementQuery, type AnnouncementRecord, type CollectionRun, type CollectionTarget, type NewCollectionTarget } from "./types";
import { getSupabaseAdmin } from "./supabase";

export const RECENT_COLLECTION_RUN_LIMIT = 10;

export async function listAnnouncements(query: AnnouncementQuery): Promise<AnnouncementRecord[]> {
  const supabase = getSupabaseAdmin();
  let request = supabase
    .from("announcements")
    .select("*")
    .order("last_seen_at", { ascending: false });

  if (query.source) {
    request = request.eq("source", query.source);
  }

  if (query.status) {
    request = request.eq("normalized_status", query.status);
  }

  if (query.keyword) {
    request = request.or(`title.ilike.%${query.keyword}%,organization.ilike.%${query.keyword}%`);
  }

  const { data, error } = await request;
  if (error) {
    throw error;
  }

  return sortAnnouncementsByDeadline((data ?? []) as AnnouncementRecord[]);
}

export function sortAnnouncementsByDeadline(records: readonly AnnouncementRecord[], today = new Date().toISOString().slice(0, 10)) {
  return [...records].sort((left, right) => compareAnnouncementDeadline(left, right, today));
}

function compareAnnouncementDeadline(left: AnnouncementRecord, right: AnnouncementRecord, today: string) {
  const leftGroup = deadlineGroup(left.application_end_date, today);
  const rightGroup = deadlineGroup(right.application_end_date, today);
  if (leftGroup !== rightGroup) {
    return leftGroup - rightGroup;
  }

  if (!left.application_end_date || !right.application_end_date) {
    return right.last_seen_at.localeCompare(left.last_seen_at);
  }

  return leftGroup === 1
    ? right.application_end_date.localeCompare(left.application_end_date)
    : left.application_end_date.localeCompare(right.application_end_date);
}

function deadlineGroup(applicationEndDate: string | null, today: string) {
  if (!applicationEndDate) {
    return 2;
  }

  return applicationEndDate < today ? 1 : 0;
}

export async function getDashboardSummary(source: string | null = null) {
  const supabase = getSupabaseAdmin();
  const today = new Date().toISOString().slice(0, 10);

  let announcementsRequest = supabase.from("announcements").select("*");
  let latestRunRequest = supabase.from("collection_runs").select("*").order("started_at", { ascending: false }).limit(1);
  let closingSoonRequest = supabase
    .from("announcements")
    .select("id,title,normalized_status,application_end_date,detail_url")
    .eq("normalized_status", "OPEN")
    .gte("application_end_date", today)
    .order("application_end_date", { ascending: true })
    .limit(5);

  if (source) {
    announcementsRequest = announcementsRequest.eq("source", source);
    latestRunRequest = latestRunRequest.eq("source", source);
    closingSoonRequest = closingSoonRequest.eq("source", source);
  }

  const [announcementsResult, latestRunResult, closingSoonResult] = await Promise.all([
    announcementsRequest,
    latestRunRequest,
    closingSoonRequest
  ]);

  if (announcementsResult.error) {
    throw announcementsResult.error;
  }
  if (latestRunResult.error) {
    throw latestRunResult.error;
  }
  if (closingSoonResult.error) {
    throw closingSoonResult.error;
  }

  const announcements = (announcementsResult.data ?? []) as AnnouncementRecord[];
  const latestRun = ((latestRunResult.data ?? [])[0] ?? null) as CollectionRun | null;

  return {
    status_summary: {
      open_count: announcements.filter((item) => item.normalized_status === "OPEN").length,
      upcoming_count: announcements.filter((item) => item.normalized_status === "UPCOMING").length,
      closed_count: announcements.filter((item) => item.normalized_status === "CLOSED").length,
      new_count: latestRun?.new_count ?? 0,
      status_changed_count: latestRun?.status_changed_count ?? 0
    },
    latest_collection_run: latestRun,
    closing_soon: closingSoonResult.data ?? []
  };
}

export async function listCollectionRuns(source = DEFAULT_SOURCE, limit = RECENT_COLLECTION_RUN_LIMIT): Promise<CollectionRun[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("collection_runs")
    .select("*")
    .eq("source", source)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data ?? []) as CollectionRun[];
}

export async function listCollectionTargets(): Promise<CollectionTarget[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from("collection_targets").select("*").order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as CollectionTarget[];
}

export async function listEnabledCollectionTargets(): Promise<CollectionTarget[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("collection_targets")
    .select("source,name,list_url,max_pages,enabled,memo")
    .eq("enabled", true)
    .order("created_at", { ascending: true });

  if (error) {
    throw error;
  }

  return (data ?? []) as CollectionTarget[];
}

export async function getCollectionTarget(source: string): Promise<CollectionTarget | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("collection_targets")
    .select("source,name,list_url,max_pages,enabled,memo")
    .eq("source", source)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data ?? null) as CollectionTarget | null;
}

export async function getCollectionTargetByName(name: string): Promise<CollectionTarget | null> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("collection_targets")
    .select("source,name,list_url,max_pages,enabled,memo")
    .eq("name", name)
    .maybeSingle();

  if (error) {
    throw error;
  }

  return (data ?? null) as CollectionTarget | null;
}

export async function createCollectionTarget(target: NewCollectionTarget): Promise<CollectionTarget> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("collection_targets")
    .insert({
      source: target.name,
      name: target.name,
      list_url: target.list_url,
      max_pages: target.max_pages,
      enabled: target.enabled,
      memo: target.memo
    })
    .select("source,name,list_url,max_pages,enabled,memo")
    .single();

  if (error) {
    throw error;
  }

  return data as CollectionTarget;
}
