# ULW Notepad - UX QA Rubric Team Loop

## Bootstrap
- User asked: `$omo:teammode` using `docs/UX_QA_루브릭.md` and `$omo:ulw-loop`.
- Skills selected:
  - `omo:teammode`: requested explicitly; needed for durable team orchestration if thread tools are available.
  - `omo:ulw-loop`: requested explicitly; needed for evidence-bound decomposition and manual QA criteria.
- Tier: HEAVY. Justification: user explicitly requested teammode + ulw-loop coordination against UX QA rubric; this involves multi-surface browser QA and verification orchestration.
- Source rubric: `docs/UX_QA_루브릭.md`.

## Constraints / Unknowns
- Teammode requires `codex_app.create_thread` and `codex_app.send_message_to_thread`; availability is being checked.
- No product-code edits have been requested yet in this turn.

## Success Criteria Draft
1. Convert rubric into concrete ULW goals with observable evidence channels.
2. If team tools are available, initialize team state and member roster matching rubric.
3. If team tools are unavailable, stop honestly with the exact blocker and provide runnable team plan/manual fallback.

## Evidence Ledger
- Rubric read from `docs/UX_QA_루브릭.md`.

## Teammode State
- Team initialized: `.omo/teams/team-0622e524`.
- Members added: A responsive-access, B dashboard-flows, C cjk-visual, D verification-hygiene.
- Next: create Codex threads, set titles, bind thread ids, send member prompts.

## Thread Bindings
- A responsive-access: 019f1caa-052b-7f50-b779-173c7cbe975e / codex://threads/019f1caa-052b-7f50-b779-173c7cbe975e
- B dashboard-flows: 019f1caa-276e-7b20-a0a0-d5fa66ce1385 / codex://threads/019f1caa-276e-7b20-a0a0-d5fa66ce1385
- C cjk-visual: 019f1caa-7740-7ad0-8a3a-13687742e890 / codex://threads/019f1caa-7740-7ad0-8a3a-13687742e890
- D verification-hygiene: 019f1caa-a749-7560-904e-3ba83e3b116d / codex://threads/019f1caa-a749-7560-904e-3ba83e3b116d
- Note: team leader handle is not a messageable Codex thread id; members are reporting via delegation/current leader thread.

## Member Findings
- C cjk-visual interim: Korean glyphs render correctly in browser pixels; mojibake is text-extraction/tool-output, not visible UI. Visible blockers are layout-level: 390px cannot scroll to full content/clips at announcement list; 768px cuts table right side; long Korean titles truncate in narrow single-line cells.

## Scope Steering
- Assessment phase only. No product-code edits authorized yet.
- Members instructed to capture current-state evidence, PASS/FAIL, and smallest proposed fixes before implementation.
