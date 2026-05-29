import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

type RequiredContent = {
  filePath: string;
  markers: readonly string[];
};

const root = process.cwd();
const maxAgentsLines = 100;
const failures: string[] = [];

const requiredDirectories = [
  "docs/design-docs",
  "docs/exec-plans",
  "docs/exec-plans/active",
  "docs/exec-plans/completed",
  "docs/generated",
  "docs/product-specs",
  "docs/references",
  "docs/references/integration-doc-reviews"
] as const;

const requiredFiles = [
  "AGENTS.md",
  "ARCHITECTURE.md",
  "CODEX_RUNBOOK.md",
  "docs/DESIGN.md",
  "docs/FRONTEND.md",
  "docs/OBSERVABILITY.md",
  "docs/PLANS.md",
  "docs/PRODUCT_SENSE.md",
  "docs/QUALITY_SCORE.md",
  "docs/RELIABILITY.md",
  "docs/REVIEW_LOOP.md",
  "docs/SECURITY.md",
  "docs/design-docs/index.md",
  "docs/design-docs/core-beliefs.md",
  "docs/design-docs/architecture-boundaries.md",
  "docs/design-docs/privacy.md",
  "docs/design-docs/testing.md",
  "docs/design-docs/device-integrations.md",
  "docs/design-docs/real-integration-sandbox.md",
  "docs/design-docs/demo-script.md",
  "docs/exec-plans/README.md",
  "docs/exec-plans/active/README.md",
  "docs/exec-plans/completed/README.md",
  "docs/exec-plans/tech-debt-tracker.md",
  "docs/generated/README.md",
  "docs/product-specs/index.md",
  "docs/references/index.md",
  "docs/references/harness-engineering-compliance.md",
  "docs/references/integration-docs.md",
  "docs/references/integration-doc-reviews/README.md",
  ".github/workflows/doc-gardening.yml"
] as const;

const movedOldPaths = [
  "docs/TECH_DEBT.md",
  "docs/PRIVACY.md",
  "docs/testing.md",
  "docs/device-integrations.md",
  "docs/real-integration-sandbox.md",
  "docs/demo-script.md",
  "docs/integration-docs.md",
  "docs/integration-doc-reviews"
] as const;

const escapeRegExp = (value: string): string =>
  value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const createPathReferencePattern = (filePath: string): RegExp =>
  new RegExp(`(^|[^A-Za-z0-9_-])${escapeRegExp(filePath)}($|[^A-Za-z0-9_./-])`);

const requiredContent: readonly RequiredContent[] = [
  {
    filePath: "AGENTS.md",
    markers: [
      "docs/design-docs/index.md",
      "docs/product-specs/index.md",
      "docs/references/index.md",
      "docs/exec-plans/tech-debt-tracker.md"
    ]
  },
  {
    filePath: "docs/design-docs/index.md",
    markers: [
      "core-beliefs.md",
      "architecture-boundaries.md",
      "privacy.md",
      "real-integration-sandbox.md",
      "../QUALITY_SCORE.md"
    ]
  },
  {
    filePath: "docs/product-specs/index.md",
    markers: [
      "deskloop-agent-requirements.md",
      "agent-spec.md",
      "slack-integration.md",
      "mvp-roadmap.md"
    ]
  },
  {
    filePath: "docs/references/index.md",
    markers: [
      "harness-engineering-compliance.md",
      "integration-docs.md",
      "integration-doc-reviews/"
    ]
  },
  {
    filePath: "docs/exec-plans/README.md",
    markers: ["active/", "completed/", "tech-debt-tracker.md"]
  },
  {
    filePath: "docs/references/harness-engineering-compliance.md",
    markers: ["HE-001", "HE-014", "Strict compliance claim: no"]
  },
  {
    filePath: "scripts/create-worktree-env.ts",
    markers: [
      "VITE_APP_URL=http://127.0.0.1:",
      "E2E_BASE_URL=http://127.0.0.1:",
      "LOKI_PORT",
      "PROMETHEUS_PORT",
      "TEMPO_PORT",
      "GRAFANA_PORT"
    ]
  },
  {
    filePath: ".github/workflows/doc-gardening.yml",
    markers: [
      "workflow_dispatch",
      "schedule:",
      "npm run verify:fast",
      "npm run check:harness-compliance",
      "docs/generated/doc-gardening-report.md",
      "ENABLE_DOC_GARDENING_PR"
    ]
  }
] as const;

const scanTargets = [
  "AGENTS.md",
  "ARCHITECTURE.md",
  "CODEX_RUNBOOK.md",
  "CODEX_DEVELOPMENT_ENVIRONMENT.md",
  "README.md",
  "TASKS.md",
  "BLOCKERS.md",
  "docs",
  "scripts",
  ".github"
] as const;

const ignoredDirectories = new Set([
  ".git",
  "coverage",
  "dist",
  "node_modules",
  "playwright-report",
  "test-results"
]);

const read = (filePath: string): string =>
  readFileSync(path.join(root, filePath), "utf8");

const collectFiles = (targetPath: string): string[] => {
  const absolutePath = path.join(root, targetPath);

  if (!existsSync(absolutePath)) {
    return [];
  }

  const stats = statSync(absolutePath);

  if (stats.isFile()) {
    return [targetPath];
  }

  if (ignoredDirectories.has(path.basename(targetPath))) {
    return [];
  }

  return readdirSync(absolutePath).flatMap((entry) =>
    collectFiles(path.join(targetPath, entry))
  );
};

for (const directory of requiredDirectories) {
  const absolutePath = path.join(root, directory);
  if (!existsSync(absolutePath) || !statSync(absolutePath).isDirectory()) {
    failures.push(`${directory}: missing required harness directory`);
  }
}

for (const filePath of requiredFiles) {
  const absolutePath = path.join(root, filePath);
  if (!existsSync(absolutePath) || !statSync(absolutePath).isFile()) {
    failures.push(`${filePath}: missing required harness file`);
  }
}

for (const oldPath of movedOldPaths) {
  if (existsSync(path.join(root, oldPath))) {
    failures.push(`${oldPath}: old harness path must be moved`);
  }
}

if (existsSync(path.join(root, "AGENTS.md"))) {
  const lineCount = read("AGENTS.md").trimEnd().split("\n").length;
  if (lineCount > maxAgentsLines) {
    failures.push(`AGENTS.md: ${lineCount} lines exceeds ${maxAgentsLines}`);
  }
}

for (const doc of requiredContent) {
  if (!existsSync(path.join(root, doc.filePath))) {
    continue;
  }

  const content = read(doc.filePath);
  for (const marker of doc.markers) {
    if (!content.includes(marker)) {
      failures.push(`${doc.filePath}: missing marker ${marker}`);
    }
  }
}

const activePlans = collectFiles("docs/exec-plans/active").filter(
  (filePath) => path.basename(filePath) !== "README.md"
);
const completedPlans = collectFiles("docs/exec-plans/completed").filter(
  (filePath) => path.basename(filePath) !== "README.md"
);

if (activePlans.length === 0) {
  failures.push("docs/exec-plans/active: missing active execution plan artifact");
}

if (completedPlans.length === 0) {
  failures.push(
    "docs/exec-plans/completed: missing completed execution plan artifact"
  );
}

const scannedFiles = scanTargets.flatMap(collectFiles);
for (const filePath of scannedFiles) {
  if (filePath === "scripts/check-harness-structure.ts") {
    continue;
  }

  const content = read(filePath);
  for (const oldPath of movedOldPaths) {
    if (createPathReferencePattern(oldPath).test(content)) {
      failures.push(`${filePath}: stale reference to ${oldPath}`);
    }
  }
}

if (failures.length > 0) {
  console.error("Harness structure check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

process.stdout.write(
  `Harness structure check passed (${requiredFiles.length} files checked).\n`
);
