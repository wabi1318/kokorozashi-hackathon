# RELIABILITY.md

## Default Reliability Strategy

- Demo mode must work without external services.
- Mock providers are first-class.
- Slack real posting is not required for the preliminary MVP.
- HealthKit, SwitchBot, Slack, and browser-local posture are behind provider and broker boundaries.
- UI and observability artifacts must be readable from `test-results/` before claiming browser work.

## Failure Behavior

- If a direct real credential is needed, stop and update `BLOCKERS.md`.
- If verification fails, fix and rerun before claiming completion.
- If Playwright is flaky, keep the smoke test narrow and deterministic.

## Risk Register

| Risk | Mitigation |
|---|---|
| Agentic value looks weak | make Agent Run Trace and tool boundaries visible |
| Product looks like a health app | frame as Remote Work Readiness and loop rebuilding |
| Product looks like surveillance | emphasize anti-surveillance and user-approved Slack |
| Slack integration is late | preliminary MVP works with draft preview; sandbox post is optional |
| SwitchBot is unstable | keep mock mode and prerecorded scenario |
| HealthKit is late | defer to final MVP and explain mock-first path |
| Webcam raises concern | use browser-local processing and manual fallback |
| Codex makes unsafe changes | keep AGENTS.md, architecture checks, mock-first, broker allowlists, and secret bans |
| Codex cannot understand runtime failures | keep Playwright traces, screenshots, and local observability queries available |
