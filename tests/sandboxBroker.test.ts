import { describe, expect, it } from "vitest";
import {
  redactSandboxLogText,
  validateSandboxSlackPost,
  validateSwitchBotSandboxAction,
  type SandboxBrokerPolicy
} from "@/src/integrations/sandboxBroker";

const policy: SandboxBrokerPolicy = {
  allowedSlackDestinations: ["#deskloop-sandbox"],
  allowedSwitchBotReadDeviceIds: ["sandbox-co2-sensor"],
  allowedSwitchBotCommandDeviceIds: ["sandbox-desk-lamp"],
  allowedSwitchBotCommands: ["press"]
};

describe("sandbox broker policy", () => {
  it("allows approved Slack posts to sandbox destinations", () => {
    const decision = validateSandboxSlackPost(
      {
        destination: "#deskloop-sandbox",
        text: "レビュー依頼です。provider境界を10分だけ確認してほしいです。",
        approval: "sandbox_policy",
        containsSensitiveTelemetry: false
      },
      policy
    );

    expect(decision.allowed).toBe(true);
  });

  it("rejects Slack posts outside the sandbox", () => {
    const outsideSandbox = validateSandboxSlackPost(
      {
        destination: "#general",
        text: "相談依頼です。",
        approval: "sandbox_policy",
        containsSensitiveTelemetry: false
      },
      policy
    );

    expect(outsideSandbox.allowed).toBe(false);
  });

  it("rejects Slack text with telemetry or secret-like values", () => {
    const telemetry = validateSandboxSlackPost(
      {
        destination: "#deskloop-sandbox",
        text: "CO2 is 1320 ppm.",
        approval: "sandbox_policy",
        containsSensitiveTelemetry: false
      },
      policy
    );
    const secret = validateSandboxSlackPost(
      {
        destination: "#deskloop-sandbox",
        text: `temporary value ${["sk", "12345678901234567890"].join("-")}`,
        approval: "sandbox_policy",
        containsSensitiveTelemetry: false
      },
      policy
    );

    expect(telemetry.allowed).toBe(false);
    expect(secret.allowed).toBe(false);
  });

  it("limits SwitchBot reads and commands to allowed sandbox devices", () => {
    const allowedRead = validateSwitchBotSandboxAction(
      {
        kind: "read_environment",
        deviceId: "sandbox-co2-sensor"
      },
      policy
    );
    const deniedCommand = validateSwitchBotSandboxAction(
      {
        kind: "control_device",
        deviceId: "personal-light",
        command: "press"
      },
      policy
    );

    expect(allowedRead.allowed).toBe(true);
    expect(deniedCommand.allowed).toBe(false);
  });

  it("redacts secret-like values before logging", () => {
    const redacted = redactSandboxLogText(
      ["webhook https://hooks.slack.com", "services", "T000", "B000", "abc"].join(
        "/"
      )
    );

    expect(redacted).toBe("webhook [REDACTED_SECRET]");
  });
});
