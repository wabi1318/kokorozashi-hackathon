# Core Beliefs

## Agent-First Repository

- `AGENTS.md` is a map, not the encyclopedia.
- Version-controlled docs are the system of record for product, design,
  security, privacy, reliability, and verification decisions.
- A task that cannot be understood from repo-local files is not legible enough
  for Codex to execute safely.
- Repeated review feedback should become either documentation or a custom check.

## DeskLoop Product Boundaries

- DeskLoop is a self-management agent for the person doing the work.
- DeskLoop must not become a medical diagnosis product, a stress diagnosis
  product, an employee monitoring product, or a manager-facing productivity
  dashboard.
- Health, posture, CO2, and productivity details stay out of Slack drafts.
- Camera frames must not be stored or uploaded.

## Harness Engineering Defaults

- Prefer small, indexed docs over large instruction blobs.
- Prefer mock-first providers and deterministic local verification.
- Keep real integrations behind provider interfaces and the sandbox broker.
- Make UI, logs, metrics, traces, and generated artifacts inspectable by Codex.
- Enforce architecture and knowledge-store invariants with scripts in CI.

## Escalation Rule

If a task needs real credentials, production Slack destinations, device control,
camera permission, unapproved network access, broader host access, or `sudo`,
update `BLOCKERS.md` and stop.
