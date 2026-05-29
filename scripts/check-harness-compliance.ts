import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

type ComplianceRow = {
  id: string;
  requirement: string;
  status: string;
  owner: string;
  verification: string;
};

const root = process.cwd();
const compliancePath = "docs/references/harness-engineering-compliance.md";
const allowedStatuses = new Set(["verified", "blocked", "out-of-scope"]);
const requiredIds = [
  "HE-001",
  "HE-002",
  "HE-003",
  "HE-004",
  "HE-005",
  "HE-006",
  "HE-007",
  "HE-008",
  "HE-009",
  "HE-010",
  "HE-011",
  "HE-012",
  "HE-013",
  "HE-014"
] as const;

const evidencePattern =
  /(`[^`]+`|docs\/|scripts\/|\.github\/|npm run|docker compose|https:\/\/|TD-\d{3})/;

const ignoredDirectories = new Set([
  ".git",
  "coverage",
  "dist",
  "node_modules",
  "playwright-report",
  "test-results"
]);

const fail = (message: string): never => {
  console.error(`Harness compliance check failed: ${message}`);
  process.exit(1);
};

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

const parseRows = (content: string): ComplianceRow[] =>
  content
    .split("\n")
    .filter((line) => line.startsWith("| HE-"))
    .map((line) => {
      const cells = line
        .split("|")
        .slice(1, -1)
        .map((cell) => cell.trim());

      return {
        id: cells[0] ?? "",
        requirement: cells[1] ?? "",
        status: cells[2] ?? "",
        owner: cells[3] ?? "",
        verification: cells[4] ?? ""
      };
    });

if (!existsSync(path.join(root, compliancePath))) {
  fail(`${compliancePath} is missing`);
}

const content = read(compliancePath);
const rows = parseRows(content);
const failures: string[] = [];

for (const requiredId of requiredIds) {
  if (!rows.some((row) => row.id === requiredId)) {
    failures.push(`${requiredId}: missing Must requirement row`);
  }
}

for (const row of rows) {
  if (!allowedStatuses.has(row.status)) {
    failures.push(`${row.id}: invalid status ${row.status}`);
  }

  if (!row.requirement) {
    failures.push(`${row.id}: missing requirement`);
  }

  if (!row.owner) {
    failures.push(`${row.id}: missing owner`);
  }

  if (row.status === "verified" && !evidencePattern.test(row.verification)) {
    failures.push(`${row.id}: verified row must include concrete evidence`);
  }

  if (row.status !== "verified") {
    failures.push(`${row.id}: Must requirement is ${row.status}, not verified`);
  }
}

const hasUnverifiedRows = rows.some((row) => row.status !== "verified");
const docsText = [
  "AGENTS.md",
  "ARCHITECTURE.md",
  "CODEX_RUNBOOK.md",
  "README.md",
  "TASKS.md",
  "BLOCKERS.md",
  ...collectFiles("docs")
]
  .filter((filePath) => filePath !== compliancePath)
  .map((filePath) => `${filePath}\n${read(filePath)}`)
  .join("\n");

if (hasUnverifiedRows && /strictly compliant/i.test(docsText)) {
  failures.push(
    "repo docs must not claim to be strictly compliant while Must rows are blocked"
  );
}

if (!content.includes("Strict compliance claim: no") && hasUnverifiedRows) {
  failures.push("compliance doc must say `Strict compliance claim: no`");
}

if (failures.length > 0) {
  console.error("Harness compliance check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

process.stdout.write(`Harness compliance check passed (${rows.length} Must rows).\n`);
