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
      "docs/DESIGN.md",
      "docs/SECURITY.md",
      "docs/PRIVACY.md",
      "docs/testing.md",
      "TASKS.md",
      "BLOCKERS.md"
    ]
  },
  {
    filePath: "CODEX_RUNBOOK.md",
    markers: ["docs/OBSERVABILITY.md", "docs/REVIEW_LOOP.md", ".codex/plan"]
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
    filePath: "docs/TECH_DEBT.md",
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
