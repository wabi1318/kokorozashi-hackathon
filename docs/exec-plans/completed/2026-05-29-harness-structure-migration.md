# Harness Structure Migration Execution Record

## Goal

Move DeskLoop Agent toward the Harness Engineering repository knowledge layout.

## Completed Changes

- Moved privacy, testing, sandbox, device integration, demo, and official-doc review notes under indexed `docs/design-docs/` and `docs/references/`.
- Added `docs/design-docs/index.md`, `docs/design-docs/core-beliefs.md`, `docs/product-specs/index.md`, and `docs/references/index.md`.
- Added `scripts/check-harness-structure.ts` and included it in `verify:fast`.
- Added layer-rank dependency checks to `scripts/check-architecture.ts`.

## Verification

```bash
npm run check:harness-structure
npm run check:docs-knowledge
npm run check:architecture
npm run verify:fast
```

All commands passed before this record was written.

## Remaining Work

Remaining strict compliance work is tracked in
`docs/exec-plans/active/2026-05-29-harness-complete-compliance.md`.
