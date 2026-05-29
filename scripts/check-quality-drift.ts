import {
  existsSync,
  readdirSync,
  readFileSync,
  statSync
} from "node:fs";
import path from "node:path";

const root = process.cwd();
const maxSourceLines = 360;
const maxActivePlanAgeDays = 30;
const today = new Date();
const failures: string[] = [];

const read = (filePath: string): string =>
  readFileSync(path.join(root, filePath), "utf8");

const listFiles = (directory: string): string[] => {
  const absoluteDirectory = path.join(root, directory);

  if (!existsSync(absoluteDirectory)) {
    return [];
  }

  return readdirSync(absoluteDirectory).flatMap((entry) => {
    const absolutePath = path.join(absoluteDirectory, entry);
    const relativePath = path.join(directory, entry);
    const stats = statSync(absolutePath);

    return stats.isDirectory() ? listFiles(relativePath) : [relativePath];
  });
};

for (const sourcePath of listFiles("src")) {
  if (!sourcePath.endsWith(".ts") && !sourcePath.endsWith(".tsx")) {
    continue;
  }

  const lineCount = read(sourcePath).split("\n").length;
  if (lineCount > maxSourceLines) {
    failures.push(`${sourcePath}: ${lineCount} lines exceeds ${maxSourceLines}`);
  }
}

const domainFiles = listFiles("src/domain").filter(
  (filePath) => filePath.endsWith(".ts") && !filePath.endsWith("types.ts")
);
const testFiles = listFiles("tests").filter((filePath) =>
  filePath.endsWith(".test.ts")
);

for (const domainFile of domainFiles) {
  const basename = path.basename(domainFile, ".ts");
  const covered = testFiles.some((testFile) => {
    const content = read(testFile);

    return content.includes(`src/domain/${basename}`) || content.includes(`../${basename}`);
  });

  if (!covered) {
    failures.push(`${domainFile}: missing unit test coverage reference`);
  }
}

const activePlans = listFiles("docs/exec-plans/active").filter(
  (filePath) => path.basename(filePath) !== "README.md"
);

for (const activePlan of activePlans) {
  const stats = statSync(path.join(root, activePlan));
  const ageDays = Math.floor(
    (today.getTime() - stats.mtime.getTime()) / (24 * 60 * 60 * 1_000)
  );

  if (ageDays > maxActivePlanAgeDays) {
    failures.push(`${activePlan}: active plan is ${ageDays} days old`);
  }
}

const docsIndex = [
  read("AGENTS.md"),
  read("README.md"),
  read("CODEX_RUNBOOK.md"),
  read("docs/DESIGN.md"),
  read("docs/design-docs/index.md"),
  read("docs/product-specs/index.md"),
  read("docs/references/index.md"),
  read("docs/references/harness-engineering-compliance.md"),
  read("docs/OBSERVABILITY.md"),
  read("docs/REVIEW_LOOP.md"),
  read("docs/exec-plans/tech-debt-tracker.md")
].join("\n");

for (const requiredDoc of [
  "docs/design-docs/index.md",
  "docs/product-specs/index.md",
  "docs/references/index.md",
  "docs/references/harness-engineering-compliance.md",
  "docs/OBSERVABILITY.md",
  "docs/REVIEW_LOOP.md",
  "docs/exec-plans/tech-debt-tracker.md"
]) {
  if (!docsIndex.includes(requiredDoc)) {
    failures.push(`${requiredDoc}: not referenced from the core docs index`);
  }
}

const sourceText = listFiles("src")
  .filter((filePath) => filePath.endsWith(".ts") || filePath.endsWith(".tsx"))
  .map(read)
  .join("\n");

for (const forbidden of [
  "burnout prediction",
  "stress diagnosis",
  "employee productivity score"
]) {
  if (sourceText.toLowerCase().includes(forbidden)) {
    failures.push(`src: forbidden product language ${forbidden}`);
  }
}

const blockers = read("BLOCKERS.md");
const techDebt = read("docs/exec-plans/tech-debt-tracker.md");

for (const blockerTitle of [
  "Build Level 4 Codex VM environment",
  "Enable Codex automated real integrations"
]) {
  if (blockers.includes(blockerTitle) && !techDebt.includes(blockerTitle)) {
    failures.push(`docs/exec-plans/tech-debt-tracker.md: missing debt for ${blockerTitle}`);
  }
}

if (failures.length > 0) {
  console.error("Quality drift check failed:");
  for (const failure of failures) {
    console.error(`- ${failure}`);
  }
  process.exit(1);
}

process.stdout.write("Quality drift check passed.\n");
