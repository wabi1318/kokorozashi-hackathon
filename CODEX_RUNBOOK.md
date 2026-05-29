# CODEX_RUNBOOK.md

## Standard Environment

DeskLoop Codex work runs in this order of trust:

```text
daily macOS user
  -> no Codex development

codex-host macOS Standard user
  -> Codex App only
  -> SSH key for deskloop VM only

deskloop-dev Linux VM
  -> repo
  -> Codex CLI
  -> Node 22
  -> Docker Compose
  -> Playwright
  -> mock .env.local
  -> optional sandbox broker config without direct secrets
```

Codex App should open `~/work/deskloop-core` as an SSH remote project on `deskloop-vm`. Host Codex + containerized verify is allowed only as a fallback because it isolates verification commands, not the Codex process itself.

Codex may automate real integrations only through the sandbox broker. The broker owns real tokens and exposes allowlisted Slack, SwitchBot, HealthKit, and posture actions.

## Standard Workflow

For each task:

1. Work from the Codex App SSH remote project, not the daily macOS user.
2. Read `AGENTS.md`, `ARCHITECTURE.md`, `TASKS.md`, `.codex/plan`, and the selected task file under `tasks/`.
3. Read `docs/design-docs/index.md`, `docs/product-specs/index.md`, `docs/references/index.md`, and relevant deeper docs.
4. For SwitchBot, HealthKit, webcam posture, Slack, or broker work, inspect the official docs in `docs/references/integration-docs.md` and refresh `docs/references/integration-doc-reviews/`.
5. Inspect current git status.
6. After the baseline commit, create a `feature/*` branch or isolated worktree for the task.
7. For multi-file work, create or update an execution plan under `docs/exec-plans/active/`.
8. Implement the smallest useful change.
9. Run isolated verification.
10. If UI changed, inspect `docs/OBSERVABILITY.md` and run the full UI gate.
11. If it fails, inspect the error, fix it, and rerun.
12. If blocked by direct secrets, production hardware, raw camera frames, network, host access, stale docs, or `sudo`, update `BLOCKERS.md` and stop.
13. Summarize changed files and verification results.

## Default Verify Command

Run this fast loop inside the Linux VM:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

This is the command to use for Codex App project action `Verify Fast`.

Run this before claiming UI/browser work, demo readiness, or release readiness:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-e2e
```

This is the command to use for Codex App project action `Verify Full`.

The full gate writes UI and observability artifacts under `test-results/`.
Codex must inspect these artifacts before claiming UI completion.
Use `docs/REVIEW_LOOP.md` for the PR, review feedback, and human approval flow.

Optional local observability stack:

```bash
docker compose -f docker-compose.observability.yml up -d
npm run query:observability -- journey
```

Run this only after the sandbox broker boundary exists:

```bash
docker compose -f docker-compose.codex.yml run --rm codex-sandbox
```

This is the command to use for Codex App project action `Verify Sandbox`.
It includes `check:integration-docs`, so stale official-doc reviews block sandbox real integration work.

Native VM fallback, only when Docker is unavailable:

```bash
npm ci
npm run verify:fast
```

Record the fallback reason in the task summary or `BLOCKERS.md`.

## Worktree App Instances

Use a feature worktree when parallel work is needed:

```bash
git worktree add .worktrees/feature-name -b feature/feature-name
cd .worktrees/feature-name
npm run create:worktree-env
```

Then load `.env.worktree` values in the shell before starting the app or e2e
gate. The generated ports keep multiple app and observability instances from
colliding.

Remove the worktree after merge or abandonment:

```bash
git worktree remove .worktrees/feature-name
```

## First-Time VM Setup Checklist

Human-controlled bootstrap:

```bash
sudo apt update
sudo apt install -y openssh-server git curl ca-certificates build-essential
sudo systemctl enable --now ssh
```

Then install Docker Engine, Docker Compose plugin, Node 22, and Codex CLI in the VM. Use `sudo` only during this bootstrap. Codex must not use `sudo` during normal work.

Expected repo path:

```bash
~/work/deskloop-core
```

Expected mock env:

```env
DEMO_MODE=true
USE_MOCK_SWITCHBOT=true
USE_MOCK_HEALTHKIT=true
USE_MOCK_POSTURE=true
VITE_APP_URL=http://localhost:3000
E2E_BASE_URL=http://localhost:3000
```

Expected sandbox broker env contains no direct tokens:

```env
ENABLE_REAL_INTEGRATION_SANDBOX=true
SANDBOX_BROKER_BASE_URL=http://deskloop-broker.local
SANDBOX_SLACK_DESTINATIONS=#deskloop-sandbox
SANDBOX_SWITCHBOT_READ_DEVICE_IDS=sandbox-co2-sensor
SANDBOX_SWITCHBOT_COMMAND_DEVICE_IDS=sandbox-desk-lamp
```

## Codex Permissions

VM `~/.codex/config.toml`:

```toml
approval_policy = "on-request"
sandbox_mode = "workspace-write"
allow_login_shell = false

[sandbox_workspace_write]
network_access = false
```

Use `approval_policy = "untrusted"` for the first run if the repository state is not trusted yet.

## Fallback Modes

### Mode A: Host Codex + Containerized Verify

```bash
docker compose -f docker-compose.codex.yml run --rm codex-dev
```

Use only for quick mock-only work when the VM is unavailable. This isolates dependency install, build, test, and Playwright checks. It does not fully isolate Codex itself when Codex runs on the host.

### Mode B: Apple container

Apple `container` may be used on Apple silicon macOS 26 for verification isolation, but it is not the cross-machine standard and does not replace the Linux VM remote setup.

### Mode C: Codex App SSH Remote to Linux VM

This is the standard. Codex reads, writes, and runs commands on the VM filesystem and shell.

## Forbidden Shortcuts

- Do not run with `--ask-for-approval never`.
- Do not use `--dangerously-bypass-approvals-and-sandbox`, `--yolo`, or `--sandbox danger-full-access`.
- Do not run `sudo` during normal Codex work.
- Do not mount `/Users`, `~/.ssh`, `~/.aws`, `~/.config`, `~/.gnupg`, or `/var/run/docker.sock`.
- Do not mount host folders into the VM.
- Do not pass real Slack, SwitchBot, HealthKit, OpenAI, Supabase, cloud, or camera credentials to Codex.
- Do not bypass the sandbox broker for Codex-automated real integrations.
- Do not read, modify, print, summarize, or forward `.env.hardware.local`.
- Do not forward secrets through MCP, `.codex/`, container env, logs, tests, or fixtures.
