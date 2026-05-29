# Device Integrations

## Strategy

All real integrations stay behind provider interfaces. The app must work in demo mode without Apple Watch, SwitchBot, webcam, Slack, Supabase, or OpenAI credentials.

Codex may automate real integrations only through the real-integration sandbox broker. Direct real API tokens are never exposed to Codex, tests, `.codex/`, MCP config, or container env.

## Providers

| Input | Provider | Preliminary | Final |
|---|---|---|---|
| CO2 / temperature / humidity | EnvironmentProvider | mock/manual, optional SwitchBot | SwitchBot real provider |
| steps / sleep / HRV | HealthProvider | mock | HealthKit skeleton or snapshot |
| sitting / forward head / leaning | PostureProvider | mock/manual | browser-local posture event |
| focus block / breaks / blocked tasks | WorkContextProvider | mock/manual | partial work-log capture |
| DeskLoop collaboration actions | CollaborationProvider | mock/manual | DeskLoop post records with optional thread/reaction checks |

## Sandbox Broker Areas

Codex may automate:

- Slack posting to allowlisted sandbox channels
- SwitchBot reads from allowlisted sandbox sensors
- SwitchBot commands for allowlisted sandbox devices only
- minimized HealthKit snapshots exposed by the broker
- browser-local posture events without raw frame storage

Human-only:

- production HealthKit permission grants and raw health exports
- production SwitchBot token setup and non-sandbox device control
- raw webcam frames
- production Slack token setup and non-sandbox posting
- production OpenAI, Supabase, cloud, or personal credentials

## Camera Policy

- browser-local posture processing only
- no raw frame storage
- no raw frame upload
- persist only aggregate posture counters
- provide manual/mock fallback

## SwitchBot Policy

- real token and secret are never available to Codex
- preliminary demo uses mock by default
- sandbox mode may read allowlisted CO2 / temperature / humidity sensors
- sandbox mode may control only allowlisted disposable or demo devices

## HealthKit Policy

- preliminary demo uses mock values
- final demo may use an iOS companion skeleton or broker-minimized snapshot
- health data remains user-visible only
- Slack drafts never include sleep, HRV, health score, or similar details
