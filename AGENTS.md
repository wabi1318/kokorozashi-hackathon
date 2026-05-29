# AGENTS.md - DeskLoop Agent

## Read First

Read these before editing:

- `docs/design-docs/index.md`
- `docs/product-specs/index.md`
- `docs/references/index.md`
- `docs/DESIGN.md`
- `docs/SECURITY.md`
- `docs/exec-plans/tech-debt-tracker.md`
- `TASKS.md`
- `BLOCKERS.md`

## Product Goal

DeskLoop Agent rebuilds focus, collaboration, recovery, and boundary loops for full remote workers.

It is not:

- a medical diagnostic tool
- a stress diagnosis tool
- an employee monitoring tool
- a manager-facing productivity dashboard

## Engineering Rules

- Use TypeScript strict mode.
- Do not use `any`.
- Keep scoring and recommendations as pure functions.
- Keep real integrations behind provider interfaces.
- Default to mock providers and demo mode.
- Use the sandbox broker for Codex-automated real integrations.
- Before changing SwitchBot, HealthKit, webcam posture, Slack, or sandbox broker code, inspect the latest official docs listed in `docs/references/integration-docs.md` and refresh the matching file under `docs/references/integration-doc-reviews/`.
- Never call real Slack, SwitchBot, HealthKit, webcam, OpenAI, Supabase, cloud, or personal APIs directly from app code or tests.
- Run fast isolated verification before claiming non-UI completion:
  `docker compose -f docker-compose.codex.yml run --rm codex-dev`.
- Run full isolated verification before claiming UI/browser/demo completion:
  `docker compose -f docker-compose.codex.yml run --rm codex-e2e`.
- After the baseline commit, do not work directly on `develop`; use a
  `feature/*` branch or isolated worktree for each task.

## Privacy Rules

- Do not store or upload camera frames.
- Do not include health, posture, CO2, or productivity scores in Slack drafts.
- Do not commit secrets.
- Do not print secrets to logs.
- Do not forward secrets through MCP, `.codex/`, or container env.
- Do not read or modify `.env.hardware.local`.
- Do not expose direct real tokens to Codex. Use broker URLs and allowlists only.

## Stop Conditions

Update `BLOCKERS.md` and stop when work needs:

- real Slack token
- SwitchBot token or secret
- HealthKit permission
- camera permission
- missing sandbox broker boundary for a requested real integration
- missing or stale official-doc review for a requested real integration
- production Slack destinations or non-sandbox device control
- OpenAI API key
- network access that is not explicitly approved
- broader host file access
- `sudo`
- host folder mounts
