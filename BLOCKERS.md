# BLOCKERS.md

## Active Blockers

```text
Date: 2026-05-27
Task: Build Level 4 Codex VM environment
Blocked by: macOS user creation, UTM VM provisioning, and SSH remote setup require human-controlled GUI/admin actions.
Why Codex stopped: Codex must not create host users, install VM software, mount host folders, or run sudo as part of normal autonomous work.
Human action needed: Create codex-host, create deskloop-dev Ubuntu VM, enable SSH, install Node 22/Docker/Codex CLI in the VM, clone the repo inside ~/work/deskloop-core, then run the verify command from .codex/plan.
```

```text
Date: 2026-05-27
Task: Enable Codex automated real integrations
Blocked by: deskloop-broker provisioning, sandbox Slack channel, sandbox SwitchBot devices, and minimized HealthKit snapshot source require human-owned credentials and device setup.
Why Codex stopped: Codex must not create or view direct real secret values, grant HealthKit permissions, or control production devices without a broker boundary.
Human action needed: Provision deskloop-broker, store real credentials outside the repo, create allowlists, expose only sandbox endpoints, then run docker compose -f docker-compose.codex.yml run --rm codex-sandbox from the VM.
```

## Blocker Template

```text
Date:
Task:
Blocked by:
Why Codex stopped:
Human action needed:
```
