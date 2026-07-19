import {
  ExerciseAttemptSchema,
  LearnerExerciseStateSchema,
} from "./learning-history.schema";

describe("learning history schemas", () => {
  it("uniquely indexes learner exercise state", () =>
    expect(LearnerExerciseStateSchema.indexes()).toContainEqual([
      { learnerId: 1, exerciseId: 1 },
      { unique: true, background: true },
    ]));
  it("indexes append-only attempt history queries", () =>
    expect(
      ExerciseAttemptSchema.indexes().some(
        ([fields]) =>
          fields.learnerId === 1 &&
          fields.exerciseId === 1 &&
          fields.answeredAt === -1,
      ),
    ).toBe(true));
});
