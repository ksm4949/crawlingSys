# Title Search Gate Review

## recommendation

REJECT

## originalIntent

Remove the duplicate top rows-per-page control (`10개씩 보기`) from the announcement table header area and replace that area with a `공고명` search/filter field. Preserve the bottom MUI pagination rows-per-page control labeled `표시 개수`.

## desiredOutcome

The dashboard table should show a title search field in the table header area, should no longer show a top rows-per-page selector, should keep bottom pagination with `표시 개수`, and should filter table rows/counts by announcement title without Korean text clipping, overlap, broken glyphs, or awkward wrapping in the inspected capture.

## userOutcomeReview

The requested table behavior is visually present in the supplied captures:

- `before-search.png`: top duplicate rows selector is absent, the table header contains `공고명 검색`, bottom `표시 개수` remains, total shows `총 3건`, and the three expected rows are visible.
- `after-search.png`: the search field contains `스마트공장`, total shows `총 2건`, visible rows are only `스마트공장 구축 지원` and `스마트공장 고도화 사업`, and pagination shows `1-2 / 2`.

However, final gate approval is blocked. The required gate packet is incomplete, and direct source review found unresolved slop in the changed data flow. The full screenshots also show unrelated but visible Korean wrapping awkwardness in the top metric cards, where labels such as `접수예정 과제` and `이번주 신규 공고` split awkwardly because the card text column is too narrow.

## blockers

1. Required final-gate artifacts are missing or unsupported.
   - No full diff artifact was provided. `git diff -- src/components/dashboard/...` and `git diff --cached -- src/components/dashboard/...` are empty because the dashboard directory is untracked in this worktree, so the exact intended patch cannot be verified as a diff.
   - No code-review report was provided showing explicit `remove-ai-slops` overfit/slop coverage and `programming` criteria coverage.
   - No manual QA matrix artifact or notepad path was provided beyond the inline observed QA data.

2. Direct `remove-ai-slops` / `programming` pass found unresolved maintenance slop.
   - `src/components/Dashboard.tsx:148` still computes `visibleItems` before title filtering.
   - `src/components/Dashboard.tsx:291` still passes `visibleItems` into `DashboardGrid`.
   - `src/components/dashboard/DashboardGrid.tsx:26` declares `visibleItems` in props, but `DashboardGrid` no longer destructures or uses it after moving pagination after `filterByTitle`.
   - This is a redundant prop/computation and misleading API surface. It is not a user-visible regression in the supplied captures, but it violates the slop pass because the change leaves dead data flow behind.

3. CJK visual precision has a visible non-table issue in the supplied full-page captures.
   - The top summary cards split short Korean noun phrases awkwardly, for example `접수예정 과제` appears split at the final syllable and `이번주 신규 공고` is forced into overly narrow wrapping.
   - The requested table header/search area itself does not show Korean clipping or broken glyphs.

## checkedArtifactPaths

- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/output/playwright/title-search-qa/before-search.png`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/output/playwright/title-search-qa/after-search.png`
- `src/components/dashboard/AnnouncementTable.tsx`
- `src/components/dashboard/DashboardGrid.tsx`
- `src/components/dashboard/dashboardModel.tsx`
- `src/components/dashboard/dashboardModel.test.ts`
- `src/components/Dashboard.tsx`
- `package.json`
- `.omo/evidence/cjk-visual-gate-review.md`
- `.omo/evidence/cjk-visual-pass-b-gate-review.md`

## verification

- Opened both supplied PNG captures directly.
- Ran `npm test -- --run src/components/dashboard/dashboardModel.test.ts`: PASS, 1 file / 5 tests.
- Ran `npx tsc --noEmit`: PASS.
- Ran `npm run lint`: PASS.
- Ran `npm test`: PASS, 15 files / 48 tests.
- Scanned changed dashboard files for obvious TypeScript no-excuse escape hatches (`any`, `as any`, `as unknown`, `@ts-ignore`, `@ts-expect-error`, non-null assertion, catch): no matches.
- Measured pure LOC:
  - `AnnouncementTable.tsx`: 224, warning band but below the 250 hard defect threshold.
  - `DashboardGrid.tsx`: 114.
  - `dashboardModel.tsx`: 137.
  - `dashboardModel.test.ts`: 85.

## directSlopAndProgrammingPass

Loaded and applied `omo:remove-ai-slops` and `omo:programming` / TypeScript criteria directly.

- No excessive test overfit found in `dashboardModel.test.ts`; the title-filter test asserts observable behavior with trimming and matching.
- No tautological deletion-only test was found for the top selector removal; however, there is also no component/UI test that would fail if the duplicate top selector returned.
- The production change is small and type-clean, but it leaves an unused `visibleItems` prop/data flow behind.
- No `any`, suppressions, non-null assertions, empty catches, or broad catch additions were found in the changed dashboard files.
- `AnnouncementTable.tsx` is in the 200-250 pure LOC warning band; future changes should split before adding more responsibilities.

## exactEvidenceGaps

- Missing original complete gate packet: full original brief, goal, success criteria, desired user-visible outcome, changed files, full diff, executor evidence, code review report, manual QA matrix, and notepad path were not all provided as artifacts.
- Missing full diff for the changed files because the dashboard directory is untracked; the source can be inspected, but the patch cannot be compared against a baseline.
- Missing independent code review report with explicit `remove-ai-slops` overfit/slop criteria and `programming` criteria coverage.
- Missing component-level UI regression test for the visible table control replacement. Existing evidence is screenshot/manual and a model unit test only.
- Missing fresh responsive captures beyond the supplied 1280x720 screenshots; mobile/tablet behavior of the new search field is not evidenced in this packet.
