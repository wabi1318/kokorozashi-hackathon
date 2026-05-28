# TASKS.md

Pick the highest-priority incomplete task. Keep changes scoped and run fast isolated verification:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

Run full UI verification when browser behavior changed:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-e2e
```

| ID | Status | Task | Acceptance |
|---|---|---|---|
| 001 | Done | Bootstrap Vite React app and verification scripts | `package.json`, configs, and fast/full verify commands exist |
| 002 | Done | Add domain types and scoring | unit tests cover scoring and removed meeting fields |
| 003 | Done | Add mock providers and deterministic agent run | dashboard can load without secrets |
| 004 | Done | Add MVP dashboard UI | dashboard shows score, trace, recommendation, Slack draft, feedback |
| 005 | Done | Add privacy page | privacy page states non-medical, non-monitoring, no camera upload |
| 006 | Done | Add Playwright smoke test | e2e checks dashboard and privacy route |
| 007 | Pending | Build Level 4 Codex VM environment | `codex-host` can open `~/work/deskloop-core` on `deskloop-vm` through Codex App SSH remote and run isolated verify |
| 008 | Pending | Improve visual polish after browser review | no overlapping text on desktop and mobile |
| 009 | Pending | Add OpenAI Responses API provider behind mock-safe boundary | blocked until API key policy is approved |
| 010 | Pending | Add SwitchBot sandbox broker provider | official SwitchBot docs review is current; reads allowlisted sandbox sensor through broker; no direct token access |
| 011 | Pending | Add Slack sandbox broker post flow | official Slack docs review is current; posts only to allowlisted sandbox channel through broker |
| 012 | Done | Add real-integration sandbox guardrails | provider contracts, broker policy checks, docs, and `verify:sandbox` exist |
| 013 | Done | Add official integration docs gate | `verify:sandbox` checks current official-doc review records |
| 014 | Pending | Add HealthKit minimized snapshot bridge | official HealthKit docs review is current; raw health exports stay outside Codex |
| 015 | Pending | Add browser-local posture provider | official getUserMedia docs review is current; raw frames are not stored or uploaded |
| 016 | Done | Add strict harness engineering gates | CI, UI artifacts, observability docs, quality checks, review loop, and worktree env support exist |
| 017 | Pending | Run harness garbage collection | `npm run check:quality-drift` passes and stale plans/debt are resolved |
