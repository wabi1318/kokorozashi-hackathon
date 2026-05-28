export type IsoDateTime = string;

export type SnapshotSource = "mock" | "manual";

export type ProductivityBottleneck =
  | "environment_load"
  | "recovery_debt"
  | "posture_fixation"
  | "focus_fatigue"
  | "collaboration_stall"
  | "boundary_drift";

export type EnvironmentSnapshot = {
  capturedAt: IsoDateTime;
  co2Ppm: number;
  temperatureC: number;
  humidityPercent: number;
  source: SnapshotSource | "switchbot";
};

export type HealthSnapshot = {
  capturedAt: IsoDateTime;
  stepsToday?: number;
  standHours?: number;
  activeEnergyKcal?: number;
  sleepMinutesLastNight?: number;
  hrvSdnnMs?: number;
  source: SnapshotSource | "healthkit";
};

export type PostureSnapshot = {
  capturedAt: IsoDateTime;
  stillSittingSeconds: number;
  forwardHeadSeconds: number;
  leaningSeconds: number;
  source: SnapshotSource | "browser-local";
};

export type WorkContextSnapshot = {
  capturedAt: IsoDateTime;
  focusBlockMinutes: number;
  breakSkippedMinutes: number;
  blockedTaskCount: number;
  pendingReviews: number;
  progressSharedToday: boolean;
  slackConsultedToday: boolean;
  plannedEndTime?: string;
};

export type DeskLoopCollaborationActivity = {
  capturedAt: IsoDateTime;
  postedReviewRequestToday: boolean;
  postedHelpRequestToday: boolean;
  postedProgressShareToday: boolean;
  postedEndOfDaySummaryToday: boolean;
  lastDeskLoopPostAt?: IsoDateTime;
  pendingDeskLoopActionCount: number;
  source: SnapshotSource | "slack";
};

export type AgentContext = {
  environment: EnvironmentSnapshot;
  health: HealthSnapshot;
  posture: PostureSnapshot;
  work: WorkContextSnapshot;
  collaboration: DeskLoopCollaborationActivity;
};

export type RemoteWorkReadinessScore = {
  total: number;
  focusReadiness: number;
  collaborationFlow: number;
  recoveryDebt: number;
  environmentLoad: number;
  boundaryDrift: number;
};

export type RiskBreakdown = {
  environment_load: number;
  recovery_debt: number;
  posture_fixation: number;
  focus_fatigue: number;
  collaboration_stall: number;
  boundary_drift: number;
};

export type AgentRecommendation = {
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

export type AgentRunTraceStep = {
  phase: "observe" | "reason" | "act" | "reflect";
  title: string;
  details: string[];
};

export type UserFeedback = "done" | "later" | "not_needed";

export type AgentRun = {
  id: string;
  startedAt: IsoDateTime;
  completedAt: IsoDateTime;
  observed: AgentContext;
  score: RemoteWorkReadinessScore;
  riskBreakdown: RiskBreakdown;
  recommendation: AgentRecommendation;
  trace: AgentRunTraceStep[];
  userFeedback?: UserFeedback;
};
