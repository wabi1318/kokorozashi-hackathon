# DeskLoop Agent Requirements

## Product Definition

DeskLoop Agent is a self-management agent for full-remote workers. It rebuilds the feedback loops that remote work tends to weaken: focus, collaboration, recovery, and boundary.

The product observes environment, health, posture, work context, and DeskLoop collaboration activity signals, interprets the current productivity bottleneck, and proposes one small action the user can take immediately.

Core message:

```text
Remote productivity loop, rebuilt by an agent.
```

DeskLoop is not a medical product, stress diagnostic product, burnout predictor, employee monitoring product, or manager-facing individual productivity dashboard.

## Problem Framing

The problem is not full-remote work itself. The problem is that remote work often removes natural feedback loops:

- breaks and ventilation happen less naturally
- casual consultation and review requests are delayed
- recovery through standing, walking, and transition time disappears
- the end-of-day boundary becomes unclear

DeskLoop treats these as loops to rebuild, not as worker failures.

## Loops

| Loop | Missing in full remote | DeskLoop intervention |
|---|---|---|
| Focus | start, interruption, restart rhythm | estimate focus readiness and suggest break, ventilation, or smaller work unit |
| Collaboration | casual consultation, review request | generate Slack consultation, review, progress, or end-of-day drafts |
| Recovery | walking, standing, environmental reset | suggest standing, walking, ventilation, posture reset |
| Boundary | start/end of workday | suggest end-of-day routine and next-day handoff |

## Users

| Persona | State | Problem |
|---|---|---|
| Full-remote software engineer | works at a home desk all day | forgets breaks, ventilation, consultation, and shutdown |
| Mid-level engineer | can work autonomously but tends to hold blockers | misses the timing to ask for help or request review |
| New joiner or junior member | has low ambient team context | lacks consultation, chat, and review opportunities |
| Individual contributor | wants to balance health and output | needs self-adjustment without surveillance |

## Use Cases

| ID | Use case | Summary |
|---|---|---|
| UC-01 | Restore morning focus | detect high CO2, long sitting, low sleep, then suggest ventilation and short walk |
| UC-02 | Resolve pending reviews | detect pending reviews or lack of consultation, then generate a Slack draft |
| UC-03 | Unblock focus fatigue | detect long focus block, skipped break, and blocked tasks, then suggest break and blocker sharing |
| UC-04 | Rebuild work boundary | detect planned end time drift, then generate end-of-day summary and next action |
| UC-05 | Improve tomorrow | use agent run and feedback to suggest a small next-day adjustment |

## Functional Requirements

| ID | Requirement | Preliminary MVP | Final MVP |
|---|---|---:|---:|
| FR-01 | Show today's work readiness on Dashboard | Required | Required |
| FR-02 | Ingest EnvironmentSnapshot | mock / manual / optional SwitchBot | SwitchBot real integration |
| FR-03 | Ingest HealthSnapshot | mock | HealthKit skeleton or real snapshot |
| FR-04 | Ingest PostureSnapshot | mock / manual | browser-local posture inference |
| FR-05 | Ingest WorkContextSnapshot | mock / manual | partial capture from work logs or manual input |
| FR-06 | Ingest DeskLoopCollaborationActivity | manual | DeskLoop post records, with optional thread/reaction checks |
| FR-07 | Run deterministic scoring | Required | Required |
| FR-08 | Interpret context through agent tools | Required | Required |
| FR-09 | Show Agent Run Trace | Required | Required |
| FR-10 | Suggest one immediate action | Required | Required |
| FR-11 | Generate Slack draft text | Required | Required |
| FR-12 | Post to Slack after user approval | Not required, copy only | Required |
| FR-13 | Record feedback | Required | Required |
| FR-14 | Show Privacy page | Required | Required |
| FR-15 | Reproduce all flows in demo mode | Required | Required |

## Non-Functional Requirements

| ID | Requirement | Detail |
|---|---|---|
| NFR-01 | Privacy by design | minimize health, posture, and Slack text data |
| NFR-02 | Anti-surveillance | no manager-facing individual score, keyboard monitoring, or screen monitoring |
| NFR-03 | Local-first camera | process camera signals in browser and persist only aggregate posture events |
| NFR-04 | Mock-first | run without real devices in Codex CLI/App/Cloud and CI-like verification |
| NFR-05 | Explainability | show what the agent observed and why it recommended the action |
| NFR-06 | Determinism | keep scoring pure and unit-testable |
| NFR-07 | Safe Slack | sandbox auto-post only to allowlisted channels; production requires user approval |
| NFR-08 | Accessibility | support keyboard operation and readable dashboard/recommendation/trace |
| NFR-09 | Observability | make agent run, tool calls, recommendation, and feedback debuggable |
| NFR-10 | Security | keep real device tokens out of repo, MCP, `.codex`, and container env |

## Non-Goals

- medical diagnosis
- stress diagnosis
- burnout prediction
- disease risk prediction
- employee monitoring
- manager-facing individual dashboard
- camera frame storage or upload
- automatic Slack posting
- meeting or calendar analysis

## Data Model Summary

Core snapshots:

- `EnvironmentSnapshot`: CO2, temperature, humidity, source
- `HealthSnapshot`: steps, stand hours, active energy, sleep minutes, HRV, source
- `PostureSnapshot`: still sitting, forward head, leaning counters, source
- `WorkContextSnapshot`: focus block, skipped break, blocked tasks, pending reviews, progress shared, Slack consulted, planned end time
- `DeskLoopCollaborationActivity`: DeskLoop-posted review/help/progress/end-of-day actions, last post time, pending DeskLoop actions, source

Core score:

- `total`
- `focusReadiness`
- `collaborationFlow`
- `recoveryDebt`
- `environmentLoad`
- `boundaryDrift`

Display wording should prefer "today's work readiness" or "Remote Work Readiness", not "productivity score".

## Acceptance Criteria

Preliminary MVP:

- Dashboard renders with demo data
- Agent Run Trace is visible
- agent uses snapshot tools or equivalent tool interfaces
- one recommendation is shown
- Slack draft is generated and copyable
- work context can be represented by mock/manual values
- feedback can be recorded
- Privacy page exists
- demo mode is stable
- no medical or employee-monitoring language appears

Final MVP:

- at least one real data source works among SwitchBot or browser-local posture
- Slack interactive approval flow works
- Agent Run history and reflection are visible
- HealthKit skeleton or real snapshot exists
- stage demo can be reproduced reliably
- non-medical and anti-surveillance stance is explainable
