# DeskLoop Agent Specification

## Agent Identity

Display name: `DeskLoop Productivity Agent`

Internal name: `deskloop-care-agent`

## Agent Loop

```text
Observe
  Read Environment / Health / Posture / Work / Collaboration snapshots.

Reason
  Combine deterministic score and work context to interpret bottlenecks.

Act
  Present one immediate action, optional alternatives, and Slack draft.

Reflect
  Record feedback and use it as future recommendation context.
```

## Why AI Is Needed

Simple rules can handle isolated cases such as "CO2 is high" or "sitting time is long". DeskLoop needs an agent because the actual decision depends on combined context:

- CO2 is high while work has continued without a break
- sleep is short and blocked tasks are being held alone
- pending reviews exist while the user keeps trying to focus
- planned end time is near but progress has not been shared

The agent's job is to choose the lowest-cost action with the highest expected effect on recovery, collaboration, and work boundary.

The final implementation can use OpenAI tool/function calling so the model receives tool outputs from application-owned providers and returns a structured recommendation. The preliminary MVP may keep this deterministic while preserving the same boundary.

## Tools

```ts
type DeskLoopAgentTools = {
  getLatestEnvironmentSnapshot: () => Promise<EnvironmentSnapshot>;
  getLatestHealthSnapshot: () => Promise<HealthSnapshot>;
  getLatestPostureSnapshot: () => Promise<PostureSnapshot>;
  getLatestWorkContextSnapshot: () => Promise<WorkContextSnapshot>;
  getLatestCollaborationActivity: () => Promise<DeskLoopCollaborationActivity>;
  calculateRemoteWorkReadiness: (
    input: AgentContext
  ) => Promise<RemoteWorkReadinessScore>;
  createCarePlan: (input: AgentContext) => Promise<AgentRecommendation>;
  createSlackDraft: (input: SlackDraftRequest) => Promise<SlackDraft>;
  logUserFeedback: (feedback: UserFeedback) => Promise<void>;
};
```

Preliminary implementation may use deterministic local functions while preserving the same tool boundary. OpenAI Responses API tool calling can be introduced behind this boundary later.

`DeskLoopCollaborationActivity` is not a Slack workspace snapshot. It is derived
from DeskLoop's own review/help/progress/end-of-day post records. Optional Slack
reads may check thread replies or reactions for stored DeskLoop message
timestamps only.

## Output Schema

```ts
type ProductivityBottleneck =
  | "environment_load"
  | "recovery_debt"
  | "posture_fixation"
  | "focus_fatigue"
  | "collaboration_stall"
  | "boundary_drift";

type AgentRecommendation = {
  bottleneck: ProductivityBottleneck;
  summary: string;
  explanation: string;
  primaryAction: {
    label: string;
    durationMinutes: number;
    reason: string;
    expectedEffect: string;
  };
  alternatives: Array<{
    label: string;
    reason: string;
  }>;
  optionalSlackDraft?: {
    text: string;
    target: "dm" | "channel" | "thread";
    requiresUserApproval: true;
  };
  safetyNote: string;
};
```

## Bottleneck Semantics

| Bottleneck | Meaning | Typical action |
|---|---|---|
| `environment_load` | CO2, temperature, or humidity is making work harder | ventilation, short walk |
| `recovery_debt` | low sleep, low movement, or long sitting suggests recovery debt | small recovery block |
| `posture_fixation` | posture counters indicate fixed posture | posture reset |
| `focus_fatigue` | long focus block, skipped break, or blocked tasks | pause and restate blocker |
| `collaboration_stall` | review/consultation loop is stuck | Slack consultation or review draft |
| `boundary_drift` | workday ending boundary is unclear | end-of-day summary |

## Agent Run Trace

Every run should explain:

1. Observed: key signals such as CO2, sitting, sleep, pending reviews, progress sharing
2. Interpreted: primary bottleneck and important risk breakdown
3. Recommended: one primary action and optional Slack draft
4. Reflected: feedback target and privacy/safety reminder

## Guardrails

| Rule | Requirement |
|---|---|
| G-01 | Do not use medical diagnosis, stress diagnosis, burnout prediction, or disease prediction language |
| G-02 | Slack post output must require explicit user approval |
| G-03 | Do not include raw HealthKit data, camera-derived details, posture details, CO2 details, or scores in Slack text |
| G-04 | Do not produce company, manager, or team-facing individual productivity evaluation |
| G-05 | Recommendations must evaluate actions and conditions, not personal ability or laziness |
| G-06 | If health concern wording is needed, keep it general and do not over-direct medical behavior |
| G-07 | Do not infer pending reviews, consultation status, or productivity from broad Slack history |

## Current MVP Mapping

- `src/agent/runAgent.ts` implements deterministic Observe / Reason / Act / Reflect.
- `src/domain/scoring.ts` keeps scoring pure.
- `src/domain/recommendations.ts` creates action and Slack draft text.
- `src/ui/Dashboard.tsx` renders score, trace, recommendation, draft, and feedback.

## References

- OpenAI Function Calling guide: https://developers.openai.com/api/docs/guides/function-calling
