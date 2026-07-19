import { expect, test, type Page, type Route } from "@playwright/test";

const collection = {
  id: "de-pronouns",
  studyLanguage: "de",
  name: "German pronouns",
  description: "Personal pronouns",
  status: "published",
  createdAt: "2026-01-01",
  updatedAt: "2026-01-01",
};

const exercise = (id: string, prompt: string) => ({
  id,
  type: "fill_in_blank",
  level: 1,
  content: { prompt: { kind: "text", text: prompt, blankCount: 1 }, hints: [] },
});
async function json(route: Route, body: unknown, status = 200) {
  await route.fulfill({
    status,
    contentType: "application/json",
    body: JSON.stringify(body),
  });
}

async function mockApi(page: Page) {
  let current = exercise("e1", "Ich sehe ___.");
  let attempts = 0;

  await page.route("http://localhost:3000/api/**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const path = url.pathname.replace("/api", "");

    if (path === "/study-collections") {
      return json(route, [collection]);
    }

    if (path.endsWith("/progress")) {
      return json(route, {
        collectionId: collection.id,
        masteryTarget: 5,
        new: 12 - attempts,
        learning: attempts,
        dueToday: attempts,
        masteredReviewing: 0,
      });
    }

    if (path.endsWith("/categories")) {
      return json(route, []);
    }

    if (path === "/study-sessions" && request.method() === "POST") {
      return json(
        route,
        { id: "session", collectionId: collection.id, nextExercise: current },
        201,
      );
    }

    if (path.includes("/attempts")) {
      attempts++;

      const submitted = (request.postDataJSON() as { submittedAnswer: string })
        .submittedAnswer;
      const correct = submitted.toLowerCase() === "ihn";

      return json(
        route,
        {
          attemptId: `a${attempts}`,
          exerciseId: current.id,
          submittedAnswer: submitted,
          result: correct ? "correct" : "incorrect",
          feedback: {
            canonicalAnswer: "ihn",
            translation: "Eu o vejo.",
            explanation: "ihn é acusativo.",
          },
          reviewState: {},
        },
        201,
      );
    }

    if (path.endsWith("/continue")) {
      current =
        attempts === 1 ? exercise("e2", "Er findet ___.") : (null as never);

      return json(route, {
        id: "session",
        collectionId: collection.id,
        nextExercise: current,
      });
    }

    if (path === "/admin/collections") {
      return json(route, [{ ...collection, status: "draft" }]);
    }

    if (path === "/admin/categories") {
      return json(route, []);
    }

    if (
      path.startsWith("/admin/collections/") &&
      request.method() === "PATCH"
    ) {
      return json(route, {
        ...collection,
        status: (request.postDataJSON() as { status: string }).status,
      });
    }

    return json(route, { error: "Not found" }, 404);
  });
}

test.beforeEach(async ({ page }) => mockApi(page));

test("publishes content and completes incorrect and correct learning feedback", async ({
  page,
}) => {
  await page.goto("/admin/content");
  await expect(
    page.getByRole("heading", { name: "Collections & categories" }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Publish" }).click();
  await expect(page.getByText("Collection updated.")).toBeVisible();
  await page.goto("/");
  await expect(page.getByText("German pronouns")).toBeVisible();
  await page.getByText("German pronouns").click();
  await expect(page.getByText("12").first()).toBeVisible();
  await page.getByRole("button", { name: "Start practice" }).click();
  await expect(page.getByText("Ich sehe ___.")).toBeVisible();
  await expect(page.getByText("Eu o vejo.")).toBeHidden();
  await page.getByLabel("Your answer").fill("er");
  await page.getByLabel("Your answer").press("Enter");
  await expect(page.getByText("Correct answer:")).toContainText("ihn");
  await expect(page.getByText("Eu o vejo.")).toBeVisible();
  await page.getByRole("button", { name: "Continue" }).click();
  await expect(page.getByText("Er findet ___.")).toBeVisible();
  await page.getByLabel("Your answer").fill("ihn");
  await page.getByRole("button", { name: "Check" }).click();
  await expect(page.getByText("Correct! ✓")).toBeVisible();
  await expect(page.getByRole("button", { name: "Continue" })).toBeVisible();
});

test("keeps learner requests identity-free and learner navigation admin-free", async ({
  page,
}) => {
  const bodies: string[] = [];

  page.on("request", (request) => {
    if (request.url().includes("/api/")) {
      bodies.push(request.postData() ?? "");
    }
  });
  await page.goto("/");
  await expect(page.getByRole("link", { name: /admin/i })).toHaveCount(0);
  await page.getByText("German pronouns").click();
  await page.getByRole("button", { name: "Start practice" }).click();
  expect(bodies.join(" ")).not.toContain("learnerId");
});
