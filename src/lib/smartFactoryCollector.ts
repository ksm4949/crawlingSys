import { closeExpiredAnnouncements, mergeAnnouncements } from "./collector";
import { toErrorMessage } from "./errorMessage";
import {
  parseSmartFactoryAnnouncements,
  parseSmartFactoryListResponse,
  parseSmartFactoryListResponses,
  parseSmartFactoryNewsResponse,
  parseSmartFactoryRenderedAnnouncements,
  type SmartFactoryListResponse
} from "./smartFactoryParser";
import { getCollectionTarget, getCollectionTargetByName } from "./repository";
import { getSupabaseAdmin } from "./supabase";
import { collectSmartFactoryListApi, isSmartFactoryCollectionUrl } from "./smartFactoryApiCollector";
import { collectNipaAnnouncements, isNipaCollectionUrl } from "./nipaCollector";
import { DEFAULT_SOURCE, type AnnouncementRecord, type CollectionRun, type CollectionTarget, type ParsedAnnouncement } from "./types";

export const DEFAULT_SMART_FACTORY_URL = "https://www.smart-factory.kr/";

type ListApiResponse = SmartFactoryListResponse & {
  paginationInfo?: {
    totalPageCount?: string;
  };
};

async function collectWithPlaywright(listUrl: string, maxPages: number) {
  const { chromium } = await import("playwright");
  const browser = await chromium.launch({ headless: true });
  try {
    const page = await browser.newPage();
    await page.goto(listUrl, { waitUntil: "networkidle", timeout: 45000 });
    const fetchListPage = (currentPage: number) =>
      page.evaluate(async (pageNumber) => {
      const response = await fetch("/usr/bg/ba/ma/bsnsPbanc/selectBsnsPbancPage.do", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          reactdivision: "ReactDivision"
        },
        body: JSON.stringify({
          key: "list",
          bizYr: "",
          bizClsfYrNm: "",
          dtlPbancNm: "",
          rcptStts: "ING",
          ordrSe: "REG",
          blockPage: "10",
          pageBasic: "1",
          startNumber: "0",
          showPage: "10",
          currentPage: pageNumber
        })
      });

      return response.json();
    }, currentPage);

    const firstListResponse = (await fetchListPage(1)) as ListApiResponse;
    const totalPageCount = Number(firstListResponse.paginationInfo?.totalPageCount ?? 1);
    const pageCount = Math.max(1, Math.min(totalPageCount || 1, maxPages));
    const listResponses = [firstListResponse];
    for (let pageNumber = 2; pageNumber <= pageCount; pageNumber += 1) {
      listResponses.push((await fetchListPage(pageNumber)) as ListApiResponse);
    }

    const listItems =
      listResponses.length === 1
        ? parseSmartFactoryListResponse(firstListResponse)
        : parseSmartFactoryListResponses(listResponses);
    if (listItems.length > 0) {
      return listItems;
    }

    const newsResponse = await page.evaluate(async () => {
      const response = await fetch("/usr/ma/ma/ma/selectPbancNews.do", {
        method: "POST",
        headers: {
          "content-type": "application/json",
          reactdivision: "ReactDivision"
        },
        body: JSON.stringify({ key: "keyWorld" })
      });

      return response.json();
    });
    const apiItems = parseSmartFactoryNewsResponse(newsResponse);
    if (apiItems.length > 0) {
      return apiItems;
    }

    await page.getByText("공고소식").first().waitFor({ timeout: 15000 });
    const html = await page.content();
    return parseSmartFactoryRenderedAnnouncements(html, listUrl);
  } finally {
    await browser.close();
  }
}

async function updateRun(id: string, values: Partial<CollectionRun>): Promise<CollectionRun> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase.from("collection_runs").update(values).eq("id", id).select("*").single();
  if (error) {
    throw error;
  }
  return data as CollectionRun;
}

export async function runSmartFactoryCollection(source = DEFAULT_SOURCE): Promise<CollectionRun> {
  const target = (await getCollectionTarget(source)) ?? (await getCollectionTargetByName(source));
  if (!target) {
    throw new Error(`Collection target not found: ${source}`);
  }

  return runCollectionTarget(target);
}

export async function runCollectionTarget(target: CollectionTarget): Promise<CollectionRun> {
  const supabase = getSupabaseAdmin();
  const startedAt = new Date().toISOString();
  const storageSource = target.name;

  const { data: run, error: runError } = await supabase
    .from("collection_runs")
    .insert({
      source: storageSource,
      started_at: startedAt,
      status: "SUCCESS",
      found_count: 0,
      new_count: 0,
      status_changed_count: 0
    })
    .select("*")
    .single();

  if (runError) {
    throw runError;
  }

  try {
    if (isNipaCollectionUrl(target.list_url)) {
      const parsed = (await collectNipaAnnouncements(target.list_url, target.max_pages)).map((item) => ({
        ...item,
        source: storageSource
      }));
      return persistCollectionResult(run as CollectionRun, storageSource, parsed);
    }

    const response = await fetch(target.list_url, {
      headers: {
        "user-agent": "Mozilla/5.0 crawling-sys/0.1"
      }
    });

    if (!response.ok) {
      if (isSmartFactoryCollectionUrl(target.list_url)) {
        const parsed = (await collectSmartFactoryListApi(target.list_url, target.max_pages)).map((item) => ({
          ...item,
          source: storageSource
        }));
        if (parsed.length > 0) {
          return persistCollectionResult(run as CollectionRun, storageSource, parsed);
        }
      }

      throw new Error(`Smart Factory request failed: ${response.status}`);
    }

    const html = await response.text();
    let parsed = parseSmartFactoryAnnouncements(html, target.list_url);
    if (parsed.length === 0) {
      parsed = await collectWithPlaywright(target.list_url, target.max_pages);
    }
    if (parsed.length === 0) {
      throw new Error("No announcements parsed from Smart Factory page");
    }
    parsed = parsed.map((item) => ({ ...item, source: storageSource }));
    return persistCollectionResult(run as CollectionRun, storageSource, parsed);
  } catch (error) {
    const finishedAt = new Date().toISOString();
    await updateRun((run as CollectionRun).id, {
      finished_at: finishedAt,
      status: "FAILED",
      error_message: toErrorMessage(error)
    });
    throw error;
  }
}

async function persistCollectionResult(
  run: CollectionRun,
  storageSource: string,
  parsed: ParsedAnnouncement[]
): Promise<CollectionRun> {
  const supabase = getSupabaseAdmin();
  const detailUrls = parsed.map((item) => item.detail_url);
  const { data: existingData, error: existingError } = await supabase
    .from("announcements")
    .select("*")
    .eq("source", storageSource)
    .in("detail_url", detailUrls);

  if (existingError) {
    throw existingError;
  }

  const now = new Date().toISOString();
  const merged = mergeAnnouncements((existingData ?? []) as AnnouncementRecord[], parsed, now);
  const today = now.slice(0, 10);

  if (merged.newRecords.length > 0) {
    const { error } = await supabase.from("announcements").insert(merged.newRecords);
    if (error) {
      throw error;
    }
  }

  for (const record of merged.updatedRecords) {
    const { error } = await supabase
      .from("announcements")
      .update({
        title: record.title,
        organization: record.organization,
        raw_status: record.raw_status,
        normalized_status: record.normalized_status,
        application_start_date: record.application_start_date,
        application_end_date: record.application_end_date,
        last_seen_at: record.last_seen_at,
        status_changed_at: record.status_changed_at,
        updated_at: record.updated_at
      })
      .eq("id", record.id);

    if (error) {
      throw error;
    }
  }

  const { data: expiredData, error: expiredError } = await supabase
    .from("announcements")
    .select("*")
    .eq("source", storageSource)
    .eq("normalized_status", "OPEN")
    .lt("application_end_date", today);

  if (expiredError) {
    throw expiredError;
  }

  const expired = closeExpiredAnnouncements((expiredData ?? []) as AnnouncementRecord[], today, now);
  for (const record of expired.closedRecords) {
    const { error } = await supabase
      .from("announcements")
      .update({
        raw_status: record.raw_status,
        normalized_status: record.normalized_status,
        status_changed_at: record.status_changed_at,
        updated_at: record.updated_at
      })
      .eq("id", record.id);

    if (error) {
      throw error;
    }
  }

  return updateRun(run.id, {
    finished_at: now,
    status: "SUCCESS",
    found_count: parsed.length,
    new_count: merged.newCount,
    status_changed_count: merged.statusChangedCount + expired.statusChangedCount,
    error_message: null
  });
}
