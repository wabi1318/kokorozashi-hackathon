# OBSERVABILITY.md

## Goal

DeskLoop exposes enough local runtime state for Codex to inspect the app without relying on human screenshots or memory.

## UI Legibility

Run the UI legibility gate:

```bash
npm run e2e:observability
npm run check:ui-artifacts
```

The gate writes:

- `test-results/ui-legibility/dashboard.png`
- `test-results/ui-legibility/privacy.png`
- `test-results/ui-legibility/trace.zip`
- `test-results/ui-legibility/latest.json`

Codex must inspect these artifacts before claiming UI completion.

## Browser / Chrome DevTools MCP

For manual browser verification, use the Browser or Chrome DevTools MCP against the local app URL from `.env.worktree` or `http://127.0.0.1:3000`.

Check:

- DOM snapshot contains Dashboard, Agent Run Trace, Recommendation, Slack Draft Preview, Feedback, and Privacy
- screenshot has no overlapping text on desktop and mobile widths
- console errors are empty
- navigation to `/privacy` works

## Local Observability Stack

Start the ephemeral stack inside the VM or worktree:

```bash
docker compose -f docker-compose.observability.yml up -d
```

Services:

- OpenTelemetry Collector on `4317` and `4318`
- Loki on `3100`
- Prometheus on `9090`
- Tempo on `3200`
- Grafana on `3001`

Query through:

```bash
npm run query:observability -- logs
npm run query:observability -- metrics
npm run query:observability -- traces
npm run query:observability -- journey
```

All four query modes are part of the harness contract. If a mode is renamed or
removed, `npm run verify:observability` must fail until the docs and scripts are
updated together.

## Completion Gate

Run:

```bash
npm run verify:observability
```

Required journey spans:

- `dashboard.load`
- `slack.copy.available`
- `feedback.record`
- `privacy.open`

The gate fails if console or page errors were captured.
