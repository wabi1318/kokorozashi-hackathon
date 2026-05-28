# Codex App Settings

`.codex/` is for project-scoped Codex App configuration only.

Standard use is Codex App on the `codex-host` macOS Standard user opening `~/work/deskloop-core` as an SSH remote project on the `deskloop-dev` Linux VM.

Rules:

- Do not store secrets here.
- Do not forward Slack, SwitchBot, HealthKit, OpenAI, or camera credentials through MCP.
- Generate local environments and actions from Codex App settings, then review before committing.
- Keep actions limited to repeatable checks.
- Run these actions in the VM remote project, not in the daily macOS user repo.

Recommended actions:

```text
verify-fast
  docker compose -f docker-compose.codex.yml run --rm codex-dev

verify-full
  docker compose -f docker-compose.codex.yml run --rm codex-e2e

dev
  npm run dev

e2e-smoke
  docker compose -f docker-compose.codex.yml run --rm codex-e2e npm run e2e:smoke

check-architecture
  docker compose -f docker-compose.codex.yml run --rm codex-dev npm run check:architecture
```
