import { describe, expect, it } from "vitest";
import { parseNipaAnnouncements } from "./nipaParser";

describe("parseNipaAnnouncements", () => {
  it("extracts business announcements from the NIPA business notice table", () => {
    const html = `
      <table>
        <tbody>
          <tr>
            <td>364</td>
            <td>D-13</td>
            <td><a href="/home/2-2/16827">2026년도 SaaS 전환 컨설팅 2차 수요기업 모집</a></td>
            <td>SaaS 기반 창업성장 지원(SaaS 전환지원센터 운영) 신청기간 : 2026-06-23 15:00 ~ 2026-07-20 18:00</td>
            <td>조현주</td>
            <td>2026-06-23</td>
          </tr>
          <tr>
            <td>359</td>
            <td>종료</td>
            <td><a href="/home/2-2/16797">고성능컴퓨팅지원 사업 사용자 추가모집 공고</a></td>
            <td>고성능컴퓨팅지원 신청기간 : 2026-05-29 16:25 ~ 2026-06-29 15:00</td>
            <td>신동필</td>
            <td>2026-05-29</td>
          </tr>
        </tbody>
      </table>
    `;

    const items = parseNipaAnnouncements(html, "https://www.nipa.kr/home/2-2");

    expect(items).toEqual([
      {
        source: "NIPA",
        title: "2026년도 SaaS 전환 컨설팅 2차 수요기업 모집",
        organization: "SaaS 기반 창업성장 지원(SaaS 전환지원센터 운영)",
        raw_status: "D-13",
        normalized_status: "OPEN",
        application_start_date: "2026-06-23",
        application_end_date: "2026-07-20",
        detail_url: "https://www.nipa.kr/home/2-2/16827"
      },
      {
        source: "NIPA",
        title: "고성능컴퓨팅지원 사업 사용자 추가모집 공고",
        organization: "고성능컴퓨팅지원",
        raw_status: "종료",
        normalized_status: "CLOSED",
        application_start_date: "2026-05-29",
        application_end_date: "2026-06-29",
        detail_url: "https://www.nipa.kr/home/2-2/16797"
      }
    ]);
  });

  it("keeps NIPA announcements unique by detail URL", () => {
    const html = `
      <table>
        <tr>
          <td>1</td><td>D-1</td><td><a href="/home/2-2/1">첫 번째 공고</a></td>
          <td>사업명 신청기간 : 2026-07-01 ~ 2026-07-08</td><td>담당자</td><td>2026-07-01</td>
        </tr>
        <tr>
          <td>1</td><td>D-1</td><td><a href="/home/2-2/1">첫 번째 공고</a></td>
          <td>사업명 신청기간 : 2026-07-01 ~ 2026-07-08</td><td>담당자</td><td>2026-07-01</td>
        </tr>
      </table>
    `;

    const items = parseNipaAnnouncements(html, "https://www.nipa.kr/home/2-2");

    expect(items).toHaveLength(1);
  });
});
