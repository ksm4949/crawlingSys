# CJK Visual Gate Review

## recommendation

REJECT

## originalIntent

Read-only visual QA pass A for team member C `cjk-visual`. Assess current-state Korean/CJK visual precision against `docs/UX_QA_루브릭.md` for the Next dashboard. Scope: clipping, wrapping, chips/buttons, and information density. Product-file edits were not authorized.

## desiredOutcome

The shipped/current dashboard should satisfy the rubric line: no Korean/CJK text clipping, tofu, or unnatural line wrapping, and no key information clipping across 390px mobile, 768px tablet, and 1440px desktop evidence.

## userOutcomeReview

Verdict for the user-visible CJK visual slice: FAIL.

The visible Korean glyphs in the screenshots render correctly; I did not see browser-visible tofu or mojibake. The text-extraction mojibake in JSON/tool output is not a visible UI defect.

The dashboard does not satisfy the no-clipping/no-key-information-clipping requirement. On 390px and 768px captures the fixed viewport shell prevents page scrolling, leaving lower dashboard content and table content clipped. On desktop, key Korean announcement titles in the "마감 임박 TOP 3" panel are intentionally truncated with ellipses, so the user cannot read the full key title from the visible UI.

Product edits are not authorized for this review.

## blockers

1. Mobile 390px key content is clipped and inaccessible.
   Evidence: `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-home.png` and `mobile-390-after-wheel.png` are visually identical after wheel input. `cjk-measurements.json` reports `scrollY=0`, `docH=844`, `bodyH=844`, `innerH=844` before/after, with the table at `(13,811) 900x699` and its `MuiTableContainer` at `rect=364x0`, `client=364x0`, `scroll=900x699`.

2. Tablet 768px table information is cut down to a small viewport slice.
   Evidence: `tablet-768-home.png` shows only a shallow table area and partial row visibility. Measurements report document scroll locked at `scrollY=0`, `docH=1024`, `bodyH=1024`, `innerH=1024`; the table is `(13,670) 900x699`, while the table scroller is only `rect=742x83`, `client=742x83`, `scroll=900x699`.

3. Desktop key announcement titles are clipped in the right-side TOP 3 panel.
   Evidence: `desktop-1440-home.png` visibly shows ellipsized Korean titles. Measurements classify three `A` elements as overflowed, each with `clientW=168` and `scrollW=441-498`, `whiteSpace=nowrap`, `textOverflow=ellipsis`, `overflow=hidden`. Source confirms this at `src/components/Dashboard.tsx:737-743`.

4. Fixed-height/hidden-overflow layout is the source-level cause of the clipping.
   Evidence: `src/app/globals.css:5-10` sets `html, body` to `height: 100%` and `overflow: hidden`; `src/components/Dashboard.tsx:274`, `363`, and `437-438` set the dashboard shell/content to `100vh`/`calc(100vh - 64px)` with `overflow: hidden`.

5. Required gate-review evidence is incomplete.
   Evidence gaps: no C `cjk-visual` written QA report exists under `.omo/teams/team-0622e524/artifacts/cjk-visual/`; only screenshots and `cjk-measurements.json` are present. No code-review report artifact was found. No report artifact explicitly covers `remove-ai-slops` overfit/slop criteria or `programming` criteria.

## checkedArtifactPaths

- `docs/UX_QA_루브릭.md`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-after-wheel.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/tablet-768-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/desktop-1440-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/cjk-measurements.json`
- `.omo/teams/team-0622e524/artifacts/responsive-access/responsive-access-report.md`
- `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-flows-report.md`
- `.omo/teams/team-0622e524/artifacts/verification-hygiene/report.md`
- `.omo/ulw-loop/notepads/ux-qa-rubric-team-ulw.md`
- `src/components/Dashboard.tsx`
- `src/app/globals.css`
- `git diff --stat`
- `git diff -- src/components/Dashboard.tsx`
- `git diff -- src/lib/api.ts src/lib/collector.ts src/lib/smartFactoryCollector.ts src/app/api/collections/run/route.ts`
- `git diff -- src/lib/api.test.ts src/lib/collector.test.ts`

## directSlopAndProgrammingPass

I directly applied the `remove-ai-slops` overfit/slop lens and `programming` criteria to the visible diff and tests.

- Scope drift risk: the current user task is assessment-only and product-file edits are not authorized, but the worktree contains product diffs in `src/components/Dashboard.tsx`, API auth, collector logic, and tests. I did not edit or revert them.
- Missing report coverage: no artifact shows an independent code-review pass covering overfit/slop, tautological tests, implementation-mirroring tests, or programming criteria.
- Test gap in changed auth boundary: `src/lib/api.test.ts` adds the local-development allow path but does not add adversarial/negative coverage for `allowLocalDevelopment: true` with a non-local host. This is a boundary behavior and should not be approved from the positive path alone.
- Implementation concern: `isLocalHost()` in `src/lib/api.ts` splits host on `:`, so an IPv6 literal such as `[::1]` will not match the later `"[::1]"` comparison. This is small, but it shows the host parsing path is under-specified by tests.

## smallestProposedFix

No product edit is authorized in this pass. If authorized later, the smallest fix is:

1. Allow vertical document flow on small/tablet breakpoints: change global `overflow: hidden` to horizontal-only clipping, and make dashboard root/main/content use natural height and visible/auto vertical overflow for `xs` through `md`; keep the fixed app-shell constraints only for desktop.
2. Give the table a real visible vertical area on 390/768 and a clear horizontal-scroll affordance, or switch narrow widths to a row/card representation so Korean titles and key columns are readable.
3. Remove `whiteSpace: "nowrap"`/single-line ellipsis from key TOP 3 announcement links; allow at least natural multi-line wrapping for the title content.
4. Loosen tight number typography line-height if the measurement-reported `scrollH > clientH` on summary counts becomes visible clipping in further captures.

## exactEvidenceGaps

- Missing original executor packet: no explicit original brief, success criteria, changed-files list, full diff artifact, executor evidence report, code-review report, manual QA matrix, and notepad path were provided together as a complete gate input.
- Missing C-member report: `.omo/teams/team-0622e524/artifacts/cjk-visual/` has no markdown report; only fresh screenshots and JSON measurements.
- Missing slop/programming coverage: artifact search found no report text for `remove-ai-slops`, overfit/slop, tautological tests, implementation-mirroring tests, scope drift, or `programming` review criteria.
- Tests/build not rerun by this gate: I relied on existing `verification-hygiene/report.md` for build/test/lint evidence because the requested pass was read-only visual assessment and the visual blockers already reject completion.
