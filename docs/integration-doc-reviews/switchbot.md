# Integration Doc Review: SwitchBot

reviewedAt: 2026-05-28
integration: switchbot

## Official Source URLs

- https://raw.githubusercontent.com/OpenWonderLabs/SwitchBotAPI/main/README.md

## Reviewed Sections

- API v1.1 introduction and migration note
- authentication with token, secret key, timestamp, nonce, and signature
- request headers and daily request-limit guidance
- device list, device status, and CO2 / temperature / humidity device sections
- device command sections and sandbox control boundary

## Implementation Impact

- DeskLoop app code must not hold SwitchBot token, secret, or device ID.
- SwitchBot real reads must go through the sandbox broker and return normalized `EnvironmentSnapshot` data.
- Command support must remain allowlisted to disposable sandbox devices.
- Provider code must tolerate unsupported device types and missing CO2 fields.

## Test Impact

- Unit tests should cover device response normalization and unsupported device fallback.
- Sandbox verification must reject direct SwitchBot secret env vars.
- Sandbox broker tests must verify read and command allowlists.

## Open Questions

- Confirm the exact sandbox device type and status fields before implementing the first real provider.
