import { demoAgentContext } from "@/src/demo/fixtures";
import type {
  DeskLoopCollaborationActivity,
  EnvironmentSnapshot,
  HealthSnapshot,
  PostureSnapshot,
  WorkContextSnapshot
} from "@/src/domain/types";
import type { DeskLoopProviders } from "@/src/providers/contracts";

export const getLatestEnvironmentSnapshot =
  async (): Promise<EnvironmentSnapshot> => demoAgentContext.environment;

export const getLatestHealthSnapshot = async (): Promise<HealthSnapshot> =>
  demoAgentContext.health;

export const getLatestPostureSnapshot = async (): Promise<PostureSnapshot> =>
  demoAgentContext.posture;

export const getLatestWorkContextSnapshot =
  async (): Promise<WorkContextSnapshot> => demoAgentContext.work;

export const getLatestCollaborationActivity =
  async (): Promise<DeskLoopCollaborationActivity> =>
    demoAgentContext.collaboration;

export const mockDeskLoopProviders: DeskLoopProviders = {
  environment: {
    getLatestEnvironmentSnapshot
  },
  health: {
    getLatestHealthSnapshot
  },
  posture: {
    getLatestPostureSnapshot
  },
  work: {
    getLatestWorkContextSnapshot
  },
  collaboration: {
    getLatestCollaborationActivity
  }
};
