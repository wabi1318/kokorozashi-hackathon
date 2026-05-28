# Slack Integration Specification

## Positioning

Google Chat is not a product requirement. Slack is the DeskLoop collaboration action surface because the target work context is consultation, review request, progress sharing, and end-of-day handoff.

Slack is not used for meeting scheduling or calendar analysis.

## Principles

- never post automatically outside allowlisted sandbox channels
- require user approval before production posting
- use Slack for consultation, review request, progress sharing, and end-of-day summaries
- treat Slack API reads as optional checks on DeskLoop-posted messages only
- do not send health, posture, camera, CO2, or readiness score details
- preliminary MVP must work with draft preview and copy only
- Codex sandbox mode may post to `#deskloop-sandbox` through the broker
- real tokens must not be placed in Codex Cloud, MCP, `.codex`, container env, logs, tests, or fixtures

## Preliminary MVP

| Item | Requirement |
|---|---|
| Mode | Slack Draft Preview + Copy to Clipboard |
| Destination | assumed sandbox channel such as `#deskloop-sandbox`; no real post required |
| Approval | separate draft generation, review/edit, and copy action |
| Secrets | no Slack token or webhook URL |
| Data sent | none; text is user-visible and manually copied |

## Codex Sandbox Mode

| Item | Requirement |
|---|---|
| Mode | broker-mediated post to allowlisted sandbox channel |
| Destination | `#deskloop-sandbox` or another explicit sandbox allowlist entry |
| Approval | sandbox policy marker required in the broker request |
| Secrets | token stays in broker secret store only |
| Data sent | work-only text; no health, posture, camera, CO2, or score details |

## Read Policy

Slack does not directly provide DeskLoop concepts such as pending reviews,
consulted today, or progress shared today. Those are DeskLoop-derived states.

Allowed reads:

- DeskLoop's own posted message metadata
- thread replies for a stored DeskLoop message timestamp
- reactions for a stored DeskLoop message timestamp

Disallowed reads:

- full channel history
- DM history
- workspace search for arbitrary messages
- user response-time analysis
- message-volume analysis
- NLP inference over general Slack conversations

`DeskLoopCollaborationActivity` is built from DeskLoop's own post records first.
Slack API reads are optional reconciliation checks, not the source of broad
collaboration surveillance.

## Final MVP

| Item | Requirement |
|---|---|
| Mode | Slack OAuth or Incoming Webhook with explicit user approval |
| API | `chat.postMessage` or approved webhook |
| Scope | `chat:write` if using Web API |
| UX | Send / Edit / Do not send |
| Stored metadata | action type, text, destination, approval, channel ID, message timestamp, posted timestamp |
| Not stored | health details, posture details, camera data, CO2 details, scores |

## Allowed Draft Types

- consultation request
- review request
- progress sharing
- end-of-day summary

## Disallowed Draft Content

- sleep details
- posture details
- CO2 values
- health score
- readiness/productivity score
- camera-derived information
- manager-facing evaluation
- meeting or calendar scheduling text

## Draft Examples

Review request:

```text
レビュー依頼です。
PR #123 の provider interface の切り方について確認してほしいです。
特に EnvironmentProvider と WorkContextProvider の責務境界に迷っています。
10分だけ見てもらえると助かります。
```

Progress sharing:

```text
進捗共有です。
午前は scoring engine と Agent Run Trace を実装しました。
午後は Slack Draft Preview と privacy page を進めます。
詰まり: Agent output schema の safetyNote の扱いを確認したいです。
```

End-of-day:

```text
今日はここで終業します。
残タスクは 1) Slack interactive flow 2) Playwright smoke test です。
明日は 10:00 から再開します。
```

## Post Flow

```text
Agent recommendation
  -> createSlackDraft tool
  -> Slack Preview UI
  -> user edits / approves
  -> approved Slack provider
  -> Slack Web API or webhook
  -> store DeskLoop post metadata only
```

The post path must verify that the user approved the draft, the destination is allowed, and disallowed data is absent.

## References

- Slack incoming webhooks: https://docs.slack.dev/messaging/sending-messages-using-incoming-webhooks/
- Slack `chat.postMessage`: https://docs.slack.dev/reference/methods/chat.postMessage/
- Slack `conversations.replies`: https://docs.slack.dev/reference/methods/conversations.replies/
- Slack `reactions.get`: https://docs.slack.dev/reference/methods/reactions.get/
- Bolt for JavaScript: https://docs.slack.dev/tools/bolt-js/
