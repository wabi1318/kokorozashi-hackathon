# FRONTEND.md

## UI Direction

DeskLoop is an operational self-management tool, not a marketing page. The first screen must be the dashboard experience.

## Required Views

- Dashboard
- Agent Run Trace
- Recommendation Card
- Slack Draft Preview
- Feedback
- Privacy
- Device Settings for final MVP

## Screen Responsibilities

| Screen | Purpose | Preliminary | Final |
|---|---|---:|---:|
| Dashboard | show today's work readiness | Required | Required |
| Agent Run | show Observe / Reason / Act / Reflect | Required | Required |
| Recommendation Card | show the next single action | Required | Required |
| Slack Preview | review, edit, and copy Slack draft | Required | Required |
| Feedback | record the user's response | Required | Required |
| Privacy | state non-medical and anti-surveillance posture | Required | Required |
| Device Settings | connect SwitchBot / Slack / HealthKit | Optional | Required |

## Dashboard Content

The dashboard should show:

- today's work readiness score
- Focus Readiness
- Collaboration Flow
- Recovery Debt
- Environment Load
- Boundary Drift
- observed CO2, sitting, sleep, and pending reviews
- the primary bottleneck
- one recommended action
- Slack Draft Preview when useful

## Agent Run Content

The Agent Run Trace should be readable as:

1. Observed: CO2, sitting, sleep, pending reviews, progress sharing
2. Interpreted: environment load, recovery debt, collaboration stall, or other bottleneck
3. Decided: one lowest-cost intervention
4. Recommended: action and optional Slack draft
5. Reflected: feedback target and expected loop improvement

## Layout Rules

- Keep cards at `rounded-lg` or smaller.
- Avoid nested cards.
- Use restrained colors across multiple semantic states.
- Do not show feature explanations as decorative marketing copy.
- Text must not overlap at mobile or desktop widths.
