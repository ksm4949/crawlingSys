# CJK Visual Report - current state

Member: C `cjk-visual`
Scope: Korean/CJK visual precision, clipping, wrapping, chips/buttons, and information density from `docs/UX_QA_루브릭.md`
Mode: assessment only; no product-file edits made

## Verdict

FAIL.

The browser screenshots render Korean glyphs correctly, with no visible tofu in inspected regions. The current UI still fails the CJK visual rubric because key Korean content is clipped, unreachable, or over-truncated at the required dashboard densities.

## Evidence packet

Fresh CJK evidence:

- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/mobile-390-after-wheel.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/tablet-768-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/desktop-1440-home.png`
- `.omo/teams/team-0622e524/artifacts/cjk-visual/fresh-20260701075546/cjk-measurements.json`

Independent focused reviewer:

- `.omo/evidence/cjk-visual-pass-b-gate-review.md` returned `REJECT`.

Peer corroboration from `responsive-access`:

- `.omo/teams/team-0622e524/artifacts/responsive-access/mobile-390-current.png`
- `.omo/teams/team-0622e524/artifacts/responsive-access/tablet-768-current.png`
- `.omo/teams/team-0622e524/artifacts/responsive-access/responsive-access-report.md`

## Findings

### 1. 390px mobile content is unreachable

Status: BLOCKER.

In `mobile-390-home.png`, the screen reaches only the top of `사업공고 목록` and `마감 임박 TOP 3`. In `mobile-390-after-wheel.png`, the viewport is visually unchanged after wheel input.

Measurement evidence from `cjk-measurements.json`:

- Before wheel: `scrollY=0`, `docH=844`, `bodyH=844`, `innerH=844`
- After wheel: `scrollY=0`, `docH=844`, `bodyH=844`, `innerH=844`
- Table container: `x=13 y=811 w=364 h=0`, `scrollH=699`
- Lower region stack: `y=1043 h=0`

Rubric impact: fails the CJK/readability expectation because major Korean table content and lower dashboard information cannot be reached or visually inspected at 390px.

### 2. 768px tablet clips table and lower panels

Status: BLOCKER.

In `tablet-768-home.png`, the `사업공고 목록` table shows only a shallow slice of the first row, with right-side columns cut off at the viewport edge. Lower panels such as `관심 키워드` are not fully visible.

Measurement evidence:

- Table container: `x=13 y=670 w=742 h=83`
- Table overflow: `scrollW=900`, `clientW=742`, `scrollH=699`, `clientH=83`
- Region stack: `y=1062 h=0`

Rubric impact: fails tablet visual precision and information density because Korean table text and chips are clipped by fixed-height constraints rather than being presented in a usable scroll area.

### 3. Desktop CJK titles are over-truncated in the TOP 3 panel

Status: REVISE.

In `desktop-1440-home.png`, `마감 임박 TOP 3` titles are reduced to short fragments such as `[LG CNS] 2026년도 상생...`.

Measurement evidence:

- TOP 3 link widths: `clientW=168`
- Actual text widths: `scrollW=448`, `441`, and `498`
- CSS behavior: `whiteSpace=nowrap`, `textOverflow=ellipsis`, `overflow=hidden`

Rubric impact: visible Korean glyphs are clean, but key announcement titles lose too much semantic content. This is not as severe as the mobile/tablet reachability blockers, but it should not pass the "no key information clipping" criterion.

### 4. Root cause is fixed-height overflow locking

Relevant source locations:

- `src/components/Dashboard.tsx:274` root shell uses `height: "100vh"` and `overflow: "hidden"`
- `src/components/Dashboard.tsx:363` main wrapper uses `height: "100vh"` and `overflow: "hidden"`
- `src/components/Dashboard.tsx:437` content wrapper uses `height: "calc(100vh - 64px)"`
- `src/components/Dashboard.tsx:438` content wrapper uses `overflow: "hidden"`
- `src/components/Dashboard.tsx:575` table container is the only intended table scroller
- `src/components/Dashboard.tsx:580` table has `minWidth: 900`
- `src/components/Dashboard.tsx:740` TOP 3 links use hidden overflow
- `src/components/Dashboard.tsx:741` TOP 3 links use ellipsis
- `src/components/Dashboard.tsx:742` TOP 3 links force `whiteSpace: "nowrap"`

## PASS/FAIL by rubric slice

| Rubric slice | Verdict | Evidence |
| --- | --- | --- |
| Korean glyph rendering / tofu | PASS where visible | Browser screenshots show clean Hangul glyphs in visible regions. |
| Mobile CJK reachability at 390px | FAIL | `scrollY` remains 0 after wheel; table has `h=0` with 699px content. |
| Tablet CJK clipping at 768px | FAIL | Table is 900px wide inside 742px visible container and only 83px tall. |
| Chips/buttons | REVISE | Visible summary cards and filter buttons are readable; table chips/lower chips are clipped or unreachable on small viewports. |
| Information density | FAIL | Fixed dashboard density hides content instead of allowing usable vertical flow on mobile/tablet. |
| Key Korean title visibility | REVISE | Desktop TOP 3 links are single-line ellipsized to fragments. |

## Smallest proposed fix

Do not broaden this into collector/API work or a dashboard refactor. A minimal implementation pass should target only responsive overflow and CJK title wrapping:

1. Allow vertical page flow on mobile/tablet by changing the dashboard root/main/content wrappers from fixed `100vh` + `overflow: hidden` to natural height/visible overflow below the desktop breakpoint.
2. Keep the fixed dashboard shell only on desktop where the dense internal-scroller layout has enough space.
3. Preserve table horizontal scroll if `minWidth: 900` remains, but ensure the table container has visible vertical height and a clear horizontal overflow affordance on 390px and 768px.
4. Change `마감 임박 TOP 3` links from one-line ellipsis to a two-line Korean-safe treatment, such as normal wrapping with `wordBreak: "keep-all"` plus a two-line clamp.

## Notes

- No product files were edited in this assessment.
- `git status` already showed modified product files before this report was written; they were not changed by this CJK assessment.
- The configured leader id `team-0622e524` was not messageable through `codex_app.send_message_to_thread`, so updates were sent to the delegation source thread.
