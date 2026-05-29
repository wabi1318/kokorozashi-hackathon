# DESIGN.md

## Canonical Specs

- `docs/design-docs/index.md`
- `docs/product-specs/index.md`
- `docs/references/index.md`
- `docs/product-specs/deskloop-agent-requirements.md`
- `docs/product-specs/agent-spec.md`
- `docs/product-specs/slack-integration.md`
- `docs/product-specs/mvp-roadmap.md`
- `docs/design-docs/real-integration-sandbox.md`
- `docs/references/integration-docs.md`
- `docs/references/kokorozashi-championship-2026.md`

## Product Definition

DeskLoop Agent helps full remote workers rebuild focus, collaboration, recovery, and boundary loops. It observes mock environment, health, posture, work, and collaboration snapshots, then recommends one small action.

## MVP Surfaces

- Dashboard
- Agent Run Trace
- Recommendation Card
- Slack Draft Preview + Copy
- Feedback
- Privacy page

## MVP Data

- Environment: CO2, temperature, humidity
- Health: steps, standing, sleep
- Posture: sitting, forward head, leaning counters
- Work context: continuous focus time, skipped break time, blocked task count, pending reviews, progress shared, Slack consulted, planned end time
- Collaboration: DeskLoop-posted review, help, progress, and end-of-day actions

## Bottlenecks

- `environment_load`
- `recovery_debt`
- `posture_fixation`
- `focus_fatigue`
- `collaboration_stall`
- `boundary_drift`

## Non-goals

- Meeting management
- Calendar analysis
- Medical diagnosis
- Employee monitoring
- Manager-facing individual productivity score
