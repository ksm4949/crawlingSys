# Dashboard Flows QA Report

Captured: 2026-07-01T07:56:59.058Z
Surface: `http://localhost:3000`
Scope: search, status filter, pagination, detail-link, and API-to-screen consistency from `docs/UX_QA_루브릭.md`.

## Verdict

PASS. No blocker found in the assigned dashboard-flow scope.

## Evidence

- JSON evidence: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-flows-evidence.json`
- Initial dashboard screenshot: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-1440-initial.png`
- Search result screenshot: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-search-result.png`
- Search + OPEN filter screenshot: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-search-open-filter.png`
- Pagination page 2 screenshot: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-pagination-page2.png`
- Repro harness: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-flow-check.js`

## PASS/FAIL Matrix

| Rubric flow | Result | Observed evidence |
| --- | --- | --- |
| Search | PASS | Keyword `대구` returned 3 API items and screen showed `총 3건`, pagination `1-3 / 3`, matching first-page titles. |
| Status filter | PASS | Keyword `대구` + `접수중` returned 2 API items and screen showed `총 2건`, pagination `1-2 / 2`; all visible statuses were `접수중`. |
| Pagination | PASS | Initial 59 API items showed `1-10 / 59`; next page moved to `11-20 / 59` and visible titles matched API items 11-20. |
| Detail link | PASS | First row link had `target="_blank"` and a valid `https://www.smart-factory.kr/...` detail URL. |
| API-to-screen count consistency | PASS | `/api/announcements` returned 59 items; screen showed `총 59건` and `1-10 / 59`. Summary API counts OPEN 47, UPCOMING 3, CLOSED 9 matched visible summary cards for checked values. |
| Runtime stability | PASS | No browser console warnings/errors, no page errors, no failed requests, no non-OK local responses. |

## Notes

- Product files were not edited.
- No smallest fix is proposed because this slice has no blocker in current-state evidence.
- Peer reconciliation: `responsive-access-current-state.json` recorded 0 announcements on `http://127.0.0.1:3000/` at `2026-07-01T07:56:08.824Z`. I rechecked both `http://127.0.0.1:3000/api/announcements` and `http://localhost:3000/api/announcements` after receiving the peer finding; both returned 59 items. This does not reproduce as a host-specific API/display inconsistency, so I treat it as a responsive-capture timing/wait-condition caveat.
