import { test, expect, type Page } from "@playwright/test";
import { loginViaCookie } from "./auth-cookie";

// The citation check is client-side, so the Ask stream is mocked at the browser
// (the e2e server has no GEMINI_API_KEY): a canned NDJSON body stands in for
// /vault/api/ask and the page renders it exactly as it would a real answer.
const CITATIONS = [1, 2, 3].map((n) => ({
  n,
  course: "Course A",
  file: `Course A/source-${n}.pdf`,
  loc: { kind: "page", index: n },
  score: 0.8,
}));

async function askWithAnswer(page: Page, answer: string): Promise<void> {
  await page.route("**/vault/api/ask", (route) =>
    route.fulfill({
      contentType: "application/x-ndjson",
      body:
        JSON.stringify({ type: "citations", citations: CITATIONS }) +
        "\n" +
        JSON.stringify({ type: "text", text: answer }) +
        "\n",
    }),
  );
  await page.goto("/vault/ask");
  await page.getByLabel("Ask a question").fill("What is a widget?");
  await page.getByRole("button", { name: "Ask" }).click();
}

test.beforeEach(async ({ context }) => {
  await loginViaCookie(context);
});

test("shows only the sources the answer cites", async ({ page }) => {
  await askWithAnswer(page, "Widgets are made-up units [1]. They are tracked weekly [3].");

  await expect(page.getByText("Sources", { exact: true })).toBeVisible();
  await expect(page.getByRole("link", { name: /source-1\.pdf/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /source-3\.pdf/ })).toBeVisible();
  await expect(page.getByRole("link", { name: /source-2\.pdf/ })).toHaveCount(0);
  await expect(page.getByText("No sources cited.")).toHaveCount(0);
});

test("warns when the answer cites nothing", async ({ page }) => {
  await askWithAnswer(page, "Widgets are a well-known concept in general business practice.");

  await expect(page.getByText("No sources cited.")).toBeVisible();
  await expect(page.getByText("Sources", { exact: true })).toHaveCount(0);
  await expect(page.getByRole("link", { name: /source-\d\.pdf/ })).toHaveCount(0);
});
