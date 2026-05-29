# Integration Doc Review: HealthKit

reviewedAt: 2026-05-28
integration: healthkit

## Official Source URLs

- https://developer.apple.com/documentation/healthkit/setting-up-healthkit
- https://developer.apple.com/documentation/healthkit/protecting-user-privacy
- https://developer.apple.com/documentation/healthkit/hkhealthstore

## Reviewed Sections

- HealthKit capability setup
- HealthKit availability check
- `HKHealthStore` lifecycle and authorization flow
- privacy model and per-data-type permission behavior
- usage description requirements for read and write access

## Implementation Impact

- HealthKit permission grants remain human-owned and outside Codex.
- Broker output must be a minimized health snapshot, not raw HealthKit samples.
- App copy must remain non-medical and self-management oriented.
- Slack drafts must not include sleep, HRV, health score, or raw health details.

## Test Impact

- Unit tests should cover missing/partial health snapshot fields.
- Sandbox verification must reject direct HealthKit secret env vars.
- Privacy tests should confirm health details are not included in Slack text.

## Open Questions

- Decide whether final MVP uses an iOS companion skeleton or imported minimized snapshot first.
