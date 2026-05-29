# DeskLoop Agent

DeskLoop Agent is a mock-first prototype for rebuilding focus, collaboration, recovery, and boundary loops in full remote work.

## Run

Run inside the `deskloop-dev` Linux VM:

```bash
npm ci
npm run dev
```

Open http://localhost:3000.

## Verify

Fast isolated verification:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

Full UI verification:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-e2e
```

Local observability stack:

```bash
docker compose -f docker-compose.observability.yml up -d
npm run verify:observability
```

Native VM fallback only when Docker is unavailable:

```bash
npm ci
npm run verify:fast
```

## Current Mode

- Demo mode only
- Mock providers only
- Slack Draft Preview + Copy only
- No real HealthKit, SwitchBot, Slack post, camera upload, or OpenAI API call

## Real-Integration Sandbox

Codex may automate real integrations only through the sandbox broker described in
`docs/design-docs/real-integration-sandbox.md`. Direct real secrets must not be exposed to
Codex, `.codex/`, MCP config, tests, or container env.

Before changing SwitchBot, HealthKit, webcam posture, Slack, or broker code,
refresh the official-doc review records described in `docs/references/integration-docs.md`.

## Primary Docs

- `docs/design-docs/index.md`
- `docs/product-specs/index.md`
- `docs/references/index.md`
- `docs/references/harness-engineering-compliance.md`
- `docs/product-specs/deskloop-agent-requirements.md`
- `docs/product-specs/agent-spec.md`
- `docs/product-specs/slack-integration.md`
- `docs/product-specs/mvp-roadmap.md`
- `docs/design-docs/real-integration-sandbox.md`
- `docs/references/integration-docs.md`
- `docs/OBSERVABILITY.md`
- `docs/REVIEW_LOOP.md`
- `docs/exec-plans/tech-debt-tracker.md`
- `docs/references/kokorozashi-championship-2026.md`
- `CODEX_DEVELOPMENT_ENVIRONMENT.md`
- `AGENTS.md`
- `CODEX_RUNBOOK.md`
- `docs/`
