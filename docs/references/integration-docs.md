# Integration Documentation Gate

## Purpose

Real integrations change faster than the mock domain model. Before Codex changes
SwitchBot, HealthKit, webcam posture, Slack, or the sandbox broker boundary, it
must inspect current official documentation and record the implementation impact.

Repo docs are working notes. They do not replace official primary sources.

## Required Review Sources

| Integration | Official primary sources |
|---|---|
| SwitchBot | `https://raw.githubusercontent.com/OpenWonderLabs/SwitchBotAPI/main/README.md` |
| HealthKit | `https://developer.apple.com/documentation/healthkit/setting-up-healthkit`, `https://developer.apple.com/documentation/healthkit/protecting-user-privacy`, `https://developer.apple.com/documentation/healthkit/hkhealthstore` |
| Webcam posture | `https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia` |
| Slack | `https://docs.slack.dev/reference/methods/chat.postMessage/`, `https://api.slack.com/messaging/webhooks`, `https://docs.slack.dev/reference/methods/conversations.replies/`, `https://docs.slack.dev/reference/methods/reactions.get/` |

## Required Review Topics

SwitchBot:

- API version and migration notes
- authentication and signing
- request headers and rate limits
- device list and device status response shape
- CO2 / temperature / humidity device support
- control-command boundaries for sandbox devices

HealthKit:

- HealthKit capability setup
- `HKHealthStore.isHealthDataAvailable()`
- authorization request flow
- `NSHealthShareUsageDescription` and `NSHealthUpdateUsageDescription`
- per-type privacy and denial behavior
- minimum snapshot fields allowed through the broker

Webcam posture:

- secure context requirement
- user permission requirement
- top-level document and Permissions Policy behavior
- expected error cases
- no raw frame storage or upload
- derived posture event output shape

Slack:

- `chat.postMessage` endpoint, required scope, channel argument, content type
- rate limit behavior
- incoming webhook behavior
- user-surprise / signposting guidance
- sandbox channel allowlist
- distinction between Slack API message data and DeskLoop-derived collaboration state
- optional thread/reaction checks only for DeskLoop-posted messages
- avoid broad history, DM, and workspace search reads
- disallowed health, posture, CO2, camera, or score details

## Codex Workflow

1. Before implementation, inspect the official docs listed above for the target integration.
2. Write or refresh a review file in `docs/references/integration-doc-reviews/`.
3. Capture only implementation-relevant findings; do not copy long documentation text.
4. If official docs are unavailable, update `BLOCKERS.md` and stop.
5. Run `npm run check:integration-docs` before `verify:sandbox`.

Reviews expire after 14 days by default. Override only for a specific run with
`INTEGRATION_DOC_MAX_AGE_DAYS`.
