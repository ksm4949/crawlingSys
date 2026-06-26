import { DEFAULT_SOURCE, type AnnouncementQuery, type AnnouncementRecord, type CollectionRun } from "./types";
import { getSupabaseAdmin } from "./supabase";

export async function listAnnouncements(query: AnnouncementQuery): Promise<AnnouncementRecord[]> {
  const supabase = getSupabaseAdmin();
  let request = supabase
    .from("announcements")
    .select("*")
    .eq("source", query.source)
    .order("application_end_date", { ascending: true, nullsFirst: false })
    .order("last_seen_at", { ascending: false });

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

  return (data ?? []) as AnnouncementRecord[];
}

export async function getDashboardSummary(source = DEFAULT_SOURCE) {
  const supabase = getSupabaseAdmin();
  const today = new Date().toISOString().slice(0, 10);

  const [announcementsResult, latestRunResult, closingSoonResult] = await Promise.all([
    supabase.from("announcements").select("*").eq("source", source),
    supabase.from("collection_runs").select("*").eq("source", source).order("started_at", { ascending: false }).limit(1),
    supabase
      .from("announcements")
      .select("id,title,normalized_status,application_end_date,detail_url")
      .eq("source", source)
      .eq("normalized_status", "OPEN")
      .gte("application_end_date", today)
      .order("application_end_date", { ascending: true })
      .limit(5)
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
