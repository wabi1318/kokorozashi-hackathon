# PRIVACY.md

## Policy

DeskLoop Agent is not a medical tool and not an employee monitoring tool.

- Camera frames are never stored.
- Camera frames are never uploaded to the backend.
- Health data is shown for self-management only.
- Slack messages are generated as drafts by default.
- Sandbox automation may post only to allowlisted sandbox channels.
- Production Slack messages require user approval.
- Health scores, posture details, CO2 values, and productivity scores are not sent to Slack.

## Data Classification

| Data | Sensitivity | Storage | Slack |
|---|---:|---|---|
| CO2 / temperature / humidity | Low to medium | snapshot allowed | do not send details by default |
| steps / sleep / HRV | High | user-visible only; mock first | do not send |
| posture events | Medium to high | aggregate counters only | do not send |
| camera frames | Highest | never store | never send |
| work context | Medium | minimum needed | approved work text only |
| Slack draft | Medium | draft review or sandbox broker log | approved or sandbox-allowlisted text only |

## Allowed Slack Content

- consultation request
- review request
- progress sharing
- end-of-day summary

## Disallowed Slack Content

- sleep details
- posture details
- CO2 details
- health score
- productivity score
- camera-derived information
