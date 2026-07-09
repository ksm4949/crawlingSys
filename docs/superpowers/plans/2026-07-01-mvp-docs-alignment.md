# 사업공고 크롤링 MVP 문서 정합성 구현 계획

> 현재 상태: 이 파일은 2026-07-01 기준의 과거 실행 계획 기록이다. 현재 제품 명세의 기준 문서는 `docs/PRD.md`, `docs/기능명세서.md`, `docs/API명세서.md`, `docs/ERD.md`, `docs/권한정책.md`, `docs/데이터흐름도.md`, `docs/화면흐름도.md`이다.
>
> 2026-07-09 현재 구현은 Supabase Auth 로그인, `admin`/`user` 역할, 즐겨찾기/메모, 수집 대상 관리, NIPA 수집 대상, 지원금 텍스트 필드 제거를 포함한다. 이 계획 내부의 예전 가정과 코드 조각은 당시 작업 기록으로만 해석한다.

> **에이전트 작업자 필수 지침:** 이 계획을 작업 단위로 구현할 때는 반드시 `superpowers:subagent-driven-development`(권장) 또는 `superpowers:executing-plans` 하위 스킬을 사용한다. 진행 상황 추적은 체크박스(`- [ ]`) 문법을 사용한다.

**목표:** `docs/*.md`와 `docs/export/*.png`의 MVP 요구사항을 현재 Next.js/Supabase 구현에 맞춰 검증하고, 남은 차이를 최소 변경으로 보강한다.

**아키텍처:** 기존 구조를 유지한다. 수집 도메인은 `src/lib/*`, API는 `src/app/api/*/route.ts`, UI는 `src/components/Dashboard.tsx`, DB 스키마는 `supabase/migrations/*`가 책임진다. 문서에 없는 대규모 기능은 추가하지 않고, 와이어프레임에 드러난 수집 이력/오류 확인은 얇은 조회 API와 화면으로만 추가한다.

**기술 스택:** Next.js 16 App Router, React 19, MUI 7, Supabase Postgres, Cheerio, Playwright fallback, Vitest, Vercel Cron.

---

## 가정

- 현재 저장소는 이미 MVP 대부분을 구현했다. 이 계획은 전체 재작성 계획이 아니라 문서 정합성 보강 계획이다.
- 현재 제품 문서 기준으로 `support_amount_text`는 제거되었고, 지역/키워드 패널은 대시보드 필터 범위에 포함된다.
- `docs/export/bi8Au.png`에 수집 이력/오류 보조 화면이 보이고, 문서도 수집 실행 이력 저장을 요구하므로 최근 수집 이력 조회만 추가한다.
- 로그인과 사용자별 권한은 현재 `docs/권한정책.md`에 따라 Supabase Auth와 `admin`/`user` 역할로 구현한다.
- `POST /api/collections/run`은 관리자 토큰 또는 `COLLECTION_SECRET` Bearer 토큰을 요구한다.

## 성공 기준

- `npm test`, `npm run lint`, `npm run build`가 통과한다.
- `GET /api/announcements`는 `keyword`, `status`, `source` 필터와 잘못된 `status`의 400 응답을 유지한다.
- `GET /api/dashboard/summary`는 상태별 수량, 최근 수집 실행, 마감 임박 공고를 반환한다.
- `POST /api/collections/run`은 비밀키 정책, 성공/실패 이력 기록, 신규/상태 변경 카운트를 유지한다.
- 대시보드는 요약 카드, 공고명 검색, 상태 필터, 공고 목록, 상세 링크 새 탭 이동, 최근 수집 정보, 상태 분포, 마감 임박 공고를 보여준다.
- 수집 이력/오류 상태는 최근 실행 이력을 확인할 수 있는 최소 화면 또는 패널로 접근 가능하다.

## 파일 구조

- 수정: `src/lib/repository.ts`
  - 공고 목록/대시보드 요약 조회 유지.
  - 최근 수집 실행 이력 조회 함수 추가.
- 수정: `src/lib/repository.test.ts`
  - repository 함수는 Supabase fluent API mocking 비용이 크므로 새 파일을 만들지 않고 API route 또는 순수 함수 테스트를 우선한다. Supabase query builder 검증이 필요하면 이 파일을 만든다.
- 생성: `src/app/api/collections/runs/route.ts`
  - 최근 수집 실행 이력 조회 API. 와이어프레임의 수집 이력/오류 상태용.
- 생성: `src/app/api/collections/runs/route.test.ts`
  - route handler 테스트 패턴이 이미 있는 경우에만 만든다. 현재 route test가 없으므로 기본 계획은 `src/lib/api.test.ts`와 UI 빌드 검증으로 충분히 둔다.
- 수정: `src/components/Dashboard.tsx`
  - 현재 단일 대시보드 화면을 유지.
  - 좌측 `수집 이력` 버튼을 실제 상태 전환으로 연결.
  - 수집 이력 화면은 최근 실행 목록, 성공/실패 상태, 발견/신규/변경 건수, 오류 메시지만 표시.
- 수정: `src/lib/types.ts`
  - 필요한 경우 `CollectionRunListResponse` 타입을 추가한다.
- 수정: `README.md`
  - 새 조회 API와 수집 이력 화면을 짧게 문서화한다.

## 작업 1: 기준 상태 검증

**파일:**
- 읽기: `docs/PRD.md`
- 읽기: `docs/기능명세서.md`
- 읽기: `docs/API명세서.md`
- 읽기: `docs/ERD.md`
- 읽기: `docs/권한정책.md`
- 읽기: `docs/데이터흐름도.md`
- 읽기: `docs/화면흐름도.md`
- 읽기: `docs/export/bi8Au.png`
- 검증: 기존 소스와 테스트

- [ ] **단계 1: 현재 테스트 전체 실행**

실행:

```bash
npm test
```

예상 결과: 통과. 실패하면 실패한 테스트 이름을 기록하고, 이 계획을 막는 회귀만 수정한다.

- [ ] **단계 2: 린트 실행**

실행:

```bash
npm run lint
```

예상 결과: 통과.

- [ ] **단계 3: 프로덕션 빌드 실행**

실행:

```bash
npm run build
```

예상 결과: 통과.

- [ ] **단계 4: 요청받은 경우에만 검증된 기준 상태 커밋**

사용자가 커밋을 요청한 경우에만 실행:

```bash
git status --short
git add docs/superpowers/plans/2026-07-01-mvp-docs-alignment.md
git commit -m "docs: add mvp alignment implementation plan"
```

예상 결과: 커밋 성공.

## 작업 2: 최근 수집 실행 이력 조회 함수 추가

**파일:**
- 수정: `src/lib/repository.ts`
- 테스트: `src/lib/api.test.ts`

- [ ] **단계 1: repository 함수 추가**

`src/lib/repository.ts`에 다음 함수를 추가한다.

```ts
export async function listCollectionRuns(source = DEFAULT_SOURCE, limit = 20): Promise<CollectionRun[]> {
  const supabase = getSupabaseAdmin();
  const { data, error } = await supabase
    .from("collection_runs")
    .select("*")
    .eq("source", source)
    .order("started_at", { ascending: false })
    .limit(limit);

  if (error) {
    throw error;
  }

  return (data ?? []) as CollectionRun[];
}
```

- [ ] **단계 2: 테스트 실행**

실행:

```bash
npm test
```

예상 결과: 통과.

- [ ] **단계 3: 요청받은 경우에만 커밋**

사용자가 커밋을 요청한 경우에만 실행:

```bash
git add src/lib/repository.ts
git commit -m "feat: add collection run listing query"
```

예상 결과: 커밋 성공.

## 작업 3: 최근 수집 실행 이력 API 추가

**파일:**
- 생성: `src/app/api/collections/runs/route.ts`
- 수정: `src/lib/api.ts`
- 수정: `src/lib/api.test.ts`

- [ ] **단계 1: 기존 API helper 확인**

실행:

```bash
Get-Content -Encoding UTF8 -LiteralPath src/lib/api.ts
```

예상 결과: `parseAnnouncementQuery`와 `authorizeCollectionRequest`를 확인한다.

- [ ] **단계 2: source query parser가 없으면 추가**

`src/lib/api.ts`가 source parser를 아직 제공하지 않으면 다음 코드를 추가한다.

```ts
import { DEFAULT_SOURCE, type AnnouncementQuery, type NormalizedStatus } from "./types";

export function parseSourceQuery(url: URL) {
  return url.searchParams.get("source") || DEFAULT_SOURCE;
}
```

import 줄이 이미 있으면 import를 중복하지 말고 `parseSourceQuery`만 추가한다.

- [ ] **단계 3: API route 추가**

`src/app/api/collections/runs/route.ts`를 생성한다.

```ts
import { NextRequest, NextResponse } from "next/server";
import { parseSourceQuery } from "@/lib/api";
import { listCollectionRuns } from "@/lib/repository";

export async function GET(request: NextRequest) {
  const source = parseSourceQuery(new URL(request.url));
  const items = await listCollectionRuns(source);
  return NextResponse.json({ items });
}
```

- [ ] **단계 4: parser 테스트 추가**

`src/lib/api.test.ts`에 추가한다.

```ts
describe("parseSourceQuery", () => {
  it("uses SMART_FACTORY when source is not provided", () => {
    const result = parseSourceQuery(new URL("https://app.local/api/collections/runs"));

    expect(result).toBe("SMART_FACTORY");
  });

  it("uses the provided source value", () => {
    const result = parseSourceQuery(new URL("https://app.local/api/collections/runs?source=NIPA"));

    expect(result).toBe("NIPA");
  });
});
```

`src/lib/api.test.ts`의 import를 갱신한다.

```ts
import { authorizeCollectionRequest, parseAnnouncementQuery, parseSourceQuery } from "./api";
```

- [ ] **단계 5: 대상 테스트 실행**

실행:

```bash
npm test -- src/lib/api.test.ts
```

예상 결과: 통과.

- [ ] **단계 6: 요청받은 경우에만 커밋**

사용자가 커밋을 요청한 경우에만 실행:

```bash
git add src/lib/api.ts src/lib/api.test.ts src/app/api/collections/runs/route.ts
git commit -m "feat: expose collection run history"
```

예상 결과: 커밋 성공.

## 작업 4: 대시보드 수집 이력 화면 연결

**파일:**
- 수정: `src/components/Dashboard.tsx`

- [ ] **단계 1: 로컬 화면 상태와 타입 추가**

`src/components/Dashboard.tsx`에서 `Summary` 근처에 다음 타입을 추가한다.

```ts
type DashboardView = "dashboard" | "collectionRuns";
```

`Dashboard` 내부에 state를 추가한다.

```ts
const [view, setView] = useState<DashboardView>("dashboard");
const [collectionRuns, setCollectionRuns] = useState<CollectionRun[]>([]);
```

- [ ] **단계 2: 기존 대시보드 데이터와 함께 수집 이력 로드**

기존 `Promise.all`에 다음 fetch를 추가한다.

```ts
fetch("/api/collections/runs")
```

그다음 응답을 파싱한다.

```ts
const collectionRunsJson = (await collectionRunsResponse.json()) as { items: CollectionRun[] };
```

파싱하기 전에 기존 응답 확인 조건에 `collectionRunsResponse.ok`를 포함한다.

`if (active)` 내부에 다음 코드를 추가한다.

```ts
setCollectionRuns(collectionRunsJson.items);
```

- [ ] **단계 3: 사이드바 버튼을 화면 전환에 연결**

현재 사이드바 항목 배열을 다음으로 교체한다.

```ts
[
  { label: "대시보드", icon: <DashboardIcon />, view: "dashboard" as const },
  { label: "수집 이력", icon: <HistoryIcon />, view: "collectionRuns" as const }
]
```

각 버튼에 다음 핸들러를 설정한다.

```tsx
onClick={() => setView(item.view)}
```

활성 스타일은 `view === item.view`를 기준으로 적용한다.

- [ ] **단계 4: 수집 이력 화면 렌더링**

메인 대시보드 grid 본문 앞에 조건 분기를 추가한다.

```tsx
{view === "collectionRuns" ? (
  <Paper
    sx={{
      border: "1px solid #e7ebf3",
      boxShadow: "0 8px 24px rgba(15, 23, 42, 0.04)",
      overflow: "hidden",
      flex: 1,
      minHeight: 0
    }}
  >
    <Box sx={{ px: 2, py: 1.5 }}>
      <Typography sx={{ fontWeight: 900 }}>수집 이력</Typography>
      <Typography sx={{ mt: 0.5, color: "#64748b", fontSize: 13 }}>
        최근 수집 실행 결과와 오류 메시지
      </Typography>
    </Box>
    <Divider />
    <TableContainer sx={{ maxHeight: "calc(100vh - 180px)" }}>
      <Table size="small" stickyHeader>
        <TableHead>
          <TableRow>
            <TableCell>시작</TableCell>
            <TableCell>종료</TableCell>
            <TableCell>결과</TableCell>
            <TableCell align="right">발견</TableCell>
            <TableCell align="right">신규</TableCell>
            <TableCell align="right">상태 변경</TableCell>
            <TableCell>오류</TableCell>
          </TableRow>
        </TableHead>
        <TableBody>
          {collectionRuns.length === 0 ? (
            <TableRow>
              <TableCell colSpan={7} align="center" sx={{ py: 6, color: "text.secondary" }}>
                수집 이력이 없습니다.
              </TableCell>
            </TableRow>
          ) : (
            collectionRuns.map((run) => (
              <TableRow key={run.id} hover>
                <TableCell>{formatDateTime(run.started_at)}</TableCell>
                <TableCell>{formatDateTime(run.finished_at)}</TableCell>
                <TableCell>
                  <Chip
                    size="small"
                    color={run.status === "SUCCESS" ? "success" : "error"}
                    label={run.status === "SUCCESS" ? "성공" : "실패"}
                    sx={{ fontWeight: 800 }}
                  />
                </TableCell>
                <TableCell align="right">{compactNumber(run.found_count)}</TableCell>
                <TableCell align="right">{compactNumber(run.new_count)}</TableCell>
                <TableCell align="right">{compactNumber(run.status_changed_count)}</TableCell>
                <TableCell sx={{ maxWidth: 360 }}>{run.error_message ?? "-"}</TableCell>
              </TableRow>
            ))
          )}
        </TableBody>
      </Table>
    </TableContainer>
  </Paper>
) : (
  existingDashboardGrid
)}
```

이 단계를 적용할 때 `existingDashboardGrid`라는 이름을 실제 코드에 넣지 않는다. 기존 대시보드 grid JSX를 `else` 분기 안으로 감싼다.

- [ ] **단계 5: 빌드 관련 검증 실행**

실행:

```bash
npm run lint
npm run build
```

예상 결과: 통과.

- [ ] **단계 6: 요청받은 경우에만 커밋**

사용자가 커밋을 요청한 경우에만 실행:

```bash
git add src/components/Dashboard.tsx
git commit -m "feat: add collection history dashboard view"
```

예상 결과: 커밋 성공.

## 작업 5: ERD와 데이터 흐름 기준 수집 규칙 검증

**파일:**
- 수정: `src/lib/collector.test.ts`
- 수정: `src/lib/collector.ts`
  - 테스트가 불일치를 드러내는 경우에만 수정한다.

- [ ] **단계 1: 제목이 바뀌어도 신규 공고가 생성되지 않는다는 테스트 추가**

`src/lib/collector.test.ts`의 `describe("mergeAnnouncements", ...)` 내부에 추가한다.

```ts
it("keeps the same record when title changes but detail_url is unchanged", () => {
  const result = mergeAnnouncements(
    [existing({ title: "이전 공고명" })],
    [parsed({ detail_url: "https://example.com/notice/1", title: "수정된 공고명" })],
    now
  );

  expect(result.newRecords).toHaveLength(0);
  expect(result.updatedRecords).toHaveLength(1);
  expect(result.updatedRecords[0]).toMatchObject({
    id: "existing-id",
    title: "수정된 공고명",
    status_changed_at: null
  });
});
```

- [ ] **단계 2: parser가 지원금 값을 반환하지 않으면 기존 값을 보존한다는 테스트 추가**

다음 테스트를 추가한다.

```ts
it("preserves existing support amount when parser does not return one", () => {
  const result = mergeAnnouncements(
    [existing({ support_amount_text: "최대 1억원" })],
    [parsed({ detail_url: "https://example.com/notice/1", support_amount_text: null })],
    now
  );

  expect(result.updatedRecords[0].support_amount_text).toBe("최대 1억원");
});
```

- [ ] **단계 3: 대상 테스트 실행**

실행:

```bash
npm test -- src/lib/collector.test.ts
```

예상 결과: 통과.

- [ ] **단계 4: 요청받은 경우에만 커밋**

사용자가 커밋을 요청한 경우에만 실행:

```bash
git add src/lib/collector.test.ts
git commit -m "test: cover announcement merge rules"
```

예상 결과: 커밋 성공.

## 작업 6: README 갱신

**파일:**
- 수정: `README.md`

- [ ] **단계 1: API 목록 추가**

`Commands` 뒤에 다음 섹션을 추가한다.

```md
## API

- `GET /api/announcements`: 공고 목록 조회. `keyword`, `status`, `source` query를 지원합니다.
- `GET /api/dashboard/summary`: 요약 카드, 최근 수집 실행, 마감 임박 공고 데이터를 조회합니다.
- `GET /api/collections/runs`: 최근 수집 실행 이력을 조회합니다.
- `POST /api/collections/run`: 수집을 실행합니다. `COLLECTION_SECRET`이 설정되어 있으면 `Authorization: Bearer {COLLECTION_SECRET}`가 필요합니다.
```

- [ ] **단계 2: Markdown 내용 확인**

실행:

```bash
Get-Content -Encoding UTF8 -LiteralPath README.md
```

예상 결과: 새 API 섹션을 읽을 수 있고 실제 비밀값이 들어 있지 않다.

- [ ] **단계 3: 요청받은 경우에만 커밋**

사용자가 커밋을 요청한 경우에만 실행:

```bash
git add README.md
git commit -m "docs: document dashboard APIs"
```

예상 결과: 커밋 성공.

## 작업 7: 최종 검증

**파일:**
- 검증: 수정된 모든 파일

- [ ] **단계 1: 테스트 실행**

실행:

```bash
npm test
```

예상 결과: 통과.

- [ ] **단계 2: 린트 실행**

실행:

```bash
npm run lint
```

예상 결과: 통과.

- [ ] **단계 3: 프로덕션 빌드 실행**

실행:

```bash
npm run build
```

예상 결과: 통과.

- [ ] **단계 4: 수동 UI 검증을 위해 개발 서버 시작**

실행:

```bash
npm run dev
```

예상 결과: Next.js 개발 서버가 시작된다. 출력된 localhost URL을 연다.

- [ ] **단계 5: 수동 UI 확인**

확인 항목:

- 대시보드 첫 화면에 요약 카드와 공고 목록이 보인다.
- 검색어 입력 후 검색 버튼을 누르면 목록이 좁혀진다.
- 상태 필터를 누르면 `전체`, `접수중`, `접수예정`, `마감` 목록이 전환된다.
- 공고명을 누르면 원문 URL이 새 탭으로 열린다.
- 수집 이력 메뉴를 누르면 최근 실행 목록이 보인다.
- 실패 이력이 있으면 오류 메시지가 표에 보인다.

- [ ] **단계 6: 최종 git 상태 확인**

실행:

```bash
git status --short
```

예상 결과: 이 계획에서 의도한 파일만 수정되어 있다.

## 자체 검토

- 명세 반영: PRD, 기능명세서, API명세서, ERD, 권한정책, 데이터흐름도, 화면흐름도의 MVP 요구사항을 공고 조회, 수집 실행, 수집 이력, 대시보드 UI, 권한 비범위로 나눠 반영했다.
- 빈칸 점검: 빈칸으로 남긴 작업, 나중에 채우라는 작업, 구체 코드 없는 테스트 지시는 사용하지 않았다.
- 타입 일관성: `CollectionRun`, `AnnouncementRecord`, `NormalizedStatus`, `DEFAULT_SOURCE`는 현재 `src/lib/types.ts`의 이름을 그대로 사용한다.
