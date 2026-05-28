import type {
  AgentContext,
  ProductivityBottleneck,
  RemoteWorkReadinessScore,
  RiskBreakdown
} from "./types";

const SCORE_MIN = 0;
const SCORE_MAX = 100;
const LONG_FOCUS_BLOCK_MINUTES = 75;
const LONG_SITTING_SECONDS = 5_400;
const TARGET_SLEEP_MINUTES = 420;
const MIN_STEPS_FOR_WORKDAY = 2_000;

const clampScore = (value: number): number =>
  Math.min(SCORE_MAX, Math.max(SCORE_MIN, Math.round(value)));

const calculateEnvironmentLoad = (context: AgentContext): number => {
  const co2Load = (context.environment.co2Ppm - 650) / 8;
  const temperatureLoad = Math.abs(context.environment.temperatureC - 23) * 5;
  const humidityLoad = Math.abs(context.environment.humidityPercent - 45) * 1.2;

  return clampScore(co2Load + temperatureLoad + humidityLoad);
};

const calculateRecoveryDebt = (context: AgentContext): number => {
  const sleepMinutes = context.health.sleepMinutesLastNight ?? TARGET_SLEEP_MINUTES;
  const stepsToday = context.health.stepsToday ?? MIN_STEPS_FOR_WORKDAY;
  const sleepDebt = Math.max(0, TARGET_SLEEP_MINUTES - sleepMinutes) / 2.5;
  const movementDebt = Math.max(0, MIN_STEPS_FOR_WORKDAY - stepsToday) / 35;
  const sittingDebt = context.posture.stillSittingSeconds / 180;

  return clampScore(sleepDebt + movementDebt + sittingDebt);
};

const calculatePostureFixation = (context: AgentContext): number => {
  const sittingLoad =
    context.posture.stillSittingSeconds > LONG_SITTING_SECONDS
      ? 42
      : context.posture.stillSittingSeconds / 160;
  const forwardHeadLoad = context.posture.forwardHeadSeconds / 120;
  const leaningLoad = context.posture.leaningSeconds / 150;

  return clampScore(sittingLoad + forwardHeadLoad + leaningLoad);
};

const calculateFocusFatigue = (context: AgentContext): number => {
  const focusLoad =
    context.work.focusBlockMinutes > LONG_FOCUS_BLOCK_MINUTES
      ? 38 + (context.work.focusBlockMinutes - LONG_FOCUS_BLOCK_MINUTES) * 0.7
      : context.work.focusBlockMinutes * 0.35;
  const skippedBreakLoad = context.work.breakSkippedMinutes * 0.9;
  const blockedTaskLoad = context.work.blockedTaskCount * 16;

  return clampScore(focusLoad + skippedBreakLoad + blockedTaskLoad);
};

const calculateCollaborationStall = (context: AgentContext): number => {
  const reviewLoad = context.work.pendingReviews * 18;
  const blockedTaskLoad = context.work.blockedTaskCount * 18;
  const consultationLoad = context.work.slackConsultedToday ? 0 : 18;
  const progressLoad = context.work.progressSharedToday ? 0 : 12;

  return clampScore(reviewLoad + blockedTaskLoad + consultationLoad + progressLoad);
};

const calculateBoundaryDrift = (context: AgentContext): number => {
  const hasEndTime = Boolean(context.work.plannedEndTime);
  const progressLoad = context.work.progressSharedToday ? 0 : 22;
  const focusLoad = context.work.focusBlockMinutes > 90 ? 24 : 8;
  const endTimeLoad = hasEndTime ? 0 : 18;

  return clampScore(progressLoad + focusLoad + endTimeLoad);
};

export const calculateRiskBreakdown = (context: AgentContext): RiskBreakdown => ({
  environment_load: calculateEnvironmentLoad(context),
  recovery_debt: calculateRecoveryDebt(context),
  posture_fixation: calculatePostureFixation(context),
  focus_fatigue: calculateFocusFatigue(context),
  collaboration_stall: calculateCollaborationStall(context),
  boundary_drift: calculateBoundaryDrift(context)
});

export const calculateRemoteWorkReadiness = (
  context: AgentContext
): RemoteWorkReadinessScore => {
  const risk = calculateRiskBreakdown(context);
  const averageRisk =
    (risk.environment_load +
      risk.recovery_debt +
      risk.posture_fixation +
      risk.focus_fatigue +
      risk.collaboration_stall +
      risk.boundary_drift) /
    6;

  return {
    total: clampScore(100 - averageRisk),
    focusReadiness: clampScore(100 - risk.focus_fatigue),
    collaborationFlow: clampScore(100 - risk.collaboration_stall),
    recoveryDebt: risk.recovery_debt,
    environmentLoad: risk.environment_load,
    boundaryDrift: risk.boundary_drift
  };
};

export const detectPrimaryBottleneck = (
  riskBreakdown: RiskBreakdown
): ProductivityBottleneck => {
  const entries = Object.entries(riskBreakdown) as Array<
    [ProductivityBottleneck, number]
  >;

  return entries.sort((left, right) => right[1] - left[1])[0][0];
};
