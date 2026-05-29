# TECH_DEBT.md

## Active Debt

| ID | Related blocker or area | Debt | Recovery path |
|---|---|---|---|
| TD-001 | Build Level 4 Codex VM environment | Current repository can be edited on the host, but the standard harness requires Codex App SSH remote into `deskloop-dev`. | Complete the human-owned VM setup in `BLOCKERS.md`, clone the repo inside `~/work/deskloop-core`, and run the isolated gates there. |
| TD-002 | Enable Codex automated real integrations | Sandbox broker is documented and guarded, but no real broker service is provisioned. | Provision `deskloop-broker`, keep direct secrets outside the repo, and run `docker compose -f docker-compose.codex.yml run --rm codex-sandbox`. |
| TD-003 | Local observability stack adoption | The stack definition exists, but app telemetry remains mock-first and e2e-driven until real service boundaries are added. | Add OpenTelemetry client emission when a backend or broker process exists. Keep browser-only MVP telemetry file-backed. |

## Cleanup Loop

Run:

```bash
npm run check:quality-drift
```

Open a small follow-up PR whenever this gate finds stale active plans, missing domain tests, oversized files, unreferenced core docs, or blocker entries without debt records.
