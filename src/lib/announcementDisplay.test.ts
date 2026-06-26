import { describe, expect, it } from "vitest";
import { extractKeywords, extractRegion } from "./announcementDisplay";

describe("extractRegion", () => {
  it("uses bracketed region labels from the title first", () => {
    expect(extractRegion("[대구] AI솔루션 실증 지원(단일 실증)", "지역특화 제조데이터 활성화")).toBe("대구");
    expect(extractRegion("(충북) 2026년 제조 AI 현장 적용 지원 사업", "지역특화 제조데이터 활성화")).toBe("충북");
  });

  it("falls back to known region names in title or category", () => {
    expect(extractRegion("2026년 경북 지역특화형 스마트공장 보급∙확산사업", "스마트공장 구축")).toBe("경북");
    expect(extractRegion("상생형 사업 공고", "(상생형AX) 현대자동차/기아")).toBe("전국");
  });
});

describe("extractKeywords", () => {
  it("extracts stable business keywords from title and category", () => {
    expect(extractKeywords("[대구] AI솔루션 실증 지원(단일 실증)", "지역특화 제조데이터 활성화")).toEqual([
      "AI",
      "솔루션",
      "실증",
      "지역특화",
      "제조데이터"
    ]);
  });
});
