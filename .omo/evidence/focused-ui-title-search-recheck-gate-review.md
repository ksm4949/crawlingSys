# Focused UI Title Search Recheck Gate Review

## recommendation

REJECT

## blockers

1. Unresolved source slop remains in the title-search data flow.
   - `src/components/dashboard/DashboardGrid.tsx:26` still declares `visibleItems` in `DashboardGridProps`.
   - `DashboardGrid` no longer consumes that incoming prop; it recomputes `visibleItems` at `src/components/dashboard/DashboardGrid.tsx:65` after applying `filterByTitle`.
   - `src/components/Dashboard.tsx:148` still computes the old pre-title-filter `visibleItems`.
   - `src/components/Dashboard.tsx:291` still passes that obsolete prop into `DashboardGrid`.
   - This is not a screenshot-visible failure, but it is dead prop/computation surface introduced or left behind by moving search/pagination responsibility into `DashboardGrid`.

2. Required final-gate evidence remains incomplete.
   - `git diff -- src/components/dashboard/AnnouncementTable.tsx src/components/dashboard/DashboardGrid.tsx src/components/dashboard/dashboardModel.tsx src/components/dashboard/dashboardModel.test.ts` produced no inspectable diff because `src/components/dashboard/` is untracked in this worktree.
   - No separate executor code-review report was found that explicitly covers the `remove-ai-slops` overfit/slop criteria and `programming` TypeScript criteria. Existing `.omo/evidence/*title-search*gate-review.md` files are prior gate reports, not the executor code-review artifact requested by the final-gate packet.
   - No notepad path or manual QA matrix artifact was provided beyond inline Playwright observations and PNG screenshots.

## originalIntent

The user wanted the duplicate rows-per-page selector removed from the top announcement table header area and replaced with a `공고명` search field. The bottom `TablePagination` rows-per-page label `표시 개수` had to remain.

## desiredOutcome

- The announcement table header shows a `공고명 검색` input instead of the old top rows-per-page selector.
- The bottom pagination still shows `표시 개수`, the rows-per-page value, and the displayed row range.
- Typing `스마트공장` filters the table title results from 3 rows to the 2 matching rows and updates the total/range labels.
- The change should not leave dead props, redundant computations, tautological tests, or unsupported evidence claims.

## userOutcomeReview

The two requested desktop screenshots pass the visible UI intent:

- `output/playwright/title-search-qa/before-search.png`, central table header region around x=501-781 y=250-290: the header contains `공고명 검색`, and no duplicated top rows-per-page select is visible.
- `output/playwright/title-search-qa/before-search.png`, table footer region around x=656-766 y=672-682: bottom pagination still shows `표시 개수 10` and `1-3 / 3`.
- `output/playwright/title-search-qa/after-search.png`, central table header region around x=501-781 y=250-290: the search field contains `스마트공장`.
- `output/playwright/title-search-qa/after-search.png`, table body region around x=497-857 y=353-437: the remaining rows are `스마트공장 구축 지원` and `스마트공장 고도화 사업`; `로봇 자동화 설비 지원` is gone.
- `output/playwright/title-search-qa/after-search.png`, footer region around x=656-766 y=672-682: bottom pagination still shows `표시 개수 10` and `1-2 / 2`.

If this were only a screenshot-based UI recheck, the result would be PASS. Final gate approval is still rejected because the direct slop/programming pass found unresolved source cleanup and the required evidence packet is incomplete.

## checkedArtifactPaths

- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/output/playwright/title-search-qa/before-search.png`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/output/playwright/title-search-qa/after-search.png`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/output/playwright/title-search-qa/mobile-search.png`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/src/components/dashboard/AnnouncementTable.tsx`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/src/components/dashboard/DashboardGrid.tsx`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/src/components/dashboard/dashboardModel.tsx`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/src/components/dashboard/dashboardModel.test.ts`
- `C:/Users/User/Desktop/자료/마크인포/codex/crawling/crawlingSys/src/components/Dashboard.tsx`
- `.omo/evidence/announcement-title-search-gate-review.md`
- `.omo/evidence/title-search-gate-review.md`

## exactEvidenceGaps

- No full diff artifact is available for the listed files; Git sees `src/components/dashboard/` as untracked, so the exact patch cannot be verified hunk-by-hunk.
- No executor code-review report was provided or found that independently covers `remove-ai-slops` overfit/slop categories such as useless tests, tautological tests, implementation-mirroring tests, deletion-only tests, unnecessary production extraction, or dead code.
- No executor code-review report was provided or found that independently covers the `programming` TypeScript criteria for strictness, maintenance burden, and code smells.
- The supplied mobile screenshot is only a partial scroll/crop and does not show the full table search field plus footer pagination together; it is not a complete responsive proof for this gate.
- Verification commands were reported inline as passing, but no separate command log artifact was supplied in this packet for the targeted vitest run, `tsc --noEmit`, lint, or build.

## directSlopProgrammingPass

- Loaded and applied `omo:remove-ai-slops` and `omo:programming` / TypeScript review criteria directly.
- No visible UI blocker was found in the two requested desktop screenshots.
- `filterByTitle` is a reasonable small pure helper in `dashboardModel.tsx` because it matches the existing dashboard model/test pattern.
- `dashboardModel.test.ts:69-76` is narrow behavior coverage for title filtering. It is not merely a deletion test and does not mirror the UI implementation.
- `AnnouncementTable.tsx` keeps the bottom `TablePagination` at lines 148-159 with `labelRowsPerPage="표시 개수"`.
- `AnnouncementTable.tsx` renders the header search field at lines 77-95 with `aria-label="공고명 검색"` and `placeholder="공고명 검색"`.
- Unresolved slop: `DashboardGridProps.visibleItems` and the caller-side computation/pass remain obsolete after `DashboardGrid` moved to title-filtered pagination.
- Pure LOC check: `AnnouncementTable.tsx` 224, `DashboardGrid.tsx` 114, `dashboardModel.tsx` 137, `dashboardModel.test.ts` 85. Listed changed files are below the 250 hard ceiling, though `AnnouncementTable.tsx` is in the 200-250 warning band.

## good

- The top duplicate rows-per-page selector is absent in both requested screenshots.
- The replacement `공고명 검색` field is present and usable in the announcement table header.
- Search behavior filters from 3 rows to 2 rows for `스마트공장`.
- The bottom `표시 개수` pagination label and row range remain visible after filtering.
- The implementation uses normal MUI controls, not a visual-only placeholder.
