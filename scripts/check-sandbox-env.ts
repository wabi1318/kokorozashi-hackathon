const directSecretEnvNames = [
  "OPENAI_API_KEY",
  "SLACK_BOT_TOKEN",
  "SLACK_WEBHOOK_URL",
  "SWITCHBOT_TOKEN",
  "SWITCHBOT_SECRET",
  "SWITCHBOT_DEVICE_ID",
  "HEALTHKIT_SHARED_SECRET",
  "SUPABASE_SERVICE_ROLE_KEY"
] as const;

const requiredSandboxEnvNames = [
  "SANDBOX_BROKER_BASE_URL",
  "SANDBOX_SLACK_DESTINATIONS",
  "SANDBOX_SWITCHBOT_READ_DEVICE_IDS"
] as const;

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

if (process.env.ENABLE_REAL_INTEGRATION_SANDBOX !== "true") {
  fail("Set ENABLE_REAL_INTEGRATION_SANDBOX=true before running verify:sandbox.");
}

const leakedSecretNames = directSecretEnvNames.filter((name) => {
  const value = process.env[name];

  return typeof value === "string" && value.length > 0;
});

if (leakedSecretNames.length > 0) {
  fail(
    `Direct secret env vars are not allowed in Codex sandbox mode: ${leakedSecretNames.join(", ")}`
  );
}

const missingSandboxEnvNames = requiredSandboxEnvNames.filter((name) => {
  const value = process.env[name];

  return typeof value !== "string" || value.length === 0;
});

if (missingSandboxEnvNames.length > 0) {
  fail(
    `Missing sandbox broker env vars: ${missingSandboxEnvNames.join(", ")}`
  );
}

process.stdout.write("Sandbox env check passed.\n");
