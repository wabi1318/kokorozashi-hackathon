# Architecture Boundaries

DeskLoop Agent uses a small fixed layer model so Codex can reason about allowed
dependencies without external context.

## Layer Order

Allowed dependencies point left to right:

```text
domain -> demo -> providers/integrations -> agent -> ui -> app/main
```

| Layer | Rank | Paths | Responsibility |
|---|---:|---|---|
| domain | 0 | `src/domain/` | Pure types, scoring, bottleneck detection, and recommendation rules |
| demo | 1 | `src/demo/` | Mock data and deterministic fixture context |
| providers | 2 | `src/providers/` | Provider contracts and mock provider implementations |
| integrations | 2 | `src/integrations/` | Sandbox broker policies and integration boundary validation |
| agent | 3 | `src/agent/` | Agent run orchestration |
| ui | 4 | `src/ui/` | React UI surfaces |
| app | 5 | `src/App.tsx`, `src/main.tsx` | App wiring and route selection |

## Rules

- A lower-rank layer must not import a higher-rank layer.
- `src/domain/` must not import outer layers.
- `src/ui/` must not import `src/integrations/` directly.
- `src/integrations/` must not import `src/ui/`.
- Real Slack, SwitchBot, HealthKit, webcam, OpenAI, Supabase, cloud, and personal APIs must not be called directly from app code or tests.

## Verification

```bash
npm run check:architecture
```
