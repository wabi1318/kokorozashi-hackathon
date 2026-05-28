# MVP Roadmap

## Preliminary MVP Goal

The preliminary MVP is a remote demo that makes the agentic loop obvious. It prioritizes a stable mock-first prototype over real device completeness.

## Preliminary MVP Scope

| Area | Scope | Method |
|---|---|---|
| Dashboard | today's work readiness and loop states | Vite React + demo data |
| Agent Run Trace | Observe / Reason / Act / Reflect | mock snapshots + deterministic agent run |
| Scoring Engine | deterministic scoring | TypeScript pure functions |
| Work Context | focus block, skipped break, blocked tasks, reviews, Slack consultation, planned end time | mock/manual values |
| Recommendation Card | one primary action | agent output |
| Slack Draft | consultation, review, progress, or end-of-day text | preview + copy |
| Feedback | done / later / not needed | local component state for MVP |
| Privacy | non-medical, non-monitoring, no camera upload | static page |
| Demo Mode | stable reproduction | fixed mock scenario |

## Preliminary Data Policy

| Data | Preliminary handling |
|---|---|
| SwitchBot CO2 | mock by default; real value optional only if stable |
| Apple Watch / HealthKit | mock; skeleton deferred |
| Webcam posture | mock/manual; browser-local demo optional |
| Slack | draft preview + copy; no real post |
| Work context | mock/manual values |

## Preliminary Demo Scenario

1. The user thinks they are focused, but work is blocked.
2. Dashboard shows high CO2, long sitting, short sleep, and pending reviews.
3. Agent Run starts.
4. Agent reads environment, health, posture, work, and DeskLoop collaboration activity.
5. Agent explains that the bottleneck is environment load plus recovery debt plus collaboration stall, not lack of effort.
6. Recommendation suggests ventilation, two-minute walk, and a review request.
7. Slack Draft Preview generates a review request.
8. User reviews and copies the draft.
9. Reflection shows a simulated improvement in environment and collaboration readiness.

## Preliminary Definition of Done

- Dashboard renders
- Agent Run Trace renders
- agent uses snapshot tools or equivalent boundaries
- one recommendation is shown
- Slack draft is generated and copyable
- feedback can be recorded
- Privacy page exists
- demo mode is deterministic
- fast verification passes
- full UI verification passes before demo

## Final MVP Goal

The final MVP turns the prototype into a future-work experience by connecting at least one real-world signal and one real collaboration action while keeping explicit approval and privacy guardrails.

## Final MVP Additions

| Area | Addition | Priority |
|---|---|---:|
| SwitchBot | real CO2 / temperature / humidity provider | High |
| Slack | consultation, review, end-of-day summary, interactive approval | High |
| Posture | browser-local posture event | Medium |
| HealthKit | iOS companion skeleton or real snapshot | Medium |
| Reflection | post-action improvement display | High |
| History | one-day Agent Run history | Medium |
| Boundary routine | end-of-day Slack text and tomorrow TODO | Medium |
| Demo automation | stable Playwright demo | High |

## Final MVP Definition of Done

- at least one real data source works among SwitchBot or browser-local posture
- Slack interactive approval flow works
- Agent Run Trace is understandable to judges
- HealthKit skeleton or real snapshot exists
- camera frames and health data are not sent externally
- the pitch clearly explains why an AI agent is necessary

## Development Phases

| Phase | Outcome |
|---|---|
| 1 | repo, docs, Codex runbook, mock data, verify |
| 2 | domain types, scoring, unit tests |
| 3 | Dashboard, Agent Run Trace, Recommendation Card |
| 4 | Slack Draft Preview, Privacy page |
| 5 | demo scenario, Playwright smoke, pitch draft |
| 6 | remote demo stabilization and rehearsal |

Final phases:

- SwitchBot real provider
- Slack App / Bolt interactive flow
- browser-local posture event
- HealthKit companion skeleton
- reflection history
- final stage demo and slides

## Risks and Mitigations

| Risk | Impact | Mitigation |
|---|---|---|
| agentic value looks weak | lower technical rationality score | make Agent Run Trace and tool boundaries visible |
| looks like a health app | problem setting narrows | frame as Remote Work Readiness and loop rebuilding |
| looks like surveillance | ethical rejection | emphasize anti-surveillance and user-approved Slack |
| Slack integration slips | demo weakens | preliminary MVP works with draft preview |
| SwitchBot unstable | demo failure | mock mode and prerecorded scenario |
| HealthKit slips | Apple Watch story weakens | defer to final MVP and use mock in preliminary |
| webcam concern | privacy concern | browser-local processing and manual fallback |
| Codex unsafe implementation | security risk | AGENTS.md, architecture check, mock-first, secret ban |

## Pitch Structure

1. Question: Is full remote itself unproductive?
2. Claim: The problem is missing feedback loops.
3. Problem: focus, collaboration, recovery, and boundary are pushed onto the individual.
4. Solution: DeskLoop Agent observes, reasons, acts, and reflects.
5. Demo: Agent Run, Recommendation, Slack Draft.
6. Technology: tool calling, providers, mock-first, guardrails.
7. Intent: restore individual agency without surveillance or return-to-office pressure.
