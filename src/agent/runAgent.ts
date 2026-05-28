import { mockDeskLoopProviders } from "@/src/providers/mock";
import {
  calculateRemoteWorkReadiness,
  calculateRiskBreakdown,
  detectPrimaryBottleneck
} from "@/src/domain/scoring";
import { createRecommendation } from "@/src/domain/recommendations";
import type { AgentContext, AgentRun } from "@/src/domain/types";
import type { DeskLoopProviders } from "@/src/providers/contracts";

const now = "2026-05-27T10:03:00.000+09:00";

export const getAgentContext = async (
  providers: DeskLoopProviders = mockDeskLoopProviders
): Promise<AgentContext> => ({
  environment: await providers.environment.getLatestEnvironmentSnapshot(),
  health: await providers.health.getLatestHealthSnapshot(),
  posture: await providers.posture.getLatestPostureSnapshot(),
  work: await providers.work.getLatestWorkContextSnapshot(),
  collaboration: await providers.collaboration.getLatestCollaborationActivity()
});

export const getDemoAgentContext = async (): Promise<AgentContext> =>
  getAgentContext(mockDeskLoopProviders);

export const runDemoAgent = async (): Promise<AgentRun> => {
  const context = await getDemoAgentContext();
  const score = calculateRemoteWorkReadiness(context);
  const riskBreakdown = calculateRiskBreakdown(context);
  const bottleneck = detectPrimaryBottleneck(riskBreakdown);
  const recommendation = createRecommendation(bottleneck, context, score);

  return {
    id: "demo-agent-run-001",
    startedAt: context.environment.capturedAt,
    completedAt: now,
    observed: context,
    score,
    riskBreakdown,
    recommendation,
    trace: [
      {
        phase: "observe",
        title: "Observed",
        details: [
          `CO2: ${context.environment.co2Ppm} ppm`,
          `Sitting: ${Math.round(context.posture.stillSittingSeconds / 60)} min`,
          `Sleep: ${Math.floor((context.health.sleepMinutesLastNight ?? 0) / 60)}h ${(context.health.sleepMinutesLastNight ?? 0) % 60}m`,
          `Pending reviews: ${context.work.pendingReviews}`,
          `Slack consulted today: ${context.work.slackConsultedToday ? "yes" : "no"}`,
          `DeskLoop pending actions: ${context.collaboration.pendingDeskLoopActionCount}`
        ]
      },
      {
        phase: "reason",
        title: "Interpreted",
        details: [
          `Primary bottleneck: ${bottleneck}`,
          `Environment load: ${riskBreakdown.environment_load}`,
          `Focus fatigue: ${riskBreakdown.focus_fatigue}`,
          `Collaboration stall: ${riskBreakdown.collaboration_stall}`
        ]
      },
      {
        phase: "act",
        title: "Recommended",
        details: [
          recommendation.primaryAction.label,
          recommendation.primaryAction.reason,
          recommendation.optionalSlackDraft
            ? "Slack draft requires user approval"
            : "No Slack draft needed"
        ]
      },
      {
        phase: "reflect",
        title: "Reflection target",
        details: [
          "Record done / later / not needed feedback.",
          "Do not send health details, posture details, or productivity scores to Slack."
        ]
      }
    ]
  };
};
