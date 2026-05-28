import type { AgentContext } from "@/src/domain/types";

const capturedAt = "2026-05-27T10:00:00.000+09:00";

export const demoAgentContext: AgentContext = {
  environment: {
    capturedAt,
    co2Ppm: 1_320,
    temperatureC: 25.6,
    humidityPercent: 62,
    source: "mock"
  },
  health: {
    capturedAt,
    stepsToday: 620,
    standHours: 1,
    activeEnergyKcal: 80,
    sleepMinutesLastNight: 340,
    hrvSdnnMs: 38,
    source: "mock"
  },
  posture: {
    capturedAt,
    stillSittingSeconds: 4_920,
    forwardHeadSeconds: 2_400,
    leaningSeconds: 1_100,
    source: "mock"
  },
  work: {
    capturedAt,
    focusBlockMinutes: 96,
    breakSkippedMinutes: 42,
    blockedTaskCount: 1,
    pendingReviews: 2,
    progressSharedToday: false,
    slackConsultedToday: false,
    plannedEndTime: "18:30"
  },
  collaboration: {
    capturedAt,
    postedReviewRequestToday: false,
    postedHelpRequestToday: false,
    postedProgressShareToday: false,
    postedEndOfDaySummaryToday: false,
    pendingDeskLoopActionCount: 0,
    source: "mock"
  }
};
