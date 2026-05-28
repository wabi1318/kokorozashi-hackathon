import type {
  DeskLoopCollaborationActivity,
  EnvironmentSnapshot,
  HealthSnapshot,
  PostureSnapshot
} from "@/src/domain/types";

export type SandboxBrokerAction =
  | "slack.post"
  | "switchbot.read_environment"
  | "switchbot.control_device"
  | "health.snapshot"
  | "posture.event";

export type SandboxDecision =
  | {
      allowed: true;
      reason: string;
    }
  | {
      allowed: false;
      reason: string;
    };

export type SwitchBotSandboxCommand = "turn_on" | "turn_off" | "press";

export type SlackSandboxPostRequest = {
  destination: string;
  text: string;
  approval: "sandbox_policy" | "user";
  containsSensitiveTelemetry: boolean;
};

export type SlackDeskLoopActionType =
  | "review_request"
  | "help_request"
  | "progress_share"
  | "end_of_day_summary";

export type SlackDeskLoopPostRecord = {
  actionType: SlackDeskLoopActionType;
  destination: string;
  channelId: string;
  messageTs: string;
  postedAt: string;
};

export type SwitchBotSandboxActionRequest =
  | {
      kind: "read_environment";
      deviceId: string;
    }
  | {
      kind: "control_device";
      deviceId: string;
      command: SwitchBotSandboxCommand;
    };

export type SandboxBrokerPolicy = {
  allowedSlackDestinations: readonly string[];
  allowedSwitchBotReadDeviceIds: readonly string[];
  allowedSwitchBotCommandDeviceIds: readonly string[];
  allowedSwitchBotCommands: readonly SwitchBotSandboxCommand[];
};

export type SandboxBrokerActionResult = {
  action: SandboxBrokerAction;
  allowed: boolean;
  reason: string;
  recordedAt: string;
  brokerTraceId: string;
};

export type SandboxBrokerClient = {
  getLatestEnvironmentSnapshot: () => Promise<EnvironmentSnapshot>;
  getLatestHealthSnapshot: () => Promise<HealthSnapshot>;
  getLatestPostureSnapshot: () => Promise<PostureSnapshot>;
  getLatestCollaborationActivity: () => Promise<DeskLoopCollaborationActivity>;
  postSlackMessage: (
    request: SlackSandboxPostRequest
  ) => Promise<SandboxBrokerActionResult>;
  runSwitchBotAction: (
    request: SwitchBotSandboxActionRequest
  ) => Promise<SandboxBrokerActionResult>;
};

export const defaultSandboxBrokerPolicy: SandboxBrokerPolicy = {
  allowedSlackDestinations: ["#deskloop-sandbox"],
  allowedSwitchBotReadDeviceIds: [],
  allowedSwitchBotCommandDeviceIds: [],
  allowedSwitchBotCommands: []
};

const sensitiveSlackTextPattern =
  /(co2|ppm|hrv|readiness|productivity score|睡眠|姿勢|健康スコア|生産性スコア)/i;

const secretLikeTextSource =
  "(xox[baprs]-[A-Za-z0-9-]+|sk-[A-Za-z0-9]{20,}|https:\\/\\/hooks\\.slack\\.com\\/services\\/[A-Za-z0-9/]+)";
const secretLikeTextPattern = new RegExp(secretLikeTextSource);
const secretLikeTextRedactionPattern = new RegExp(secretLikeTextSource, "g");

const hasAllowedValue = (
  allowedValues: readonly string[],
  value: string
): boolean => allowedValues.includes(value);

export const validateSandboxSlackPost = (
  request: SlackSandboxPostRequest,
  policy: SandboxBrokerPolicy
): SandboxDecision => {
  if (!hasAllowedValue(policy.allowedSlackDestinations, request.destination)) {
    return {
      allowed: false,
      reason: "Slack destination is outside the sandbox allowlist."
    };
  }

  if (request.containsSensitiveTelemetry) {
    return {
      allowed: false,
      reason: "Slack text is marked as containing sensitive telemetry."
    };
  }

  if (sensitiveSlackTextPattern.test(request.text)) {
    return {
      allowed: false,
      reason: "Slack text appears to contain health, posture, CO2, or score details."
    };
  }

  if (secretLikeTextPattern.test(request.text)) {
    return {
      allowed: false,
      reason: "Slack text appears to contain a secret value."
    };
  }

  return {
    allowed: true,
    reason: `Slack post is limited to an approved sandbox destination by ${request.approval}.`
  };
};

export const validateSwitchBotSandboxAction = (
  request: SwitchBotSandboxActionRequest,
  policy: SandboxBrokerPolicy
): SandboxDecision => {
  if (request.kind === "read_environment") {
    return hasAllowedValue(policy.allowedSwitchBotReadDeviceIds, request.deviceId)
      ? {
          allowed: true,
          reason: "SwitchBot read is limited to an allowed sandbox device."
        }
      : {
          allowed: false,
          reason: "SwitchBot read device is outside the sandbox allowlist."
        };
  }

  if (!hasAllowedValue(policy.allowedSwitchBotCommandDeviceIds, request.deviceId)) {
    return {
      allowed: false,
      reason: "SwitchBot command device is outside the sandbox allowlist."
    };
  }

  if (!policy.allowedSwitchBotCommands.includes(request.command)) {
    return {
      allowed: false,
      reason: "SwitchBot command is outside the sandbox allowlist."
    };
  }

  return {
    allowed: true,
    reason: "SwitchBot command is limited to an allowed sandbox device and command."
  };
};

export const redactSandboxLogText = (text: string): string =>
  text.replace(secretLikeTextRedactionPattern, "[REDACTED_SECRET]");
