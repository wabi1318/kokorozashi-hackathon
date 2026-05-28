import { describe, expect, it } from "vitest";
import { demoAgentContext } from "@/src/demo/fixtures";
import { createRecommendation } from "@/src/domain/recommendations";
import type { ProductivityBottleneck } from "@/src/domain/types";
import { calculateRemoteWorkReadiness } from "@/src/domain/scoring";

const bottlenecks: ProductivityBottleneck[] = [
  "environment_load",
  "recovery_debt",
  "posture_fixation",
  "focus_fatigue",
  "collaboration_stall",
  "boundary_drift"
];

describe("DeskLoop recommendations", () => {
  it("creates a safe user-facing recommendation for every bottleneck", () => {
    const score = calculateRemoteWorkReadiness(demoAgentContext);

    for (const bottleneck of bottlenecks) {
      const recommendation = createRecommendation(
        bottleneck,
        demoAgentContext,
        score
      );

      expect(recommendation.bottleneck).toBe(bottleneck);
      expect(recommendation.primaryAction.label.length).toBeGreaterThan(0);
      expect(recommendation.primaryAction.durationMinutes).toBeGreaterThan(0);
      expect(recommendation.safetyNote).toContain("医療診断");
      expect(recommendation.safetyNote).toContain("人事評価");
    }
  });

  it("keeps Slack draft content free from sensitive telemetry", () => {
    const score = calculateRemoteWorkReadiness(demoAgentContext);

    for (const bottleneck of bottlenecks) {
      const recommendation = createRecommendation(
        bottleneck,
        demoAgentContext,
        score
      );
      const text = recommendation.optionalSlackDraft?.text ?? "";

      expect(text).not.toMatch(/CO2|ppm|睡眠|姿勢|健康スコア|生産性スコア/i);
    }
  });
});
