# Integration Doc Reviews

This directory stores the required official-documentation review evidence for
real integration work.

Rules:

- Use official primary sources only.
- Refresh the relevant review before changing real integration code.
- Keep summaries short and implementation-focused.
- Do not include secrets, raw health data, raw camera frames, or copied docs.
- If official docs cannot be reached, stop and update `BLOCKERS.md`.

`npm run check:integration-docs` validates that the required reviews exist, use
official URLs, and are recent enough for sandbox verification.
