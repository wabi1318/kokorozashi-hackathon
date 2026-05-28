import { describe, expect, it } from "vitest";
import { demoAgentContext } from "@/src/demo/fixtures";
import {
  calculateRemoteWorkReadiness,
  calculateRiskBreakdown,
  detectPrimaryBottleneck
} from "@/src/domain/scoring";

describe("DeskLoop scoring", () => {
  it("keeps readiness score inside the 0-100 range", () => {
    const score = calculateRemoteWorkReadiness(demoAgentContext);

    expect(score.total).toBeGreaterThanOrEqual(0);
    expect(score.total).toBeLessThanOrEqual(100);
    expect(score.focusReadiness).toBeGreaterThanOrEqual(0);
    expect(score.focusReadiness).toBeLessThanOrEqual(100);
  });

  it("detects collaboration or focus risks for the demo scenario", () => {
    const risk = calculateRiskBreakdown(demoAgentContext);
    const bottleneck = detectPrimaryBottleneck(risk);

    expect(["environment_load", "collaboration_stall", "focus_fatigue"]).toContain(
      bottleneck
    );
    expect(risk.collaboration_stall).toBeGreaterThan(50);
    expect(risk.focus_fatigue).toBeGreaterThan(50);
  });

  it("does not use meeting or calendar fields in work context", () => {
    const workKeys = Object.keys(demoAgentContext.work);

    expect(workKeys).toContain("slackConsultedToday");
    expect(workKeys).toContain("breakSkippedMinutes");
    expect(workKeys).not.toContain(["meetings", "Today"].join(""));
    expect(workKeys).not.toContain(
      ["back", "To", "Back", "Meeting", "Minutes"].join("")
    );
  });

  it("keeps Slack API-derived review state out of collaboration activity", () => {
    const collaborationKeys = Object.keys(demoAgentContext.collaboration);

    expect(collaborationKeys).toContain("pendingDeskLoopActionCount");
    expect(collaborationKeys).toContain("postedHelpRequestToday");
    expect(collaborationKeys).not.toContain("pendingReviews");
    expect(collaborationKeys).not.toContain("blockedTaskCount");
    expect(collaborationKeys).not.toContain("helpRequestedToday");
  });
});
