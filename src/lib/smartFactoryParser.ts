import * as cheerio from "cheerio";
import { DEFAULT_SOURCE, type ParsedAnnouncement } from "./types";
import { normalizeStatus } from "./status";

function cleanText(value: string): string {
  return value.replace(/\s+/g, " ").trim();
}

function parseDate(value: string): string | null {
  const match = value.match(/(20\d{2})[.\-/년\s]*(\d{1,2})[.\-/월\s]*(\d{1,2})/);
  if (!match) {
    return null;
  }

  const [, year, month, day] = match;
  return `${year}-${month.padStart(2, "0")}-${day.padStart(2, "0")}`;
}

function parseDateRange(value: string): { start: string | null; end: string | null } {
  const matches = [...value.matchAll(/20\d{2}[.\-/년\s]*\d{1,2}[.\-/월\s]*\d{1,2}/g)].map((match) => parseDate(match[0]));
  return {
    start: matches[0] ?? null,
    end: matches[1] ?? null
  };
}

function categoryUrl(title: string): string {
  const url = new URL("/usr/bg/ba/ma/bsnsPbanc", "https://www.smart-factory.kr");
  url.hash = encodeURIComponent(title);
  return url.toString();
}

function statusFromCode(statusCode: unknown): string {
  if (String(statusCode) === "1") {
    return "접수중";
  }
  if (String(statusCode) === "2") {
    return "접수예정";
  }
  if (String(statusCode) === "3") {
    return "마감";
  }
  return String(statusCode ?? "");
}

type SmartFactoryNewsItem = {
  rownum?: number;
  rcptStts?: string;
  bizClsfYrNm?: string;
  dtlPbancNm?: string;
  rcptSort?: string;
};

type SmartFactoryListItem = SmartFactoryNewsItem & {
  pbancId?: string;
  pbancSn?: number;
  rcptYmdDa2001?: string | null;
  rcptYmdDa2002?: string | null;
};

type SmartFactoryNewsResponse = {
  pbancList?: SmartFactoryNewsItem[];
};

export type SmartFactoryListResponse = {
  modelAndView?: {
    model?: {
      pbancList?: SmartFactoryListItem[];
    };
  };
};

function detailUrl(pbancId: unknown, pbancSn: unknown): string | null {
  if (!pbancId || pbancSn === undefined || pbancSn === null) {
    return null;
  }

  const url = new URL("/usr/bg/ba/ma/bsnsPbancDtl", "https://www.smart-factory.kr");
  url.searchParams.set("pbancId", String(pbancId));
  url.searchParams.set("pbancSn", String(pbancSn));
  return url.toString();
}

export function parseSmartFactoryNewsResponse(response: SmartFactoryNewsResponse): ParsedAnnouncement[] {
  const items: ParsedAnnouncement[] = [];

  for (const item of response.pbancList ?? []) {
    const title = cleanText(item.dtlPbancNm ?? "");
    const rawStatus = statusFromCode(item.rcptStts);
    const normalizedStatus = normalizeStatus(rawStatus);
    const dateText = cleanText((item.rcptSort ?? "").split("||").pop() ?? "");
    const { start, end } = parseDateRange(dateText);

    if (!title || !normalizedStatus) {
      continue;
    }

    items.push({
      source: DEFAULT_SOURCE,
      title,
      organization: cleanText(item.bizClsfYrNm ?? "") || "스마트공장사업관리시스템",
      raw_status: rawStatus,
      normalized_status: normalizedStatus,
      application_start_date: start,
      application_end_date: end,
      detail_url: categoryUrl(title)
    });
  }

  return items;
}

export function parseSmartFactoryListResponse(response: SmartFactoryListResponse): ParsedAnnouncement[] {
  const items: ParsedAnnouncement[] = [];

  for (const item of response.modelAndView?.model?.pbancList ?? []) {
    const title = cleanText(item.dtlPbancNm ?? "");
    const rawStatus = statusFromCode(item.rcptStts);
    const normalizedStatus = normalizeStatus(rawStatus);
    const periodText = cleanText(item.rcptYmdDa2002 || item.rcptYmdDa2001 || "");
    const { start, end } = parseDateRange(periodText);
    const url = detailUrl(item.pbancId, item.pbancSn);

    if (!title || !normalizedStatus || !url) {
      continue;
    }

    items.push({
      source: DEFAULT_SOURCE,
      title,
      organization: cleanText(item.bizClsfYrNm ?? "") || "스마트공장사업관리시스템",
      raw_status: rawStatus,
      normalized_status: normalizedStatus,
      application_start_date: start,
      application_end_date: end,
      detail_url: url
    });
  }

  return items;
}

export function parseSmartFactoryListResponses(responses: SmartFactoryListResponse[]): ParsedAnnouncement[] {
  const items: ParsedAnnouncement[] = [];
  const seen = new Set<string>();

  for (const response of responses) {
    for (const item of parseSmartFactoryListResponse(response)) {
      if (seen.has(item.detail_url)) {
        continue;
      }

      seen.add(item.detail_url);
      items.push(item);
    }
  }

  return items;
}

export function parseSmartFactoryAnnouncements(html: string, listUrl: string): ParsedAnnouncement[] {
  const $ = cheerio.load(html);
  const items: ParsedAnnouncement[] = [];
  const seen = new Set<string>();

  $("tr").each((_, row) => {
    const cells = $(row)
      .find("td")
      .map((__, cell) => cleanText($(cell).text()))
      .get();
    const link = $(row).find("a[href]").first();
    const href = link.attr("href");
    const title = cleanText(link.text());

    if (!href || !title || cells.length === 0) {
      return;
    }

    const rawStatus = cells.find((cell) => normalizeStatus(cell)) ?? "";
    const normalizedStatus = normalizeStatus(rawStatus);
    if (!normalizedStatus) {
      return;
    }

    const detailUrl = new URL(href, listUrl).toString();
    if (seen.has(detailUrl)) {
      return;
    }

    const dateCell = cells.find((cell) => /20\d{2}/.test(cell)) ?? "";
    const { start, end } = parseDateRange(dateCell);
    const organization =
      cells.find((cell) => cell !== rawStatus && cell !== title && cell !== dateCell && !cell.includes(title)) ??
      "스마트공장사업관리시스템";

    seen.add(detailUrl);
    items.push({
      source: DEFAULT_SOURCE,
      title,
      organization,
      raw_status: rawStatus,
      normalized_status: normalizedStatus,
      application_start_date: start,
      application_end_date: end,
      detail_url: detailUrl
    });
  });

  return items;
}

function pickAnnouncementTitle(texts: string[]): { organization: string | null; title: string | null } {
  const candidates = texts.filter((text) => {
    if (!text || text === "접수기간" || text.startsWith("D-")) {
      return false;
    }
    if (normalizeStatus(text)) {
      return false;
    }
    if (/20\d{2}/.test(text)) {
      return false;
    }
    return true;
  });

  if (candidates.length === 0) {
    return { organization: null, title: null };
  }

  return {
    organization: candidates[0] ?? null,
    title: candidates[candidates.length - 1] ?? null
  };
}

export function parseSmartFactoryRenderedAnnouncements(html: string, listUrl: string): ParsedAnnouncement[] {
  const $ = cheerio.load(html);
  const items: ParsedAnnouncement[] = [];
  const seen = new Set<string>();

  $("a").each((_, anchor) => {
    const rawStatus = cleanText($(anchor).text());
    const normalizedStatus = normalizeStatus(rawStatus);
    const href = $(anchor).attr("href");

    if (!normalizedStatus || !href) {
      return;
    }

    const card = $(anchor).closest("section div, div").first();
    const texts = card
      .find("p, div")
      .map((__, element) => cleanText($(element).clone().children().remove().end().text()))
      .get()
      .filter(Boolean);
    const dateText = texts.find((text) => /20\d{2}.*~.*20\d{2}/.test(text)) ?? "";
    const { start, end } = parseDateRange(dateText);
    const { organization, title } = pickAnnouncementTitle(texts);

    if (!title) {
      return;
    }

    const detailUrl = categoryUrl(title);
    const key = `${title}|${detailUrl}`;
    if (seen.has(key)) {
      return;
    }

    seen.add(key);
    items.push({
      source: DEFAULT_SOURCE,
      title,
      organization: organization || "스마트공장사업관리시스템",
      raw_status: rawStatus,
      normalized_status: normalizedStatus,
      application_start_date: start,
      application_end_date: end,
      detail_url: detailUrl
    });
  });

  return items;
}
