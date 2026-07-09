import * as cheerio from "cheerio";
import type { NormalizedStatus, ParsedAnnouncement } from "./types";

const NIPA_SOURCE = "NIPA";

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

function parseDateRange(value: string): { readonly start: string | null; readonly end: string | null } {
  const matches = [...value.matchAll(/20\d{2}[.\-/년\s]*\d{1,2}[.\-/월\s]*\d{1,2}/g)].map((match) =>
    parseDate(match[0])
  );

  return {
    start: matches[0] ?? null,
    end: matches[1] ?? null
  };
}

function normalizeNipaStatus(rawStatus: string): NormalizedStatus | null {
  if (rawStatus.startsWith("D-") || rawStatus === "D-day") {
    return "OPEN";
  }
  if (rawStatus === "종료") {
    return "CLOSED";
  }
  if (rawStatus.includes("예정")) {
    return "UPCOMING";
  }

  return null;
}

function organizationFromBusinessCell(value: string, title: string): string | null {
  const withoutTitle = value.startsWith(title) ? value.slice(title.length) : value;
  const [organization] = withoutTitle.split(/신청기간|application period/i);
  return cleanText(organization ?? "") || null;
}

export function parseNipaAnnouncements(html: string, listUrl: string): ParsedAnnouncement[] {
  const $ = cheerio.load(html);
  const items: ParsedAnnouncement[] = [];
  const seen = new Set<string>();

  $("tr").each((_, row) => {
    const cells = $(row)
      .find("td")
      .map((__, cell) => cleanText($(cell).text()))
      .get();
    const link = $(row).find("a[href*='/home/2-2/']").first();
    const href = link.attr("href");
    const title = cleanText(link.text());
    const rawStatus = cells[1] ?? "";
    const normalizedStatus = normalizeNipaStatus(rawStatus);

    if (!href || !title || !normalizedStatus) {
      return;
    }

    const detailUrl = new URL(href, listUrl).toString();
    if (seen.has(detailUrl)) {
      return;
    }

    const businessText = cells.find((cell) => /신청기간|application period/i.test(cell)) ?? "";
    const { start, end } = parseDateRange(businessText);
    seen.add(detailUrl);
    items.push({
      source: NIPA_SOURCE,
      title,
      organization: organizationFromBusinessCell(businessText, title),
      raw_status: rawStatus,
      normalized_status: normalizedStatus,
      application_start_date: start,
      application_end_date: end,
      detail_url: detailUrl
    });
  });

  return items;
}
