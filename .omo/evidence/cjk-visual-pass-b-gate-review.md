# CJK Visual Pass B Gate Review

recommendation: REJECT
visualVerdict: FAIL
mode: read-only assessment; no product-file edits made

## originalIntent

Assess the current-state Korean/CJK visual precision of the Next dashboard against `docs/UX_QA_루브릭.md`, focused on clipping, wrapping, chips/buttons, and information density. The leader requested assessment only, with no product-file edits.

## desiredOutcome

The current rendered dashboard should satisfy the rubric's visual/access criteria:

- At 390px, all major sections are reachable by page or intended internal scroll.
- At 768px, the table and panels are not clipped, or they provide a clear usable overflow affordance.
- Korean/CJK text renders without tofu, mojibake, clipped labels, or harmful truncation of key information.
- Chips/buttons/links remain readable at dashboard density.

## userOutcomeReview

The shipped current-state screenshots do not satisfy the desired outcome. Korean glyphs themselves render correctly in the browser screenshots, so this is not a font/tofu failure. The failure is layout-driven: mobile and tablet content is inaccessible or clipped, and desktop CJK titles are truncated to fragments.

## checkedArtifactPaths

- `docs/UX_QA_루브릭.md`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-after-wheel.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/tablet-768-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/desktop-1440-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/cjk-measurements.json`
- `.omo/teams/team-0622e524/artifacts/leader-summary.md`
- `.omo/teams/team-0622e524/artifacts/responsive-access/responsive-access-report.md`
- `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-flows-report.md`
- `.omo/teams/team-0622e524/artifacts/verification-hygiene/report.md`
- `.omo/ulw-loop/notepads/ux-qa-rubric-team-ulw.md`
- `src/app/globals.css`
- `src/components/Dashboard.tsx`
- `git diff -- src/components/Dashboard.tsx`
- `git diff -- src/app/api/collections/run/route.ts src/lib/api.test.ts src/lib/api.ts src/lib/collector.test.ts src/lib/collector.ts src/lib/smartFactoryCollector.ts`

## blockers

1. Mobile 390px content is not reachable.
   - Measurements: `scrollY` remains `0`; `docH`, `bodyH`, and `innerH` are all `844` before and after wheel.
   - Pixel evidence: `mobile-390-home.png` and `mobile-390-after-wheel.png` have identical SHA-256 hash `CC6E754D24A556FB52352D451A4BEAC74EE293664E74F71058B509B15493E3E2`.
   - Measurement: table container rect is `x=13 y=811 w=364 h=0`, with `scrollH=699`; region panel rect is `y=1043 h=0`.
   - Visual effect: the screen stops around `사업공고 목록` / `마감 임박 TOP 3`; lower table rows and lower panels cannot be inspected or used.

2. Tablet 768px table and lower panels are clipped.
   - Measurement: table container rect is `x=13 y=670 w=742 h=83`, with `scrollW=900` and `scrollH=699`.
   - Visual effect: only a shallow slice of the first table row is visible, and right-side columns are cut at the viewport edge. The available screenshot does not show a clear horizontal-scroll affordance.
   - Measurement: region stack is below the viewport with `y=1062 h=0`, so lower side content remains clipped by the fixed-height layout.

3. Desktop 1440px CJK title links are over-truncated.
   - Measurements for `마감 임박 TOP 3` links: each link has `clientW=168`, while `scrollW` is `448`, `441`, and `498`; CSS is `whiteSpace=nowrap`, `textOverflow=ellipsis`, `overflow=hidden`.
   - Visual effect: key Korean titles become short fragments such as `[LG CNS] 2026년도 상생...`, which fails the rubric's "주요 정보 clipping 없음" expectation.

4. Source confirms the layout root cause.
   - `src/app/globals.css:5-10`: `html, body` use `height: 100%` and `overflow: hidden`.
   - `src/components/Dashboard.tsx:273-274`: root shell uses `height: "100vh"` and `overflow: "hidden"`.
   - `src/components/Dashboard.tsx:363-438`: main/content wrappers use `height: "100vh"`, `height: "calc(100vh - 64px)"`, and `overflow: "hidden"`.
   - `src/components/Dashboard.tsx:575-580`: table keeps `minWidth: 900`, requiring horizontal overflow on narrow viewports.
   - `src/components/Dashboard.tsx:737-743`: TOP 3 links force single-line ellipsis.

5. Gate-evidence and slop coverage are incomplete.
   - No code review report was provided or found that explicitly covers the required `remove-ai-slops` overfit/slop criteria and `programming` skill checks.
   - Direct slop/programming pass found a touched source file, `src/components/Dashboard.tsx`, at 798 pure LOC, exceeding the 250 pure-LOC programming ceiling. This is a maintenance risk, although no product refactor is authorized in this assessment-only task.

## evidenceTrace

| Area | Evidence | Result |
| --- | --- | --- |
| Rubric mobile access | `docs/UX_QA_루브릭.md` requires no inaccessible area at 390px | FAIL |
| Mobile wheel | `cjk-measurements.json`: `scrollY=0`, `docH=844`, `innerH=844`; paired PNG hashes identical | FAIL |
| Mobile table | `cjk-measurements.json`: table container `y=811 h=0 scrollH=699` | FAIL |
| Tablet table | `tablet-768-home.png`; JSON `w=742 h=83 scrollW=900 scrollH=699` | FAIL |
| Desktop CJK titles | `desktop-1440-home.png`; JSON link `clientW=168`, `scrollW=441-498`, `nowrap` ellipsis | FAIL |
| Glyph quality | Direct PNG inspection shows Korean glyphs render, no tofu visible in inspected areas | PASS for font rendering only |
| Chips/buttons | Summary cards and filter buttons are legible where visible; lower chip panels are clipped/unreachable in small viewports | REVISE/FAIL by viewport |

## smallestProposedFix

Keep the fix scoped to layout and CJK wrapping:

1. In `src/app/globals.css`, allow vertical document scroll. Replace global `overflow: hidden` with horizontal-only clipping, e.g. `overflow-x: hidden`.
2. In `src/components/Dashboard.tsx`, keep the fixed-height app shell only at desktop breakpoints. On mobile/tablet, set the root/main/content wrappers to natural flow, for example `height: { xs: "auto", lg: "100vh" }`, `minHeight: "100dvh"`, and `overflow: { xs: "visible", lg: "hidden" }`.
3. Remove small/tablet `height: "100%"` + `overflow: "hidden"` constraints from stacked side panels; apply those only where the fixed desktop grid is intentional.
4. Preserve the table's horizontal scroll, but ensure its container has usable vertical height and a visible affordance on 390/768 if `minWidth: 900` remains.
5. For `마감 임박 TOP 3`, replace single-line `nowrap` ellipsis with a two-line Korean-safe clamp/wrap, e.g. normal whitespace, `wordBreak: "keep-all"`, and a two-line clamp. This preserves density while exposing meaningful title text.

Do not broaden this patch into collector/API behavior or unrelated dashboard refactors unless a separate implementation task authorizes it.

## exactEvidenceGaps

- No product fix was authorized, so there are no post-fix fresh screenshots.
- No independent code review report with explicit `remove-ai-slops` and `programming` coverage was present in the supplied artifacts.
- The existing verification-hygiene report was inspected only as secondary evidence; build/test/lint were not re-run in this read-only visual pass.
- CJK line-break inspection is limited to visible screenshot regions. Hidden mobile/tablet content cannot be visually assessed because the page is clipped.
- No separate CJK visual narrative report existed under `.omo/teams/team-0622e524/artifacts/cjk-visual/`; this artifact supplies that pass-B verdict.
