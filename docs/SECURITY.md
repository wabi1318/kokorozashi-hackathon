# SECURITY.md

## Standard Boundary

DeskLoop uses a local Linux VM as the standard Codex execution boundary.

```text
codex-host macOS Standard user
  -> Codex App
  -> SSH remote connection
  -> deskloop-dev Linux VM
    -> repo
    -> Codex CLI
    -> Node 22 / Docker Compose / Playwright
```

`Host Codex + containerized verify` isolates verification commands, not the Codex process itself. Use the VM remote setup before handling credentials, hardware, camera-adjacent work, or personal data.

For real-integration automation, Codex must call a sandbox broker. The broker owns real credentials and exposes only allowlisted actions.

## Codex Permissions

Default VM configuration:

```toml
approval_policy = "on-request"
sandbox_mode = "workspace-write"
allow_login_shell = false

[sandbox_workspace_write]
network_access = false
```

More cautious initial configuration:

```toml
approval_policy = "untrusted"
sandbox_mode = "workspace-write"
allow_login_shell = false

[sandbox_workspace_write]
network_access = false
```

Do not use:

- `codex --ask-for-approval never`
- `codex --dangerously-bypass-approvals-and-sandbox`
- `codex --yolo`
- `codex --sandbox danger-full-access`

## Secrets

Do not commit, print, summarize, forward, or place in Codex-accessible config:

- Slack tokens or webhook URLs
- SwitchBot tokens, secrets, or device IDs
- HealthKit credentials or exported health data
- OpenAI API keys
- Supabase service role keys
- cloud provider credentials
- camera frames or local media

Secrets must not be placed in:

- `.codex/`
- MCP server env
- Docker compose env for Codex verification
- `.env.local` used by Codex
- logs
- tests
- fixtures

`.env.hardware.local` is human-only. Codex must not read, modify, print, summarize, or forward it.

## MCP Policy

MCP tools may expose repo-external data or execute actions. Use prompt-based approval and the smallest tool set required for the task.

Forbidden:

- forwarding `.env.hardware.local`
- forwarding Slack, SwitchBot, HealthKit, OpenAI, Supabase, cloud, or personal OAuth tokens
- setting MCP `default_tools_approval_mode = "auto"` for tools that can read private data or mutate state
- enabling broad tool lists when a narrow `enabled_tools` list is enough

Allowed by default:

- public documentation lookup
- local browser verification against mock/demo mode
- read-only project context that does not include secrets

## Container and VM Limits

Containerized verification may write through bind mounts. Mount only the repository and named package/cache volumes.

Forbidden:

- mounting `/Users`
- mounting `~/.ssh`
- mounting `~/.aws`, `~/.config`, or `~/.gnupg`
- mounting `/var/run/docker.sock`
- using `--privileged`
- mounting host folders into the VM
- passing real secrets into container env

## Real-Integration Sandbox

Codex may automate sandbox real integrations only through the broker boundary:

- Slack sandbox channel posting
- SwitchBot sandbox sensor reads
- SwitchBot sandbox device commands
- minimized HealthKit snapshots
- browser-local posture events

Codex must not receive raw token values. Broker configuration must enforce destination/device allowlists, redacted logs, rate limits, and action logging.

Still human-only:

- production Apple Watch / HealthKit permission grants and raw exports
- production SwitchBot device control
- production Slack workspace posting outside sandbox destinations
- raw webcam frames
- production OpenAI, Supabase, cloud, or personal credentials

## Slack Security

- Incoming Webhook URLs are secrets.
- Bot tokens stay server-side only.
- Preliminary MVP uses draft preview and copy by default.
- Sandbox automation may post only to allowlisted sandbox channels.
- Production posting requires user approval.
- Only consultation, review request, progress sharing, or end-of-day text may be sent.
- Health score, sleep, posture, CO2, readiness score, productivity score, and camera-derived information must not be sent.
