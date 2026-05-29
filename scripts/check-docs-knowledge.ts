import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

type RequiredDoc = {
  filePath: string;
  markers: readonly string[];
};

const root = process.cwd();

const requiredDocs: readonly RequiredDoc[] = [
  {
    filePath: "AGENTS.md",
    markers: [
      "docs/design-docs/index.md",
      "docs/product-specs/index.md",
      "docs/references/index.md",
      "docs/DESIGN.md",
      "docs/SECURITY.md",
      "docs/exec-plans/tech-debt-tracker.md",
      "TASKS.md",
      "BLOCKERS.md"
    ]
  },
  {
    filePath: "CODEX_RUNBOOK.md",
    markers: ["docs/OBSERVABILITY.md", "docs/REVIEW_LOOP.md", ".codex/plan"]
  },
  {
    filePath: "docs/design-docs/index.md",
    markers: [
      "core-beliefs.md",
      "architecture-boundaries.md",
      "privacy.md",
      "testing.md",
      "../OBSERVABILITY.md"
    ]
  },
  {
    filePath: "docs/design-docs/core-beliefs.md",
    markers: ["AGENTS.md", "system of record", "sandbox broker"]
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
    filePath: "docs/references/harness-engineering-compliance.md",
    markers: ["HE-001", "HE-014", "Strict compliance claim: no"]
  },
  {
    filePath: "docs/OBSERVABILITY.md",
    markers: [
      "test-results/ui-legibility/latest.json",
      "docker-compose.observability.yml",
      "npm run verify:observability"
    ]
  },
  {
    filePath: "docs/REVIEW_LOOP.md",
    markers: ["feature/*", "npm run verify:fast", "BLOCKERS.md"]
  },
  {
    filePath: "docs/exec-plans/tech-debt-tracker.md",
    markers: [
      "Build Level 4 Codex VM environment",
      "Enable Codex automated real integrations",
      "npm run check:quality-drift"
    ]
  },
  {
    filePath: "docs/exec-plans/active/README.md",
    markers: ["Active Execution Plans"]
  },
  {
    filePath: "docs/exec-plans/completed/README.md",
    markers: ["Completed Execution Plans"]
  }
];

const failures: string[] = [];

for (const doc of requiredDocs) {
  const absolutePath = path.join(root, doc.filePath);

  if (!existsSync(absolutePath)) {
    failures.push(`${doc.filePath}: missing required knowledge file`);
    continue;
  }

  const content = readFileSync(absolutePath, "utf8");
  for (const marker of doc.markers) {
    if (!content.includes(marker)) {
      failures.push(`${doc.filePath}: missing marker ${marker}`);
    }
  }
}

const blockersPath = path.join(root, "BLOCKERS.md");
if (existsSync(blockersPath)) {
  const blockers = readFileSync(blockersPath, "utf8");
  if (!blockers.includes("## Active Blockers")) {
    failures.push("BLOCKERS.md: missing Active Blockers section");
  }
  if (!blockers.includes("Why Codex stopped")) {
    failures.push("BLOCKERS.md: blockers must explain why Codex stopped");
  }
} else {
  failures.push("BLOCKERS.md: missing blockers file");
}

if (failures.length > 0) {
  console.error("Docs knowledge check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

process.stdout.write(
  `Docs knowledge check passed (${requiredDocs.length} files checked).\n`
);
