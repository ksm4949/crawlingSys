import { parseNipaAnnouncements } from "./nipaParser";
import type { ParsedAnnouncement } from "./types";

export function isNipaCollectionUrl(listUrl: string): boolean {
  return URL.canParse(listUrl) && new URL(listUrl).hostname.endsWith("nipa.kr");
}

function pageUrl(listUrl: string, pageNumber: number): string {
  const url = new URL(listUrl);
  if (pageNumber > 1) {
    url.searchParams.set("curPage", String(pageNumber));
  }
  return url.toString();
}

export async function collectNipaAnnouncements(listUrl: string, maxPages: number): Promise<ParsedAnnouncement[]> {
  const items: ParsedAnnouncement[] = [];
  const seen = new Set<string>();
  const pageCount = Math.max(1, maxPages);

  for (let pageNumber = 1; pageNumber <= pageCount; pageNumber += 1) {
    const url = pageUrl(listUrl, pageNumber);
    const response = await fetch(url, {
      headers: {
        "user-agent": "Mozilla/5.0 crawling-sys/0.1"
      }
    });
    if (!response.ok) {
      throw new Error(`NIPA request failed: ${response.status}`);
    }

    const parsed = parseNipaAnnouncements(await response.text(), url);
    for (const item of parsed) {
      if (seen.has(item.detail_url)) {
        continue;
      }
      seen.add(item.detail_url);
      items.push(item);
    }
  }

  return items;
}
