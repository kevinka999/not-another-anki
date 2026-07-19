import {
  evaluateAnswer,
  isLevelUnlocked,
  scheduleReview,
} from "./review-engine";

describe("review engine", () => {
  it("compares trimmed answers case-insensitively and supports alternatives", () =>
    expect(
      evaluateAnswer(
        {
          canonical: "ihn",
          acceptedAlternatives: ["den"],
          comparison: "case_insensitive_trimmed",
        },
        " DEN ",
      ),
    ).toBe("correct"));
  it("keeps exact comparison exact", () =>
    expect(
      evaluateAnswer({ canonical: "ihn", comparison: "exact" }, "Ihn"),
    ).toBe("incorrect"));
  it("applies streak intervals and caps mastery", () => {
    const at = new Date("2026-01-01T00:00:00Z");
    expect(
      scheduleReview(
        { correctStreak: 1, totalAttempts: 1, correctAttempts: 1 },
        "correct",
        at,
      ).nextReviewAt,
    ).toEqual(new Date("2026-01-02T00:00:00Z"));
    expect(
      scheduleReview(
        { correctStreak: 6, totalAttempts: 6, correctAttempts: 6 },
        "correct",
        at,
      ).masteryPercent,
    ).toBe(100);
  });

  it("resets a wrong answer and schedules ten minutes", () => {
    const at = new Date("2026-01-01T00:00:00Z");
    const next = scheduleReview(
      { correctStreak: 4, totalAttempts: 5, correctAttempts: 4 },
      "incorrect",
      at,
    );
    expect(next).toMatchObject({
      correctStreak: 0,
      totalAttempts: 6,
      correctAttempts: 4,
    });
    expect(next.nextReviewAt).toEqual(new Date("2026-01-01T00:10:00Z"));
  });

  it("unlocks only at both distinct and historical accuracy thresholds", () => {
    const attempts = Array.from({ length: 10 }, (_, index) => ({
      exerciseId: String(index),
      result: index < 8 ? ("correct" as const) : ("incorrect" as const),
    }));
    expect(isLevelUnlocked(2, attempts)).toBe(true);
    expect(isLevelUnlocked(2, attempts.slice(0, 9))).toBe(false);
    expect(isLevelUnlocked(1, [])).toBe(true);
  });
});
