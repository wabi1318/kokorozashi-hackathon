# Real Integration Sandbox

## Policy

Codex may automate real integrations only through a dedicated sandbox broker.
Apple `container` and Docker Compose remain useful for verification isolation,
but they do not isolate the Codex process when Codex runs on macOS.

```text
codex-host
  -> Codex App UI only
  -> SSH remote project

deskloop-dev Linux VM
  -> Codex CLI / repo / tests
  -> sandbox broker client

deskloop-broker
  -> owns real tokens
  -> enforces allowlists
  -> redacts logs
  -> records action decisions
```

Codex must not receive raw Slack, SwitchBot, HealthKit, OpenAI, Supabase,
cloud, or camera secrets. Codex calls limited broker actions instead.

## Allowed Automation

| Integration | Sandbox automation | Production rule |
|---|---|---|
| Slack | post only to allowlisted sandbox channels | user approval required |
| SwitchBot | read allowlisted sensors; control allowlisted sandbox devices only | user approval required |
| HealthKit | read broker-minimized snapshots only | raw export is human-only |
| Webcam | use derived posture events only | raw frames are never stored or uploaded |

## Broker Requirements

- store secrets outside the repo, `.codex/`, MCP config, and container env
- expose only task-specific endpoints
- require allowlisted Slack destinations and device IDs
- redact secret-like values from logs
- keep an action log with allowed/denied decisions
- support dry-run mode before real calls
- use sandbox-scoped tokens, not production credentials

## Verification

Mock-first verification remains the default:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

Sandbox policy verification runs only after the broker boundary is configured:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-sandbox
```

`verify:sandbox` fails if direct secret env vars are visible to Codex.
It also fails if the official-doc review records in
`docs/references/integration-doc-reviews/` are missing or stale.

Before changing SwitchBot, HealthKit, webcam posture, Slack, or broker code,
refresh the relevant review using `docs/references/integration-docs.md`.

## Stop Conditions

Stop and update `BLOCKERS.md` if a task requires:

- direct access to real secret values
- production Slack channels or personal DMs
- non-sandbox SwitchBot device control
- raw HealthKit exports
- raw webcam frames
- broad MCP auto-approval
- missing or stale official-doc review
- `danger-full-access`, `--yolo`, or `--ask-for-approval never`
