# REVIEW_LOOP.md

## Standard Loop

1. Create a `feature/*` branch or worktree for one task.
2. Read `AGENTS.md`, `CODEX_RUNBOOK.md`, `ARCHITECTURE.md`, `TASKS.md`, `BLOCKERS.md`, and relevant `docs/`.
3. Create or update an execution plan under `docs/exec-plans/active/` when the change spans multiple files.
4. Implement the smallest useful change.
5. Run `npm run verify:fast`.
6. For UI work, run `npm run verify:full` and inspect UI artifacts.
7. For runtime behavior, start `docker-compose.observability.yml` and run `npm run verify:observability`.
8. Run a self-review before asking for review.
9. Prepare a PR summary with `npm run prepare:pr-summary` after that script is added to the local command palette or run `node --import tsx scripts/prepare-pr-summary.ts`.
10. Push and create a PR only after explicit human approval.
11. Fix CI failures and review feedback in the same branch.
12. Human approval is required for merge, production posting, real credentials, real devices, camera permission, or release.

## Required PR Notes

- changed files
- commands run
- UI artifacts inspected
- observability checks run
- docs updated
- residual risks
- blockers added or cleared

## Stop Conditions

Stop and update `BLOCKERS.md` when the task needs direct secrets, production Slack destinations, HealthKit permission, camera permission, non-sandbox device control, broader host access, `sudo`, or unapproved network access.
