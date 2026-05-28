# ARCHITECTURE.md

## Layers

```text
src/ui/
  Vite React UI components.

src/App.tsx
  Client-side route selection for dashboard and privacy page.

src/providers/
  External data boundaries. Initial implementation uses mock providers and shared contracts.

src/integrations/
  Sandbox broker policies for Codex-automated real integrations.

src/domain/
  Types, scoring, bottleneck detection, and recommendation generation.

src/agent/
  Agent Run orchestration. Initial implementation is deterministic and mock-first.

tests/
  Unit tests for domain behavior.

e2e/
  Playwright smoke checks for the user-facing flow.
```

## Logical Architecture

```text
Inputs
  SwitchBot / HealthKit / Browser Posture / Work Context / DeskLoop Collaboration Activity
    -> Provider Layer
    -> Sandbox Broker for real integration automation
    -> Domain Layer
    -> Agent Orchestrator
    -> Action Layer
    -> UI
```

```mermaid
flowchart TD
  UI[Vite React UI] --> Agent[Agent Orchestrator]
  Agent --> Scoring[Deterministic Scoring]
  Agent --> Providers[Snapshot Providers]
  Agent --> Rec[Recommendation Generation]
  Rec --> Slack[Slack Draft Provider]
  Providers --> Env[EnvironmentProvider]
  Providers --> Health[HealthProvider]
  Providers --> Posture[PostureProvider]
  Providers --> Work[WorkContextProvider]
  Providers --> Collab[CollaborationProvider]
  Broker[Sandbox Broker] --> Providers
```

## Boundaries

- UI must not call real Slack, SwitchBot, HealthKit, or camera APIs directly.
- `src/domain/` must stay pure and testable.
- Slack draft generation must not include health details, posture details, CO2 details, or productivity scores.
- Production Slack posting must require user approval.
- Codex-automated real integrations must go through the sandbox broker and allowlists.
- Direct real tokens must not be visible to Codex, tests, `.codex/`, MCP config, or container env.

## Future Action Boundaries

The current Vite MVP is client-side and mock-first. Future backend or server-action boundaries should preserve these logical commands:

| Boundary | Role |
|---|---|
| `agent.run` | aggregate snapshots and create Agent Run |
| `snapshots.environment` | read/write environment snapshot |
| `snapshots.health` | read/write health snapshot |
| `snapshots.posture` | read/write posture snapshot |
| `snapshots.workContext` | read/write work context snapshot |
| `slack.draft` | create Slack draft text |
| `slack.post` | post approved or sandbox-allowlisted Slack draft |
| `sandbox.action` | validate allowlisted real-integration action |
| `feedback.record` | record user feedback |

`slack.post` must verify explicit user approval for production destinations, allowed sandbox destination for automation, and absence of health, posture, camera, CO2, and score details.
Slack reads must be limited to DeskLoop's own stored post records and optional checks for thread replies or reactions on those stored message timestamps.

## Current MVP

The first screen is the actual dashboard experience:

- Today readiness score
- observed mock snapshots
- primary bottleneck
- recommendation card
- Agent Run Trace
- Slack Draft Preview + copy
- feedback buttons
- Privacy page
