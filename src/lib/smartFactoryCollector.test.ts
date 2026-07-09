import { beforeEach, describe, expect, it, vi } from "vitest";
import { runCollectionTarget, runSmartFactoryCollection } from "./smartFactoryCollector";
import type { CollectionTarget } from "./types";

const { getCollectionTargetMock, getCollectionTargetByNameMock } = vi.hoisted(() => ({
  getCollectionTargetMock: vi.fn(),
  getCollectionTargetByNameMock: vi.fn()
}));
const fromMock = vi.fn();

vi.mock("./supabase", () => ({
  getSupabaseAdmin: () => ({
    from: fromMock
  })
}));

vi.mock("./repository", () => ({
  getCollectionTarget: getCollectionTargetMock,
  getCollectionTargetByName: getCollectionTargetByNameMock
}));

const insertedAnnouncements: unknown[] = [];
const selectedSources: unknown[] = [];
const runSources: unknown[] = [];
const fetchedUrls: string[] = [];

beforeEach(() => {
  insertedAnnouncements.length = 0;
  selectedSources.length = 0;
  runSources.length = 0;
  fetchedUrls.length = 0;
  fromMock.mockImplementation(mockSupabaseTable);
  getCollectionTargetMock.mockReset();
  getCollectionTargetByNameMock.mockReset();
  vi.stubGlobal(
    "fetch",
    vi.fn(async (input: string | URL | Request) => {
      const url = String(input);
      fetchedUrls.push(url);
      return new Response(url.includes("nipa.kr") ? nipaHtml : sourceHtml, { status: 200 });
    })
  );
});

describe("runCollectionTarget", () => {
  it("stores collected records under the target name", async () => {
    await runCollectionTarget(smartFactoryTarget);

    expect(runSources).toEqual(["스마트공장"]);
    expect(selectedSources).toEqual(["스마트공장", "스마트공장"]);
    expect(insertedAnnouncements).toHaveLength(1);
    expect(insertedAnnouncements[0]).toMatchObject({ source: "스마트공장" });
  });

  it("finds a legacy smart factory target by target name", async () => {
    getCollectionTargetMock.mockResolvedValue(null);
    getCollectionTargetByNameMock.mockResolvedValue(smartFactoryTarget);

    await runSmartFactoryCollection("스마트공장");

    expect(getCollectionTargetMock).toHaveBeenCalledWith("스마트공장");
    expect(getCollectionTargetByNameMock).toHaveBeenCalledWith("스마트공장");
    expect(runSources).toEqual(["스마트공장"]);
  });

  it("uses the Smart Factory list API when the configured page URL returns 404", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(async (input: string | URL | Request) => {
        const url = String(input);
        fetchedUrls.push(url);
        if (url.includes("selectBsnsPbancPage.do")) {
          return Response.json(smartFactoryApiResponse);
        }
        return new Response("", { status: 404 });
      })
    );

    await runCollectionTarget(smartFactoryTarget);

    expect(fetchedUrls).toEqual([
      "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc",
      "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc/selectBsnsPbancPage.do"
    ]);
    expect(insertedAnnouncements[0]).toMatchObject({
      source: "스마트공장",
      title: "스마트공장 API 공고",
      normalized_status: "OPEN",
      detail_url: "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbancDtl?pbancId=2026-N-0131&pbancSn=2"
    });
  });
});

const smartFactoryTarget: CollectionTarget = {
  source: "SMART_FACTORY",
  name: "스마트공장",
  list_url: "https://www.smart-factory.kr/usr/bg/ba/ma/bsnsPbanc",
  max_pages: 20,
  enabled: true,
  memo: "스마트공장 사업공고 수집"
};

function mockSupabaseTable(table: string) {
  if (table === "collection_runs") {
    return collectionRunsTable();
  }

  return announcementsTable();
}

function collectionRunsTable() {
  return {
    insert(values: Record<string, unknown>) {
      runSources.push(values.source);
      return {
        select() {
          return {
            async single() {
              return { data: { id: "run-id", ...values }, error: null };
            }
          };
        }
      };
    },
    update(values: Record<string, unknown>) {
      return {
        eq() {
          return {
            select() {
              return {
                async single() {
                  return { data: { id: "run-id", ...values }, error: null };
                }
              };
            }
          };
        }
      };
    }
  };
}

function announcementsTable() {
  return {
    select() {
      const request = {
        eq(column: string, value: unknown) {
          if (column === "source") {
            selectedSources.push(value);
          }
          return request;
        },
        async in() {
          return { data: [], error: null };
        },
        async lt() {
          return { data: [], error: null };
        }
      };

      return request;
    },
    async insert(values: unknown[]) {
      insertedAnnouncements.push(...values);
      return { error: null };
    }
  };
}

const sourceHtml = `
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

const nipaTarget: CollectionTarget = {
  source: "NIPA",
  name: "NIPA business notices",
  list_url: "https://www.nipa.kr/home/2-2",
  max_pages: 2,
  enabled: true,
  memo: "NIPA business notice collection"
};

const nipaHtml = `
  <table>
    <tbody>
      <tr>
        <td>364</td>
        <td>D-13</td>
        <td><a href="/home/2-2/16827">2026 NIPA SaaS notice</a></td>
        <td>SaaS support application period : 2026-06-23 15:00 ~ 2026-07-20 18:00</td>
        <td>owner</td>
        <td>2026-06-23</td>
      </tr>
    </tbody>
  </table>
`;

const smartFactoryApiResponse = {
  paginationInfo: {
    totalPageCount: "1"
  },
  modelAndView: {
    model: {
      pbancList: [
        {
          pbancId: "2026-N-0131",
          pbancSn: 2,
          rcptStts: "1",
          rcptYmdDa2001: "2026-07-07 09:00 ~ 2026-07-31 18:00",
          dtlPbancNm: "스마트공장 API 공고",
          bizClsfYrNm: "스마트공장 사업"
        }
      ]
    }
  }
};

describe("runCollectionTarget for NIPA", () => {
  it("uses the NIPA parser for NIPA business notice targets", async () => {
    await runCollectionTarget(nipaTarget);

    expect(fetchedUrls).toEqual(["https://www.nipa.kr/home/2-2", "https://www.nipa.kr/home/2-2?curPage=2"]);
    expect(runSources).toEqual(["NIPA business notices"]);
    expect(selectedSources).toEqual(["NIPA business notices", "NIPA business notices"]);
    expect(insertedAnnouncements[0]).toMatchObject({
      source: "NIPA business notices",
      title: "2026 NIPA SaaS notice",
      normalized_status: "OPEN",
      detail_url: "https://www.nipa.kr/home/2-2/16827"
    });
  });
});
