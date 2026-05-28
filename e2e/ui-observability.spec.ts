import { mkdir, writeFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";

const uiDirectory = "test-results/ui-legibility";
const observabilityDirectory = "test-results/observability";
const dashboardScreenshot = `${uiDirectory}/dashboard.png`;
const privacyScreenshot = `${uiDirectory}/privacy.png`;
const tracePath = `${uiDirectory}/trace.zip`;

type Span = {
  name: string;
  durationMs: number;
  status: "ok" | "error";
};

const measureSpan = async (
  name: string,
  spans: Span[],
  action: () => Promise<void>
) => {
  const startedAt = performance.now();

  try {
    await action();
    spans.push({
      name,
      durationMs: Math.round(performance.now() - startedAt),
      status: "ok"
    });
  } catch (error) {
    spans.push({
      name,
      durationMs: Math.round(performance.now() - startedAt),
      status: "error"
    });
    throw error;
  }
};

test("captures UI legibility and local observability artifacts", async ({
  context,
  page
}) => {
  await mkdir(uiDirectory, { recursive: true });
  await mkdir(observabilityDirectory, { recursive: true });

  const consoleErrors: string[] = [];
  const pageErrors: string[] = [];
  const spans: Span[] = [];

  page.on("console", (message) => {
    if (message.type() === "error") {
      consoleErrors.push(message.text());
    }
  });
  page.on("pageerror", (error) => {
    pageErrors.push(error.message);
  });

  await context.tracing.start({
    screenshots: true,
    snapshots: true
  });

  await measureSpan("dashboard.load", spans, async () => {
    await page.goto("/");
    await expect(
      page.getByRole("heading", { name: "今日の働きやすさ" })
    ).toBeVisible();
    await expect(page.getByText("Agent Run Trace")).toBeVisible();
    await expect(page.getByRole("heading", { name: "Recommendation" })).toBeVisible();
    await page.screenshot({ fullPage: true, path: dashboardScreenshot });
  });

  let slackCopyButtonEnabled = false;
  await measureSpan("slack.copy.available", spans, async () => {
    const copyButton = page.getByRole("button", { name: "Slack下書きをコピー" });
    await expect(copyButton).toBeEnabled();
    slackCopyButtonEnabled = await copyButton.isEnabled();
  });

  let feedbackState = "";
  await measureSpan("feedback.record", spans, async () => {
    await page.getByRole("button", { name: "やった" }).click();
    const feedbackText = page.getByText("記録: やった");
    await expect(feedbackText).toBeVisible();
    feedbackState = (await feedbackText.textContent()) ?? "";
  });

  await measureSpan("privacy.open", spans, async () => {
    await page.getByRole("link", { name: "Privacy" }).click();
    await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
    await page.screenshot({ fullPage: true, path: privacyScreenshot });
  });

  await context.tracing.stop({ path: tracePath });

  const capturedAt = new Date().toISOString();
  await writeFile(
    `${uiDirectory}/latest.json`,
    `${JSON.stringify(
      {
        capturedAt,
        screenshots: {
          dashboard: dashboardScreenshot,
          privacy: privacyScreenshot
        },
        tracePath,
        consoleErrors,
        pageErrors,
        journeys: spans.map((span) => span.name),
        slackCopyButtonEnabled,
        feedbackState
      },
      null,
      2
    )}\n`,
    "utf8"
  );

  await writeFile(
    `${observabilityDirectory}/latest.json`,
    `${JSON.stringify(
      {
        capturedAt,
        metrics: {
          consoleErrorCount: consoleErrors.length,
          pageErrorCount: pageErrors.length
        },
        spans
      },
      null,
      2
    )}\n`,
    "utf8"
  );
});
