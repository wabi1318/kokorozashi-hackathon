import { execFileSync } from "node:child_process";
import { existsSync, readFileSync } from "node:fs";
import path from "node:path";

const root = process.cwd();

const runGit = (args: readonly string[]): string =>
  execFileSync("git", [...args], {
    cwd: root,
    encoding: "utf8"
  }).trim();

const changedFiles = runGit(["status", "--short"]);
const currentBranch = runGit(["branch", "--show-current"]);
const latestUiArtifactPath = path.join(
  root,
  "test-results/ui-legibility/latest.json"
);
const latestObservabilityPath = path.join(
  root,
  "test-results/observability/latest.json"
);

const uiArtifact = existsSync(latestUiArtifactPath)
  ? readFileSync(latestUiArtifactPath, "utf8")
  : "UI artifacts not generated in this workspace.";
const observabilityArtifact = existsSync(latestObservabilityPath)
  ? readFileSync(latestObservabilityPath, "utf8")
  : "Observability artifacts not generated in this workspace.";

const summary = [
  `# PR Summary Draft`,
  "",
  `Branch: ${currentBranch || "(detached)"}`,
  "",
  "## Changed Files",
  "",
  changedFiles || "No uncommitted changes.",
  "",
  "## Verification",
  "",
  "- [ ] npm run verify:fast",
  "- [ ] npm run verify:full",
  "- [ ] npm run verify:observability",
  "",
  "## UI Artifact Snapshot",
  "",
  "```json",
  uiArtifact,
  "```",
  "",
  "## Observability Snapshot",
  "",
  "```json",
  observabilityArtifact,
  "```",
  "",
  "## Risk Notes",
  "",
  "- Confirm no direct secrets are introduced.",
  "- Confirm real integrations remain behind broker/provider boundaries.",
  "- Confirm UI artifacts were inspected before review.",
  ""
].join("\n");

process.stdout.write(summary);
