# Integration Doc Review: Slack

reviewedAt: 2026-05-28
integration: slack

## Official Source URLs

- https://docs.slack.dev/reference/methods/chat.postMessage/
- https://api.slack.com/messaging/webhooks
- https://docs.slack.dev/reference/methods/conversations.replies/
- https://docs.slack.dev/reference/methods/reactions.get/

## Reviewed Sections

- `chat.postMessage` required scope and channel argument
- JSON and form content types
- special rate limit behavior
- user-surprise and signposting guidance
- incoming webhook setup and behavior
- thread/reaction checks as optional follow-up for DeskLoop-posted messages
- broad history and search reads as excluded behavior

## Implementation Impact

- Production Slack posting must require user approval.
- Codex sandbox posting may target only allowlisted sandbox channels through the broker.
- Slack tokens and webhook URLs must stay in the broker secret store.
- Draft and posted text must exclude health, posture, CO2, camera, and score details.
- DeskLoop must not infer pending reviews or consultation state from broad Slack history.
- `DeskLoopCollaborationActivity` should be derived from DeskLoop post records first.

## Test Impact

- Unit tests should cover destination allowlist and sensitive-text rejection.
- Architecture checks should block broad Slack history/search reads in app code.
- Sandbox verification must reject direct Slack token or webhook env vars.
- E2E should continue to pass with draft preview and copy when Slack is unavailable.

## Open Questions

- Choose Web API or incoming webhook for the first sandbox broker implementation.
