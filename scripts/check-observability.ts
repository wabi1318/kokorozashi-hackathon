import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

type ObservabilitySpan = {
  name: string;
  durationMs: number;
  status: "ok" | "error";
};

type ObservabilityArtifact = {
  capturedAt: string;
  metrics: {
    consoleErrorCount: number;
    pageErrorCount: number;
  };
  spans: ObservabilitySpan[];
};

const root = process.cwd();
const artifactPath = path.join(root, "test-results/observability/latest.json");
const queryScriptPath = path.join(root, "scripts/query-observability.ts");
const requiredSpanNames = [
  "dashboard.load",
  "slack.copy.available",
  "feedback.record",
  "privacy.open"
] as const;
const requiredQueryModes = ["logs", "metrics", "traces", "journey"] as const;

const isObservabilitySpan = (value: unknown): value is ObservabilitySpan => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<ObservabilitySpan>;

  return (
    typeof candidate.name === "string" &&
    typeof candidate.durationMs === "number" &&
    (candidate.status === "ok" || candidate.status === "error")
  );
};

const isObservabilityArtifact = (
  value: unknown
): value is ObservabilityArtifact => {
  if (!value || typeof value !== "object") {
    return false;
  }

  const candidate = value as Partial<ObservabilityArtifact>;

  return (
    typeof candidate.capturedAt === "string" &&
    Boolean(candidate.metrics) &&
    typeof candidate.metrics?.consoleErrorCount === "number" &&
    typeof candidate.metrics?.pageErrorCount === "number" &&
    Array.isArray(candidate.spans) &&
    candidate.spans.every(isObservabilitySpan)
  );
};

const fail = (message: string): never => {
  console.error(`Observability check failed: ${message}`);
  process.exit(1);
};

if (!existsSync(artifactPath)) {
  fail("missing test-results/observability/latest.json");
}

if (!existsSync(queryScriptPath)) {
  fail("missing scripts/query-observability.ts");
}

const queryScript = readFileSync(queryScriptPath, "utf8");
for (const mode of requiredQueryModes) {
  if (!queryScript.includes(`"${mode}"`) || !queryScript.includes(`mode === "${mode}"`)) {
    fail(`missing observability query mode ${mode}`);
  }
}

const parsedArtifact = JSON.parse(readFileSync(artifactPath, "utf8")) as unknown;
if (!isObservabilityArtifact(parsedArtifact)) {
  fail("latest.json has an unexpected shape");
}

const artifact = parsedArtifact as ObservabilityArtifact;

const spanNames = new Set(artifact.spans.map((span) => span.name));
for (const spanName of requiredSpanNames) {
  if (!spanNames.has(spanName)) {
    fail(`missing required span ${spanName}`);
  }
}

const failedSpan = artifact.spans.find((span) => span.status === "error");
if (failedSpan) {
  fail(`span failed: ${failedSpan.name}`);
}

if (artifact.metrics.consoleErrorCount > 0) {
  fail(`consoleErrorCount is ${artifact.metrics.consoleErrorCount}`);
}

if (artifact.metrics.pageErrorCount > 0) {
  fail(`pageErrorCount is ${artifact.metrics.pageErrorCount}`);
}

process.stdout.write(
  `Observability check passed (${artifact.spans.length} spans checked).\n`
);
