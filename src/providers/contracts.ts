import type {
  DeskLoopCollaborationActivity,
  EnvironmentSnapshot,
  HealthSnapshot,
  PostureSnapshot,
  WorkContextSnapshot
} from "@/src/domain/types";

export type EnvironmentProvider = {
  getLatestEnvironmentSnapshot: () => Promise<EnvironmentSnapshot>;
};

export type HealthProvider = {
  getLatestHealthSnapshot: () => Promise<HealthSnapshot>;
};

export type PostureProvider = {
  getLatestPostureSnapshot: () => Promise<PostureSnapshot>;
};

export type WorkContextProvider = {
  getLatestWorkContextSnapshot: () => Promise<WorkContextSnapshot>;
};

export type CollaborationProvider = {
  getLatestCollaborationActivity: () => Promise<DeskLoopCollaborationActivity>;
};

export type DeskLoopProviders = {
  environment: EnvironmentProvider;
  health: HealthProvider;
  posture: PostureProvider;
  work: WorkContextProvider;
  collaboration: CollaborationProvider;
};
