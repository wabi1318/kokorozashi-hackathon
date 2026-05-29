import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

type IntegrationDocRequirement = {
  integration: string;
  filePath: string;
  requiredUrls: readonly string[];
};

const root = process.cwd();
const maxAgeDays = Number.parseInt(
  process.env.INTEGRATION_DOC_MAX_AGE_DAYS ?? "14",
  10
);
const today = new Date(process.env.INTEGRATION_DOC_REVIEW_DATE ?? Date.now());

const requirements: readonly IntegrationDocRequirement[] = [
  {
    integration: "switchbot",
    filePath: "docs/references/integration-doc-reviews/switchbot.md",
    requiredUrls: [
      "https://raw.githubusercontent.com/OpenWonderLabs/SwitchBotAPI/main/README.md"
    ]
  },
  {
    integration: "healthkit",
    filePath: "docs/references/integration-doc-reviews/healthkit.md",
    requiredUrls: [
      "https://developer.apple.com/documentation/healthkit/setting-up-healthkit",
      "https://developer.apple.com/documentation/healthkit/protecting-user-privacy",
      "https://developer.apple.com/documentation/healthkit/hkhealthstore"
    ]
  },
  {
    integration: "webcam-posture",
    filePath: "docs/references/integration-doc-reviews/webcam-posture.md",
    requiredUrls: [
      "https://developer.mozilla.org/en-US/docs/Web/API/MediaDevices/getUserMedia"
    ]
  },
  {
    integration: "slack",
    filePath: "docs/references/integration-doc-reviews/slack.md",
    requiredUrls: [
      "https://docs.slack.dev/reference/methods/chat.postMessage/",
      "https://api.slack.com/messaging/webhooks",
      "https://docs.slack.dev/reference/methods/conversations.replies/",
      "https://docs.slack.dev/reference/methods/reactions.get/"
    ]
  }
] as const;

const fail = (message: string): never => {
  console.error(message);
  process.exit(1);
};

if (Number.isNaN(maxAgeDays) || maxAgeDays < 1) {
  fail("INTEGRATION_DOC_MAX_AGE_DAYS must be a positive integer.");
}

if (Number.isNaN(today.getTime())) {
  fail("INTEGRATION_DOC_REVIEW_DATE must be a valid date when provided.");
}

if (process.env.ENABLE_REAL_INTEGRATION_SANDBOX !== "true") {
  process.stdout.write(
    "Integration docs check skipped because sandbox real integration is disabled.\n"
  );
  process.exit(0);
}

const extractReviewedAt = (content: string): Date | undefined => {
  const match = /^reviewedAt:\s*(\d{4}-\d{2}-\d{2})$/m.exec(content);

  if (!match) {
    return undefined;
  }

  const reviewedAt = new Date(`${match[1]}T00:00:00.000Z`);

  return Number.isNaN(reviewedAt.getTime()) ? undefined : reviewedAt;
};

const calculateAgeDays = (reviewedAt: Date): number => {
  const dayMs = 24 * 60 * 60 * 1_000;
  const todayUtc = Date.UTC(
    today.getUTCFullYear(),
    today.getUTCMonth(),
    today.getUTCDate()
  );
  const reviewedUtc = Date.UTC(
    reviewedAt.getUTCFullYear(),
    reviewedAt.getUTCMonth(),
    reviewedAt.getUTCDate()
  );

  return Math.floor((todayUtc - reviewedUtc) / dayMs);
};

const failures: string[] = [];

for (const requirement of requirements) {
  const absolutePath = path.join(root, requirement.filePath);

  if (!existsSync(absolutePath)) {
    failures.push(`${requirement.integration}: missing ${requirement.filePath}`);
    continue;
  }

  const content = readFileSync(absolutePath, "utf8");
  const reviewedAt = extractReviewedAt(content);

  if (!reviewedAt) {
    failures.push(`${requirement.integration}: missing reviewedAt YYYY-MM-DD`);
  } else {
    const ageDays = calculateAgeDays(reviewedAt);

    if (ageDays < 0) {
      failures.push(`${requirement.integration}: reviewedAt is in the future`);
    }

    if (ageDays > maxAgeDays) {
      failures.push(
        `${requirement.integration}: doc review is ${ageDays} days old; max is ${maxAgeDays}`
      );
    }
  }

  if (!content.includes(`integration: ${requirement.integration}`)) {
    failures.push(`${requirement.integration}: integration marker is missing`);
  }

  for (const url of requirement.requiredUrls) {
    if (!content.includes(url)) {
      failures.push(`${requirement.integration}: missing official URL ${url}`);
    }
  }

  if (!content.includes("## Implementation Impact")) {
    failures.push(`${requirement.integration}: missing Implementation Impact`);
  }

  if (!content.includes("## Test Impact")) {
    failures.push(`${requirement.integration}: missing Test Impact`);
  }
}

if (failures.length > 0) {
  console.error("Integration docs check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

process.stdout.write(
  `Integration docs check passed (${requirements.length} reviews, max age ${maxAgeDays} days).\n`
);
