import {
  parseSmartFactoryListResponse,
  parseSmartFactoryListResponses,
  type SmartFactoryListResponse
} from "./smartFactoryParser";
import type { ParsedAnnouncement } from "./types";

const SMART_FACTORY_LIST_API_PATH = "/usr/bg/ba/ma/bsnsPbanc/selectBsnsPbancPage.do";

type ListApiResponse = SmartFactoryListResponse & {
  readonly paginationInfo?: {
    readonly totalPageCount?: string;
  };
};

export function isSmartFactoryCollectionUrl(listUrl: string): boolean {
  return URL.canParse(listUrl) && new URL(listUrl).hostname.endsWith("smart-factory.kr");
}

async function fetchSmartFactoryListPage(listUrl: string, currentPage: number): Promise<ListApiResponse> {
  const url = new URL(SMART_FACTORY_LIST_API_PATH, listUrl);
  const response = await fetch(url, {
    method: "POST",
    headers: {
      "content-type": "application/json",
      reactdivision: "ReactDivision",
      "user-agent": "Mozilla/5.0 crawling-sys/0.1"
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
      currentPage
    })
  });

  if (!response.ok) {
    throw new Error(`Smart Factory list API request failed: ${response.status}`);
  }

  return (await response.json()) as ListApiResponse;
}

export async function collectSmartFactoryListApi(listUrl: string, maxPages: number): Promise<ParsedAnnouncement[]> {
  const firstListResponse = await fetchSmartFactoryListPage(listUrl, 1);
  const totalPageCount = Number(firstListResponse.paginationInfo?.totalPageCount ?? 1);
  const pageCount = Math.max(1, Math.min(totalPageCount || 1, maxPages));
  const listResponses = [firstListResponse];

  for (let pageNumber = 2; pageNumber <= pageCount; pageNumber += 1) {
    listResponses.push(await fetchSmartFactoryListPage(listUrl, pageNumber));
  }

  return listResponses.length === 1
    ? parseSmartFactoryListResponse(firstListResponse)
    : parseSmartFactoryListResponses(listResponses);
}
