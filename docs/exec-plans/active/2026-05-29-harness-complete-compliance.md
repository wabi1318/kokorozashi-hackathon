# Harness Complete Compliance Active Plan

## Goal

Track the remaining work required before this repository may claim strict
Harness Engineering compliance.

## Active Items

| ID | Work | Owner | Exit Criteria |
|---|---|---|---|
| HC-001 | Complete VM / Codex SSH remote setup | human | `codex-dev` and `codex-e2e` pass inside `deskloop-dev` |
| HC-002 | Validate doc-gardening PR permissions | human | manual `doc-gardening.yml` run creates a PR or records artifact fallback |
| HC-003 | Re-run compliance after human-owned evidence is recorded | repo | `npm run check:harness-compliance` passes |

## Repo-Owned Work Completed In This Plan

- Compliance checklist source of truth under `docs/references/`.
- Compliance checker script and npm command.
- Active/completed execution plan artifacts.
- Architecture boundary document tied to `check:architecture`.
- Doc-gardening workflow.
- Worktree and observability checks in harness structure verification.
