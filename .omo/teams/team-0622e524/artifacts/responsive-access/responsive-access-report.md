# responsive-access current-state report

Team: ux-qa-rubric
Member: A / responsive-access
Scope: docs/UX_QA_루브릭.md mobile/tablet scroll accessibility, viewport-height locks, overflow-hidden layout constraints, table width behavior.
Mode: assessment only; no product files edited.
Base URL: http://127.0.0.1:3000/
Captured at: 2026-07-01T07:56:08.824Z

## Verdict

Overall: **FAIL / RED**

| 390px mobile | **FAIL** | Document scroll is locked (scrollHeight=844, clientHeight=844, wheelMovedDocument=false). `검색 필터` and `사업공고 목록` cards are clipped by hidden overflow; `지역별 공고 현황` is below the viewport at y=903; `관심 키워드` is not reachable. | Horizontal table scroll works programmatically: 364px viewport over 900px table, scrollLeft 0 -> 536. |
| 768px tablet | **FAIL** | Document scroll is locked (scrollHeight=1024, clientHeight=1024, wheelMovedDocument=false). `지역별 공고 현황` is visible, but the lower `관심 키워드` panel is clipped at the bottom with no page scroll escape. | Horizontal table scroll works programmatically: 742px viewport over 900px table, scrollLeft 0 -> 158. |
| 1440px desktop | **PASS for reachability** | All assigned dashboard sections are visible in the 900px-high viewport. The fixed app-shell layout does not hide responsive-access scope content at this size. | No horizontal table scroll required: width=938, scrollWidth=938. |

## Evidence files

- JSON metrics: `responsive-access-current-state.json`
- 390px screenshots: `mobile-390-current.png`, `mobile-390-after-wheel.png`, `mobile-390-table-scroll-right.png`
- 768px screenshots: `tablet-768-current.png`, `tablet-768-after-wheel.png`, `tablet-768-table-scroll-right.png`
- 1440px screenshots: `desktop-1440-current.png`, `desktop-1440-after-wheel.png`, `desktop-1440-table-scroll-right.png`

## Root cause

- `src/app/globals.css`: `html, body` set `height: 100%` and `overflow: hidden`, so the document cannot scroll on small viewports.
- `src/components/Dashboard.tsx`: the root app shell and main/content wrappers use `height: 100vh`, `height: calc(100vh - 64px)`, and nested `overflow: hidden`. On `xs/sm`, stacked dashboard sections exceed the viewport but are clipped instead of becoming page content.
- The narrow table itself has an internal horizontal scroll container, so table width behavior is not the primary blocker. The blocker is vertical reachability of the surrounding cards/sections.

## Smallest proposed patch scope (not applied)

1. In `src/app/globals.css`, stop globally blocking vertical page scroll. Keep horizontal clipping only: replace `overflow: hidden` with `overflow-x: hidden` and let vertical overflow escape.
2. In `src/components/Dashboard.tsx`, keep the fixed-height app shell for desktop, but make small/tablet breakpoints use natural document flow:
   - root: `minHeight: "100dvh"`, `height: { xs: "auto", lg: "100vh" }`, `overflow: { xs: "visible", lg: "hidden" }`
   - main/content wrappers: same breakpoint split for `height` and `overflow`; keep `calc(100vh - 64px)` only where the desktop shell is intended.
   - right-column stack/cards: avoid `height: "100%"` + `overflow: hidden` on `xs/md`; apply those constraints only at desktop widths where the side column is actually fixed in the grid.
3. Preserve `TableContainer overflow: auto` and `Table minWidth: 900`; optionally add a subtle mobile helper/edge affordance only if leader wants explicit horizontal-scroll affordance beyond native touch scroll.

## Notes

- API data was empty during capture (0 announcements), so row-density behavior with real rows is outside this evidence set and should be covered by dashboard-flows/data verification.
- Dev-server HMR WebSocket warnings appeared in console during headless capture, but the page rendered and API requests returned HTTP 200. This does not change the responsive-access verdict.
