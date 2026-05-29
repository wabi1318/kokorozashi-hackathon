# Design Docs Index

This directory is the indexed design knowledge store for DeskLoop Agent.
Start here before changing product behavior, privacy boundaries, real
integrations, reliability, or verification rules.

## Core Operating Docs

| Document | Status | Owns |
|---|---|---|
| `core-beliefs.md` | Verified | Agent-first operating principles and DeskLoop constraints |
| `architecture-boundaries.md` | Verified | Layer model and mechanically enforced dependency boundaries |
| `privacy.md` | Verified | Health, posture, camera, Slack, and personal data boundaries |
| `testing.md` | Verified | Fast, sandbox, UI, and observability verification expectations |
| `device-integrations.md` | Verified | Provider contracts for HealthKit, SwitchBot, and posture sources |
| `real-integration-sandbox.md` | Verified | Sandbox broker rules for Codex-automated real integrations |
| `demo-script.md` | Verified | Reproducible demo flow and presenter path |

## Root Design Docs

These root docs remain in `docs/` because they are high-signal entry points
used by both humans and agents:

| Document | Status | Owns |
|---|---|---|
| `../DESIGN.md` | Verified | Product surfaces, canonical specs, MVP data, and non-goals |
| `../FRONTEND.md` | Verified | UI implementation rules |
| `../OBSERVABILITY.md` | Verified | UI artifacts, local observability, and completion gates |
| `../PRODUCT_SENSE.md` | Verified | Pitch, product claim, and framing |
| `../QUALITY_SCORE.md` | Verified | Acceptance, review checklist, and quality gates |
| `../RELIABILITY.md` | Verified | Failure handling and fallback posture |
| `../REVIEW_LOOP.md` | Verified | PR, review, and approval workflow |
| `../SECURITY.md` | Verified | Isolation, secrets, sandbox, and forbidden shortcuts |

## Verification

Run these before claiming non-UI harness changes complete:

```bash
npm run check:harness-structure
npm run check:harness-compliance
npm run check:docs-knowledge
npm run verify:fast
```
