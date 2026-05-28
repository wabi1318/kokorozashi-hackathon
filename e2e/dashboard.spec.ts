import { expect, test } from "@playwright/test";

test("shows the DeskLoop dashboard and Slack draft preview", async ({ page }) => {
  await page.goto("/");

  await expect(page.getByRole("heading", { name: "今日の働きやすさ" })).toBeVisible();
  await expect(page.getByText("Primary Bottleneck", { exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Recommendation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Slack Draft Preview" })).toBeVisible();
  await expect(page.getByRole("button", { name: "Slack下書きをコピー" })).toBeEnabled();
});

test("opens the privacy page from the dashboard", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("link", { name: "Privacy" }).click();

  await expect(page.getByRole("heading", { name: "Privacy" })).toBeVisible();
  await expect(page.getByText("医療診断ツールではありません")).toBeVisible();
});
