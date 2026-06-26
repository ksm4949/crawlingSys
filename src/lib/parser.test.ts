import { describe, expect, it } from "vitest";
import {
  parseSmartFactoryAnnouncements,
  parseSmartFactoryListResponse,
  parseSmartFactoryListResponses,
  parseSmartFactoryNewsResponse,
  parseSmartFactoryRenderedAnnouncements
} from "./smartFactoryParser";

describe("parseSmartFactoryAnnouncements", () => {
  it("extracts announcements from a table-like source page", () => {
    const html = `
      <table>
        <tbody>
          <tr>
            <td>접수중</td>
            <td><a href="/usr/bg/ba/ma/detail?id=1">스마트공장 보급확산 사업 참여기업 모집</a></td>
            <td>스마트공장사업관리</td>
            <td>2026-06-01 ~ 2026-06-30</td>
          </tr>
        </tbody>
      </table>
    `;

    const items = parseSmartFactoryAnnouncements(html, "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPblan");

    expect(items).toEqual([
      {
        source: "SMART_FACTORY",
        title: "스마트공장 보급확산 사업 참여기업 모집",
        organization: "스마트공장사업관리",
        raw_status: "접수중",
        normalized_status: "OPEN",
        application_start_date: "2026-06-01",
        application_end_date: "2026-06-30",
        detail_url: "https://www.smart-factory.kr/usr/bg/ba/ma/detail?id=1"
      }
    ]);
  });
});

describe("parseSmartFactoryNewsResponse", () => {
  it("uses dtlPbancNm as title and rcptSort as application period", () => {
    const items = parseSmartFactoryNewsResponse({
      pbancList: [
        {
          rownum: 2,
          rcptStts: "1",
          bizClsfYrNm: "충남형 스마트공장 구축 지원사업",
          dtlPbancNm: "[공고] 2026년 소기업형 스마트공장 구축 지원사업 공고_2차",
          rcptSort: "1||2026-05-15 00:00 ~ 2026-06-26 17:50"
        }
      ]
    });

    expect(items).toEqual([
      {
        source: "SMART_FACTORY",
        title: "[공고] 2026년 소기업형 스마트공장 구축 지원사업 공고_2차",
        organization: "충남형 스마트공장 구축 지원사업",
        raw_status: "접수중",
        normalized_status: "OPEN",
        application_start_date: "2026-05-15",
        application_end_date: "2026-06-26",
        detail_url:
          "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc#%5B%EA%B3%B5%EA%B3%A0%5D%202026%EB%85%84%20%EC%86%8C%EA%B8%B0%EC%97%85%ED%98%95%20%EC%8A%A4%EB%A7%88%ED%8A%B8%EA%B3%B5%EC%9E%A5%20%EA%B5%AC%EC%B6%95%20%EC%A7%80%EC%9B%90%EC%82%AC%EC%97%85%20%EA%B3%B5%EA%B3%A0_2%EC%B0%A8"
      }
    ]);
  });
});

describe("parseSmartFactoryListResponse", () => {
  it("uses list API fields for title, period, and detail URL", () => {
    const items = parseSmartFactoryListResponse({
      modelAndView: {
        model: {
          pbancList: [
            {
              pbancId: "2026-N-0077",
              pbancSn: 1,
              rcptStts: "1",
              rcptYmdDa2001: "2026-06-23 06:00 ~ 2026-07-08 18:00",
              dtlPbancNm: "[대구] AI솔루션 실증 지원(단일 실증)",
              bizClsfYrNm: "지역특화 제조데이터 활성화"
            }
          ]
        }
      }
    });

    expect(items).toEqual([
      {
        source: "SMART_FACTORY",
        title: "[대구] AI솔루션 실증 지원(단일 실증)",
        organization: "지역특화 제조데이터 활성화",
        raw_status: "접수중",
        normalized_status: "OPEN",
        application_start_date: "2026-06-23",
        application_end_date: "2026-07-08",
        detail_url: "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbancDtl?pbancId=2026-N-0077&pbancSn=1"
      }
    ]);
  });

  it("uses extended application period when rcptYmdDa2002 exists", () => {
    const items = parseSmartFactoryListResponse({
      modelAndView: {
        model: {
          pbancList: [
            {
              pbancId: "2026-N-0039",
              pbancSn: 1,
              rcptStts: "1",
              rcptYmdDa2001: "2026-02-23 17:00 ~ 2026-03-31 17:00",
              rcptYmdDa2002: "2026-02-23 17:00 ~ 2026-06-29 17:00",
              dtlPbancNm: "2025년 「푸드테크 스마트 제조 기반 구축」 사업 공고_기초 (상주시)",
              bizClsfYrNm: "2025년 경북형 스마트공장 구축 지원사업"
            }
          ]
        }
      }
    });

    expect(items[0]).toMatchObject({
      application_start_date: "2026-02-23",
      application_end_date: "2026-06-29"
    });
  });
});

describe("parseSmartFactoryListResponses", () => {
  it("combines multiple list pages without duplicating the same announcement", () => {
    const page = (pbancSn: number, title: string) => ({
      modelAndView: {
        model: {
          pbancList: [
            {
              pbancId: "2026-N-0077",
              pbancSn,
              rcptStts: "1",
              rcptYmdDa2001: "2026-06-23 06:00 ~ 2026-07-08 18:00",
              dtlPbancNm: title,
              bizClsfYrNm: "지역특화 제조데이터 활성화"
            }
          ]
        }
      }
    });

    const items = parseSmartFactoryListResponses([
      page(1, "[대구] AI솔루션 실증 지원(단일 실증)"),
      page(1, "[대구] AI솔루션 실증 지원(단일 실증)"),
      page(2, "[대구] AI솔루션 실증 지원(교차 실증)")
    ]);

    expect(items.map((item) => item.title)).toEqual([
      "[대구] AI솔루션 실증 지원(단일 실증)",
      "[대구] AI솔루션 실증 지원(교차 실증)"
    ]);
  });
});

describe("parseSmartFactoryRenderedAnnouncements", () => {
  it("extracts announcements from the rendered homepage card section", () => {
    const html = `
      <section>
        <div>
          <p>D-12</p>
          <div>
            <p>지역특화 제조데이터 활성화</p>
            <p>[대구] AI솔루션 실증 지원(단일 실증)</p>
            <div>
              <p>접수기간</p>
              <div>2026-06-23 06:00 ~ 2026-07-08 18:00</div>
            </div>
          </div>
          <button><a href="/usr/bg/ba/ma/bsnsPbanc">접수중</a></button>
        </div>
      </section>
    `;

    const items = parseSmartFactoryRenderedAnnouncements(html, "https://www.smart-factory.kr/");

    expect(items).toEqual([
      {
        source: "SMART_FACTORY",
        title: "[대구] AI솔루션 실증 지원(단일 실증)",
        organization: "지역특화 제조데이터 활성화",
        raw_status: "접수중",
        normalized_status: "OPEN",
        application_start_date: "2026-06-23",
        application_end_date: "2026-07-08",
        detail_url:
          "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc#%5B%EB%8C%80%EA%B5%AC%5D%20AI%EC%86%94%EB%A3%A8%EC%85%98%20%EC%8B%A4%EC%A6%9D%20%EC%A7%80%EC%9B%90(%EB%8B%A8%EC%9D%BC%20%EC%8B%A4%EC%A6%9D)"
      }
    ]);
  });

  it("keeps rendered cards unique when the source page reuses the same category link", () => {
    const html = `
      <section>
        <div>
          <p>D-12</p><p>분야 A</p><p>첫 번째 공고</p><p>접수기간</p><div>2026-06-01 ~ 2026-06-30</div>
          <a href="/usr/bg/ba/ma/bsnsPbanc">접수중</a>
        </div>
        <div>
          <p>D-13</p><p>분야 B</p><p>두 번째 공고</p><p>접수기간</p><div>2026-06-02 ~ 2026-07-01</div>
          <a href="/usr/bg/ba/ma/bsnsPbanc">접수중</a>
        </div>
      </section>
    `;

    const items = parseSmartFactoryRenderedAnnouncements(html, "https://www.smart-factory.kr/");

    expect(items).toHaveLength(2);
    expect(new Set(items.map((item) => item.detail_url)).size).toBe(2);
  });
});
