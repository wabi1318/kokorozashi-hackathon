import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

type UiArtifact = {
  capturedAt: string;
  screenshots: {
    dashboard: string;
    privacy: string;
  };
  tracePath: string;
  consoleErrors: string[];
  pageErrors: string[];
  journeys: string[];
  slackCopyButtonEnabled: boolean;
  feedbackState: string;
};

const root = process.cwd();
const artifactPath = path.join(root, "test-results/ui-legibility/latest.json");

const isStringArray = (value: unknown): value is string[] =>
  Array.isArray(value) && value.every((item) => typeof item === "string");

const isUiArtifact = (value: unknown): value is UiArtifact => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<UiArtifact>;

  return (
    typeof candidate.capturedAt === "string" &&
    typeof candidate.tracePath === "string" &&
    typeof candidate.slackCopyButtonEnabled === "boolean" &&
    typeof candidate.feedbackState === "string" &&
    isStringArray(candidate.consoleErrors) &&
    isStringArray(candidate.pageErrors) &&
    isStringArray(candidate.journeys) &&
    Boolean(candidate.screenshots) &&
    typeof candidate.screenshots?.dashboard === "string" &&
    typeof candidate.screenshots?.privacy === "string"
  );
};

const fail = (message: string): never => {
  console.error(`UI artifact check failed: ${message}`);
  process.exit(1);
};

if (!existsSync(artifactPath)) {
  fail("missing test-results/ui-legibility/latest.json");
}

const parsedArtifact = JSON.parse(readFileSync(artifactPath, "utf8")) as unknown;
if (!isUiArtifact(parsedArtifact)) {
  fail("latest.json has an unexpected shape");
}

const artifact = parsedArtifact as UiArtifact;

const requiredFiles = [
  artifact.screenshots.dashboard,
  artifact.screenshots.privacy,
  artifact.tracePath
];

for (const filePath of requiredFiles) {
  if (!existsSync(path.join(root, filePath))) {
    fail(`missing artifact file ${filePath}`);
  }
}

if (artifact.consoleErrors.length > 0) {
  fail(`console errors captured: ${artifact.consoleErrors.join("; ")}`);
}

if (artifact.pageErrors.length > 0) {
  fail(`page errors captured: ${artifact.pageErrors.join("; ")}`);
}

if (!artifact.slackCopyButtonEnabled) {
  fail("Slack draft copy button was not enabled");
}

if (artifact.feedbackState !== "記録: やった") {
  fail(`unexpected feedback state: ${artifact.feedbackState}`);
}

process.stdout.write("UI artifact check passed.\n");
