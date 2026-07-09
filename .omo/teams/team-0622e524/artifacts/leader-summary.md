# UX QA Rubric Team Leader Summary

Session: team-0622e524
Mode: assessment only; no product files edited by the leader.
Rubric: docs/UX_QA_루브릭.md
Surface: http://localhost:3000
Captured: 2026-07-01

## Overall Verdict

RED / not ready for rubric PASS.

The dashboard-flow behavior passes at desktop width, and build/tests pass. The blockers are responsive reachability, CJK visual clipping caused by the same fixed-height layout, and default lint hygiene.

## Member Results

| Slice | Result | Evidence |
| --- | --- | --- |
| responsive-access | FAIL | 390px and 768px document scroll is locked; key lower panels are clipped or unreachable. Evidence: `.omo/teams/team-0622e524/artifacts/responsive-access/responsive-access-report.md`, `responsive-access-current-state.json`, viewport screenshots. |
| dashboard-flows | PASS | Search, status filter, pagination, detail link, summary counts, and API-to-screen consistency passed at 1440px. Evidence: `.omo/teams/team-0622e524/artifacts/dashboard-flows/dashboard-flows-report.md`, `dashboard-flows-evidence.json`, screenshots, harness. |
| cjk-visual | FAIL | Browser pixels render Korean glyphs correctly, but layout clips/unreaches CJK content on 390px/768px and ellipsizes dense Korean titles. Evidence: `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/`. |
| verification-hygiene | PARTIAL PASS | `npm run build` PASS, `npm run test` PASS, app-source lint PASS, but default `npm run lint` FAILS with 413 generated/worktree problems under `.worktrees/mvp-docs-alignment/.next/...`. Evidence: `.omo/teams/team-0622e524/artifacts/verification-hygiene/report.md`. |

## Key Blockers

1. Responsive scroll lock:
   - `html/body` and Dashboard shell use fixed viewport height plus hidden overflow.
   - 390px: `scrollHeight == clientHeight`, wheel does not move document, region/keyword panels unreachable.
   - 768px: document scroll is still locked; lower right-column content is clipped.

2. CJK visual quality:
   - Korean glyph rendering is visually OK in browser screenshots.
   - The visible failure is layout-driven clipping/truncation, not font/tofu.
   - 390px table container measured as height 0 while containing table content.
   - 768px table/right side content is cut in the available viewport.

3. Lint hygiene:
   - Default lint traverses generated `.worktrees/.../.next` files.
   - App source and config lint clean when scoped or when generated/artifact directories are ignored.

## Smallest Proposed Patch Scope

Do not broaden the fix beyond these until re-tested:

1. `src/app/globals.css`
   - Replace global `overflow: hidden` with vertical-scroll-safe behavior, e.g. keep `overflow-x: hidden` and allow vertical overflow.

2. `src/components/Dashboard.tsx`
   - Keep fixed app-shell behavior only for desktop breakpoints where the two-column dashboard is intentional.
   - On mobile/tablet, use natural document flow:
     - root/main/content: `height: auto` or `minHeight: 100dvh`
     - `overflow: visible` or page-level vertical scroll
     - remove small-screen `height: 100%` + `overflow: hidden` constraints from stacked cards/side panels.
   - Preserve `TableContainer` horizontal scroll and `Table minWidth: 900` unless UX asks for a mobile table redesign.

3. `eslint.config.mjs`
   - Add a flat-config global ignores object for generated/artifact paths:
     - `.next/**`
     - `.worktrees/**`
     - `.omo/**`
     - `.playwright-cli/**`
     - `output/**`

## Re-test Gate After Patch

Run:

```bash
npm run build
npm run test
npm run lint
```

Then repeat browser QA at:

- 390 x 844
- 768 x 1024
- 1440 x 900 or wider

PASS requires:

- page or intended scroll container can reach all dashboard sections on 390px and 768px
- no Korean/CJK clipping, tofu, or hidden critical labels
- dashboard-flow evidence remains green
- default lint no longer traverses generated/worktree artifacts
