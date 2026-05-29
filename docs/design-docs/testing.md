# testing.md

## Fast Acceptance Gate

Run this inside the `deskloop-dev` Linux VM:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

This runs:

1. `npm run lint`
2. `npm run check:architecture`
3. `npm run typecheck`
4. `npm run test:unit`

## Full UI Gate

Run this before claiming UI/browser work, demo readiness, or release readiness:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-e2e
```

This runs the fast gate plus `npm run e2e:smoke`.
The full gate also runs UI legibility artifact checks and the local
observability artifact gate.

## Sandbox Integration Gate

Run this only after the sandbox broker boundary is configured:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-sandbox
```

This runs the fast gate and checks that Codex sees only broker configuration,
not direct Slack, SwitchBot, HealthKit, OpenAI, Supabase, cloud, or camera
secrets. It also checks that official-doc review records are present and recent.

## Integration Docs Gate

Run this before changing SwitchBot, HealthKit, webcam posture, Slack, or sandbox
broker code:

```bash
ENABLE_REAL_INTEGRATION_SANDBOX=true npm run check:integration-docs
```

The gate requires current review records under `docs/references/integration-doc-reviews/`.
The default maximum age is 14 days. Override for a specific run with
`INTEGRATION_DOC_MAX_AGE_DAYS`.

## Browser Check

Start the app inside the VM:

```bash
npm run dev
```

Check:

- Dashboard renders
- Agent Run Trace is visible
- Recommendation is visible
- Slack Draft Preview can be copied
- Feedback buttons respond
- Privacy page opens

## Harness Observability Gate

Run this after `npm run e2e:observability` or as part of the full gate:

```bash
npm run verify:observability
```

It checks that the dashboard, Slack draft, feedback, and privacy journeys are
present in `test-results/observability/latest.json` and that console/page
errors are zero.

For the optional local stack:

```bash
docker compose -f docker-compose.observability.yml up -d
npm run query:observability -- logs
npm run query:observability -- metrics
npm run query:observability -- traces
npm run query:observability -- journey
```

The stack is local and ephemeral. Do not send production telemetry or secrets to it.

## Native Fallback

Use this only when Docker is unavailable inside the VM:

```bash
npm ci
npm run verify:fast
```
