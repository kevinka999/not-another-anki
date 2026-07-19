import type { Exercise } from "../content/content";

import type { StudySession } from "./learning-history";

import { selectNextExercise } from "./exercise-selector";

const makeExercise = (id: string, level = 1): Exercise => ({
  id,
  level,
  studyLanguage: "de",
  collectionId: "c",
  categoryIds: [],
  type: "fill_in_blank",
  status: "published",
  content: {
    prompt: { kind: "text", text: "___" },
    answer: { canonical: id, comparison: "exact" },
    translation: "t",
    explanation: "e",
  },
  createdAt: new Date(),
  updatedAt: new Date(),
});
const session: StudySession = {
  id: "s",
  learnerId: "l",
  collectionId: "c",
  shownExerciseIds: [],
  introducedExerciseIds: [],
  createdAt: new Date(),
  updatedAt: new Date(),
};

describe("selectNextExercise", () => {
  it("prioritises due incorrect exercises", () => {
    const now = new Date("2026-01-01");
    const exercises = [makeExercise("wrong"), makeExercise("new")];
    expect(
      selectNextExercise({
        exercises,
        states: [
          {
            learnerId: "l",
            exerciseId: "wrong",
            correctStreak: 0,
            totalAttempts: 1,
            correctAttempts: 0,
            lastReviewedAt: new Date(0),
            nextReviewAt: now,
            createdAt: now,
            updatedAt: now,
          },
        ],
        attempts: [
          {
            id: "a",
            learnerId: "l",
            exerciseId: "wrong",
            submittedAnswer: "x",
            result: "incorrect",
            answeredAt: new Date(0),
          },
        ],
        session,
        now,
        random: () => 0,
      })?.id,
    ).toBe("wrong");
  });

  it("avoids the last three when another candidate exists", () =>
    expect(
      selectNextExercise({
        exercises: [makeExercise("recent"), makeExercise("other")],
        states: [],
        attempts: [],
        session: { ...session, shownExerciseIds: ["a", "b", "recent"] },
        now: new Date(),
        random: () => 0,
      })?.id,
    ).toBe("other"));
  it("enforces the ten-new-item limit", () =>
    expect(
      selectNextExercise({
        exercises: [makeExercise("new")],
        states: [],
        attempts: [],
        session: {
          ...session,
          introducedExerciseIds: Array.from({ length: 10 }, (_, index) =>
            String(index),
          ),
        },
        now: new Date(),
      }),
    ).toBeNull());
});
