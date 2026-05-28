import { existsSync, readdirSync, readFileSync, statSync } from "node:fs";
import path from "node:path";

const root = process.cwd();
const scanTargets = [
  "src",
  "docs",
  "tasks",
  "tests",
  "e2e",
  "scripts",
  "AGENTS.md",
  "ARCHITECTURE.md",
  "CODEX_RUNBOOK.md",
  "TASKS.md",
  "BLOCKERS.md",
  "README.md",
  "package.json",
  "docker-compose.codex.yml"
];

const ignoredDirectories = new Set([
  ".git",
  "coverage",
  "dist",
  "node_modules",
  "playwright-report",
  "test-results"
]);

const forbiddenPatterns: Array<{ pattern: RegExp; message: string }> = [
  {
    pattern: new RegExp(
      [
        ["meeting", "fragmentation"].join("_"),
        ["meetings", "Today"].join(""),
        ["back", "To", "Back", "Meeting", "Minutes"].join(""),
        ["meeting", "density"].join("_")
      ].join("|"),
      "i"
    ),
    message: "Meeting or calendar scope must stay out of the MVP."
  },
  {
    pattern: new RegExp(["next", "lint"].join(" "), "i"),
    message: "Use Oxlint for linting."
  },
  {
    pattern: /xox[baprs]-[A-Za-z0-9-]+|sk-[A-Za-z0-9]{20,}|hooks\.slack\.com\/services\/[A-Za-z0-9/]+/,
    message: "Possible committed secret."
  }
];

const sourceOnlyForbiddenPatterns: Array<{
  pattern: RegExp;
  message: string;
}> = [
  {
    pattern: /chat\.postMessage|SLACK_BOT_TOKEN|SLACK_WEBHOOK_URL/,
    message: "Preliminary MVP must not post to Slack or read Slack secrets."
  },
  {
    pattern: /conversations\.history|search\.messages/,
    message: "Do not read broad Slack history or workspace search from app code."
  },
  {
    pattern: /getUserMedia|MediaRecorder|canvas\.toBlob|canvas\.toDataURL/,
    message: "Preliminary MVP must not capture or upload camera frames."
  }
];

const isSourcePath = (filePath: string): boolean =>
  filePath.startsWith(`${root}${path.sep}src${path.sep}`);

const collectFiles = (targetPath: string): string[] => {
  const absolutePath = path.join(root, targetPath);

  if (!existsSync(absolutePath)) {
    return [];
  }

  const stats = statSync(absolutePath);

  if (stats.isFile()) {
    return [absolutePath];
  }

  const basename = path.basename(absolutePath);
  if (ignoredDirectories.has(basename)) {
    return [];
  }

  return readdirSync(absolutePath).flatMap((entry) =>
    collectFiles(path.join(targetPath, entry))
  );
};

const files = scanTargets.flatMap(collectFiles);
const failures: string[] = [];

for (const file of files) {
  const content = readFileSync(file, "utf8");
  const relativePath = path.relative(root, file);

  for (const rule of forbiddenPatterns) {
    if (rule.pattern.test(content)) {
      failures.push(`${relativePath}: ${rule.message}`);
    }
  }

  if (isSourcePath(file)) {
    for (const rule of sourceOnlyForbiddenPatterns) {
      if (rule.pattern.test(content)) {
        failures.push(`${relativePath}: ${rule.message}`);
      }
    }
  }
}

if (failures.length > 0) {
  console.error("Architecture check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

process.stdout.write(`Architecture check passed (${files.length} files scanned).\n`);
