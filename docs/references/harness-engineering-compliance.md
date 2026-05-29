# Harness Engineering Compliance

Source: https://openai.com/index/harness-engineering/

This file is the source of truth for whether this repository may claim strict
Harness Engineering compliance.

Strict compliance claim: no

## Must Requirements

| ID | Requirement | Status | Owner | Verification |
|---|---|---|---|---|
| HE-001 | `AGENTS.md` is a short table of contents, not a full manual | verified | repo | `npm run check:harness-structure` enforces `AGENTS.md` line count and required map links |
| HE-002 | Repository-local docs are the system of record | verified | repo | `docs/design-docs/index.md`, `docs/product-specs/index.md`, `docs/references/index.md`, and `npm run check:docs-knowledge` |
| HE-003 | Docs use indexed `design-docs`, `product-specs`, `references`, `generated`, and `exec-plans` structure | verified | repo | `npm run check:harness-structure` |
| HE-004 | Execution plans are first-class versioned artifacts | verified | repo | `docs/exec-plans/active/2026-05-29-harness-complete-compliance.md` and `docs/exec-plans/completed/2026-05-29-harness-structure-migration.md` |
| HE-005 | Active plans, completed plans, and technical debt are co-located | verified | repo | `docs/exec-plans/README.md`, `docs/exec-plans/tech-debt-tracker.md`, and `npm run check:harness-structure` |
| HE-006 | Architecture boundaries are documented and mechanically enforced | verified | repo | `docs/design-docs/architecture-boundaries.md` and `npm run check:architecture` |
| HE-007 | Custom CI checks validate knowledge structure, architecture, and quality drift | verified | repo | `package.json` `verify:fast` and `.github/workflows/ci.yml` |
| HE-008 | Worktree-specific app environment is generated with isolated ports | verified | repo | `scripts/create-worktree-env.ts` and `npm run check:harness-structure` |
| HE-009 | UI artifacts and observability queries are legible to Codex | verified | repo | `docs/OBSERVABILITY.md`, `scripts/query-observability.ts`, and `npm run verify:observability` |
| HE-010 | Recurring doc-gardening workflow exists | verified | repo | `.github/workflows/doc-gardening.yml` |
| HE-011 | Agent review loop is encoded in repo-local workflow docs | verified | repo | `docs/REVIEW_LOOP.md` and `scripts/prepare-pr-summary.ts` |
| HE-012 | Codex runs from isolated Linux VM / SSH remote, not the daily host user | blocked | human | `docs/exec-plans/tech-debt-tracker.md` TD-001; verify with `docker compose -f docker-compose.codex.yml run --rm codex-dev` inside `deskloop-dev` |
| HE-013 | Full UI/e2e gate passes inside the same Linux VM / SSH remote | blocked | human | `docker compose -f docker-compose.codex.yml run --rm codex-e2e` must be run inside `deskloop-dev` |
| HE-014 | GitHub Actions can create doc-gardening PRs when write permissions are enabled | blocked | human | Trigger `.github/workflows/doc-gardening.yml` with `ENABLE_DOC_GARDENING_PR=true` repository variable and verify PR or artifact output |

## Rules

- Allowed statuses are `verified`, `blocked`, and `out-of-scope`.
- A `verified` row must include a command, file path, workflow path, or concrete evidence.
- Any `blocked` Must row means this repository must not claim strict compliance.
- The phrase `strictly compliant` must not appear in repo docs unless every Must row is `verified`.
