import { describe, expect, it } from "vitest";
import type { AnnouncementRecord } from "@/lib/types";
import { buildRegionCounts, buildSummaryCards, filterByRegions, filterByTitle } from "./dashboardModel";

describe("dashboard model", () => {
  it("counts weekly new announcements by application start date", () => {
    const items = [
      announcement({ id: "1", application_start_date: "2026-07-06" }),
      announcement({ id: "2", application_start_date: "2026-07-12" }),
      announcement({ id: "3", application_start_date: "2026-07-13" }),
      announcement({ id: "4", application_start_date: null })
    ];

    const cards = buildSummaryCards(null, items, new Date("2026-07-07T12:00:00"));

    expect(cards.find((card) => card.label === "이번주 신규 공고")?.value).toBe("2");
  });

  it("returns the current summary cards", () => {
    const cards = buildSummaryCards(null, [announcement({ id: "1" })]);

    expect(cards.map((card) => card.label)).toEqual([
      "접수중 과제",
      "접수예정 과제",
      "마감임박 과제",
      "이번주 신규 공고",
      "전체 공고"
    ]);
  });

  it("returns fixed region rows including zero counts", () => {
    const items = [
      announcement({ id: "1", title: "(서울) 스마트공장 지원" }),
      announcement({ id: "2", title: "(경기) 제조DX 지원" }),
      announcement({ id: "3", title: "(서울) 마감 사업", normalized_status: "CLOSED", raw_status: "마감" })
    ];

    expect(buildRegionCounts(items)).toEqual([
      { region: "전국", count: 0 },
      { region: "서울", count: 1 },
      { region: "부산", count: 0 },
      { region: "대구", count: 0 },
      { region: "인천", count: 0 },
      { region: "광주", count: 0 },
      { region: "대전", count: 0 },
      { region: "울산", count: 0 },
      { region: "경기", count: 1 },
      { region: "강원", count: 0 },
      { region: "충북", count: 0 },
      { region: "충남", count: 0 },
      { region: "전북", count: 0 },
      { region: "전남", count: 0 },
      { region: "경북", count: 0 },
      { region: "경남", count: 0 },
      { region: "제주", count: 0 }
    ]);
  });

  it("filters announcements by selected regions", () => {
    const seoul = announcement({ id: "1", title: "(서울) 스마트공장 지원" });
    const jeju = announcement({ id: "2", title: "(제주) 제조DX 지원" });
    const busan = announcement({ id: "3", title: "(부산) 로봇 지원" });
    const items = [seoul, jeju, busan];

    expect(filterByRegions(items, [])).toBe(items);
    expect(filterByRegions(items, ["제주", "부산"])).toEqual([jeju, busan]);
  });

  it("filters announcements by title search", () => {
    const smartFactory = announcement({ id: "1", title: "스마트공장 구축 지원" });
    const robot = announcement({ id: "2", title: "로봇 자동화 지원" });
    const items = [smartFactory, robot];

    expect(filterByTitle(items, "")).toBe(items);
    expect(filterByTitle(items, " 스마트공장 ")).toEqual([smartFactory]);
  });
});

function announcement(overrides: Partial<AnnouncementRecord>): AnnouncementRecord {
  return {
    id: "id",
    source: "SMART_FACTORY",
    title: "전국 스마트공장 지원",
    organization: null,
    raw_status: "접수중",
    normalized_status: "OPEN",
    application_start_date: "2026-07-01",
    application_end_date: "2026-07-31",
    detail_url: "https://example.com",
    first_seen_at: "2026-07-01T00:00:00.000Z",
    last_seen_at: "2026-07-01T00:00:00.000Z",
    status_changed_at: null,
    created_at: "2026-07-01T00:00:00.000Z",
    updated_at: "2026-07-01T00:00:00.000Z",
    ...overrides
  };
}
