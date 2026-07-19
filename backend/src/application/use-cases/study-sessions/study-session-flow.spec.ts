/* eslint-disable @typescript-eslint/require-await, @typescript-eslint/no-unsafe-return, @typescript-eslint/no-unnecessary-type-assertion, @typescript-eslint/unbound-method */
import type { ExerciseRepository } from "../../ports/content.repository";

import type { LearningHistoryRepository } from "../../ports/learning-history.repository";

import type { Learner } from "../../../domain/learners/learner";

import { ContinueStudySessionUseCase } from "./continue-study-session.use-case";

import { SubmitAttemptUseCase } from "./submit-attempt.use-case";

import type { ResolveDefaultLearnerUseCase } from "../learners/resolve-default-learner.use-case";

const learner: Learner = {
  id: "learner",
  createdAt: new Date(),
  updatedAt: new Date(),
};

const resolveLearner = {
  execute: () => Promise.resolve(learner),
} as ResolveDefaultLearnerUseCase;
const session = {
  id: "session",
  learnerId: learner.id,
  collectionId: "collection",
  shownExerciseIds: ["exercise"],
  introducedExerciseIds: ["exercise"],
  createdAt: new Date(),
  updatedAt: new Date(),
};

const exercise = {
  id: "exercise",
  studyLanguage: "de",
  collectionId: "collection",
  categoryIds: [],
  type: "fill_in_blank" as const,
  level: 1,
  status: "published" as const,
  content: {
    prompt: { kind: "text" as const, text: "Ich bin ___." },
    answer: {
      canonical: "hier",
      comparison: "case_insensitive_trimmed" as const,
    },
    translation: "Estou aqui.",
    explanation: "Aqui indica lugar.",
  },
  createdAt: new Date(),
  updatedAt: new Date(),
};

function history(
  overrides: Partial<LearningHistoryRepository> = {},
): LearningHistoryRepository {
  const appendAttempt = jest.fn(async (value) => value);
  const saveState = jest.fn(async (value) => value);

  return {
    appendAttempt,
    saveState,
    findAttempt: jest.fn().mockResolvedValue(null),
    listAttempts: jest.fn().mockResolvedValue([]),
    findState: jest.fn().mockResolvedValue(null),
    listStates: jest.fn().mockResolvedValue([]),
    createSession: jest.fn(async (value) => value),
    findSession: jest.fn().mockResolvedValue(session),
    saveSession: jest.fn(async (value) => value),
    transaction: jest.fn(async (work) => work({ appendAttempt, saveState })),
    ...overrides,
  } as LearningHistoryRepository;
}

describe("study session flow", () => {
  it("persists an exact submitted answer and state in one transaction", async () => {
    const records = history();
    const exercises = {
      findById: jest.fn().mockResolvedValue(exercise),
      list: jest.fn(),
      save: jest.fn(),
    } as unknown as ExerciseRepository;
    const result = await new SubmitAttemptUseCase(
      exercises,
      records,
      resolveLearner,
    ).execute("session", "exercise", " HIER ", new Date("2026-01-01"));
    expect(result).toMatchObject({
      submittedAnswer: " HIER ",
      result: "correct",
      feedback: { canonicalAnswer: "hier" },
    });
    expect(records.transaction).toHaveBeenCalledTimes(1);
  });

  it("rejects duplicate submissions", async () => {
    const records = history({
      findAttempt: jest.fn().mockResolvedValue({ id: "attempt" }),
    });
    await expect(
      new SubmitAttemptUseCase(
        {} as ExerciseRepository,
        records,
        resolveLearner,
      ).execute("session", "exercise", "hier"),
    ).rejects.toMatchObject({ status: 409 });
  });

  it("requires answering before continuation", async () => {
    await expect(
      new ContinueStudySessionUseCase(
        {} as ExerciseRepository,
        history(),
        resolveLearner,
      ).execute("session"),
    ).rejects.toMatchObject({ status: 409 });
  });
});
