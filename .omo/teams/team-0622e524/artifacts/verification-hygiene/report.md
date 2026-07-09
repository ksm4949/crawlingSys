# Verification Hygiene Report

Scope: docs/UX_QA_루브릭.md build/lint/test hygiene criterion.
Mode: assessment only; no product files edited.

## Rubric Result

| Check | Command | Result | Evidence |
| --- | --- | --- | --- |
| Production build | `npm run build` | PASS | Next.js 16.2.9 build compiled successfully, TypeScript completed, and 6 static pages generated. |
| Unit tests | `npm run test` | PASS | Vitest ran 10 test files / 28 tests; all passed. |
| Default lint | `npm run lint` | FAIL | ESLint reported 413 problems: 301 errors and 112 warnings. Observed failures are under `.worktrees/mvp-docs-alignment/.next/...`, not app source. |
| App-source lint | `npx eslint src eslint.config.mjs vitest.config.ts` | PASS | Exit code 0 with no output. |
| Lint with generated/worktree exclusions | `npx eslint . --ignore-pattern '.worktrees/**' --ignore-pattern '.next/**' --ignore-pattern '.omo/**' --ignore-pattern '.playwright-cli/**'` | PASS | Exit code 0 with no output. |

## PASS/FAIL Against UX QA Rubric

Rubric row: "빌드/검증 위생" requires `npm run build` to pass and lint/test failure sources to be separated from generated/worktree files.

Result: PARTIAL PASS.

- PASS: `npm run build` passes, so the rubric's build blocker is not present.
- PASS: tests pass.
- FAIL: the repository's default `npm run lint` is not stable because `eslint .` traverses `.worktrees/mvp-docs-alignment/.next/...` generated files.
- PASS: source separation is proven. App source and config lint pass; lint also passes when generated/worktree/artifact directories are excluded.

## Lint Failure Source

The default lint failure is generated/worktree noise:

- `.worktrees/mvp-docs-alignment/.next/dev/server/chunks/...`
- `.worktrees/mvp-docs-alignment/.next/dev/static/chunks/...`
- `.worktrees/mvp-docs-alignment/.next/server/chunks/...`

Representative errors include missing plugin rules embedded in generated bundles and framework-generated code patterns:

- `Definition for rule '@typescript-eslint/no-extra-semi' was not found`
- `Definition for rule '@typescript-eslint/no-unused-vars' was not found`
- `Definition for rule '@typescript-eslint/naming-convention' was not found`
- `Definition for rule 'mui/consistent-production-guard' was not found`
- `@next/next/no-assign-module-variable`
- `react-hooks/rules-of-hooks`
- `react/no-find-dom-node`

These paths are not application source. The same lint rules report no problems when run against `src`, `eslint.config.mjs`, and `vitest.config.ts`.

## Worktree/Artifact Hygiene Observation

`.gitignore` already contains:

- `.next-dev*.log`
- `.playwright-cli/`
- `.worktrees/`

But ESLint flat config does not currently declare global ignores; `eslint .` does not rely on these `.gitignore` entries for this run. Current `eslint.config.mjs` only exports Next core-web-vitals:

```js
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [...nextVitals];

export default eslintConfig;
```

## Smallest Proposed Fix

Add an initial global ignore object to `eslint.config.mjs` so the existing `npm run lint` command remains unchanged but excludes generated and team/worktree artifacts:

```js
import nextVitals from "eslint-config-next/core-web-vitals";

const eslintConfig = [
  {
    ignores: [
      ".next/**",
      ".worktrees/**",
      ".omo/**",
      ".playwright-cli/**",
      "output/**",
    ],
  },
  ...nextVitals,
];

export default eslintConfig;
```

This is the smallest blocker fix because it changes only lint scope, keeps `package.json` scripts intact, and does not weaken any app-source rule.

## Repeatable Commands

Current status:

```bash
npm run build
npm run test
npm run lint
```

Source-separation diagnostics:

```bash
npx eslint src eslint.config.mjs vitest.config.ts
npx eslint . --ignore-pattern '.worktrees/**' --ignore-pattern '.next/**' --ignore-pattern '.omo/**' --ignore-pattern '.playwright-cli/**'
```
