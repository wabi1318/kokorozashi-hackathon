# Integration Doc Review: Webcam Posture

reviewedAt: 2026-05-28
integration: webcam-posture

## Official Source URLs

- https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia

## Reviewed Sections

- secure context requirement
- user permission requirement
- top-level document and Permissions Policy behavior
- `NotAllowedError`, `NotFoundError`, `NotReadableError`, and constraint errors
- privacy and browser indicator requirements

## Implementation Impact

- Webcam posture must run browser-local and produce derived posture events only.
- Raw frames, videos, blobs, and screenshots must not be stored or uploaded.
- App must provide mock/manual fallback when permission is unavailable.
- Permission prompts must be tied to an explicit user action.

## Test Impact

- Browser tests should mock permission allowed, denied, and unavailable states.
- Architecture check should continue blocking raw frame storage or upload APIs.
- UI tests should confirm manual fallback remains usable.

## Open Questions

- Decide whether the first posture implementation uses browser APIs directly or a local-only model wrapper.
