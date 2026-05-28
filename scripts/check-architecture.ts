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
  ".github",
  "observability",
  "AGENTS.md",
  "ARCHITECTURE.md",
  "CODEX_RUNBOOK.md",
  "TASKS.md",
  "BLOCKERS.md",
  "README.md",
  "package.json",
  "docker-compose.codex.yml",
  "docker-compose.observability.yml"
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

const toRelative = (filePath: string): string => path.relative(root, filePath);

const importPattern =
  /import(?:\s+type)?(?:\s+[\s\S]*?\s+from\s+|\s*)["']([^"']+)["']/g;

const collectImports = (content: string): string[] =>
  [...content.matchAll(importPattern)].map((match) => match[1]);

const hasForbiddenSourceDependency = (
  relativePath: string,
  imports: readonly string[]
): string | undefined => {
  if (relativePath.startsWith(`src${path.sep}domain${path.sep}`)) {
    const outerImport = imports.find(
      (source) =>
        source.startsWith("@/src/") && !source.startsWith("@/src/domain/")
    );

    if (outerImport) {
      return `Domain code must not import outer layers: ${outerImport}`;
    }
  }

  if (relativePath.startsWith(`src${path.sep}ui${path.sep}`)) {
    const integrationImport = imports.find((source) =>
      source.startsWith("@/src/integrations/")
    );

    if (integrationImport) {
      return `UI must not import integrations directly: ${integrationImport}`;
    }
  }

  if (relativePath.startsWith(`src${path.sep}integrations${path.sep}`)) {
    const uiImport = imports.find((source) => source.startsWith("@/src/ui/"));

    if (uiImport) {
      return `Integrations must not import UI: ${uiImport}`;
    }
  }

  return undefined;
};

const forbiddenSourceEnvPattern =
  /process\.env\.(OPENAI_API_KEY|SLACK_BOT_TOKEN|SLACK_WEBHOOK_URL|SWITCHBOT_TOKEN|SWITCHBOT_SECRET|HEALTHKIT_SHARED_SECRET|SUPABASE_SERVICE_ROLE_KEY)|import\.meta\.env\.(OPENAI_API_KEY|SLACK_BOT_TOKEN|SLACK_WEBHOOK_URL|SWITCHBOT_TOKEN|SWITCHBOT_SECRET|HEALTHKIT_SHARED_SECRET|SUPABASE_SERVICE_ROLE_KEY)/;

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
  const relativePath = toRelative(file);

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

    if (forbiddenSourceEnvPattern.test(content)) {
      failures.push(
        `${relativePath}: Source code must not read direct secret environment variables.`
      );
    }

    const dependencyFailure = hasForbiddenSourceDependency(
      relativePath,
      collectImports(content)
    );

    if (dependencyFailure) {
      failures.push(`${relativePath}: ${dependencyFailure}`);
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
