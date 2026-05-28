# QUALITY_SCORE.md

## MVP Acceptance

- Dashboard renders with demo data.
- Agent Run Trace explains observe, reason, act, and reflect.
- Recommendation Card shows one primary action.
- Slack Draft Preview generates a copyable draft.
- Feedback can be recorded locally.
- Privacy page is accessible.
- Fast isolated verification passes:
  `docker compose -f docker-compose.codex.yml run --rm codex-dev`.
- Full UI verification passes before demo/release:
  `docker compose -f docker-compose.codex.yml run --rm codex-e2e`.

## Review Checklist

- No real secrets.
- No camera upload or storage.
- No medical diagnosis language.
- No employee monitoring language.
- No meeting or calendar management scope.
- UI text fits on desktop and mobile.
- Domain logic has unit tests.
- e2e smoke covers the core demo path.
- `npm run check:quality-drift` passes before PR review.
- UI and observability artifacts are present before UI completion.
