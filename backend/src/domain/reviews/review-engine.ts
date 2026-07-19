import type { AnswerDefinition } from "../content/content";

export type ReviewStateSnapshot = {
  correctStreak: number;
  totalAttempts: number;
  correctAttempts: number;
};

export type AttemptResult = "correct" | "incorrect";

export function evaluateAnswer(
  answer: AnswerDefinition,
  submittedAnswer: string,
): AttemptResult {
  const candidates = [answer.canonical, ...(answer.acceptedAlternatives ?? [])];
  const normalise =
    answer.comparison === "case_insensitive_trimmed"
      ? (value: string) => value.trim().toLocaleLowerCase()
      : (value: string) => value;

  return candidates.some(
    (candidate) => normalise(candidate) === normalise(submittedAnswer),
  )
    ? "correct"
    : "incorrect";
}

const CORRECT_INTERVALS_MS = [
  10 * 60_000,
  86_400_000,
  3 * 86_400_000,
  7 * 86_400_000,
  14 * 86_400_000,
  30 * 86_400_000,
];

export function scheduleReview(
  previous: ReviewStateSnapshot | null,
  result: AttemptResult,
  answeredAt: Date,
  masteryTarget = 5,
) {
  const base = previous ?? {
    correctStreak: 0,
    totalAttempts: 0,
    correctAttempts: 0,
  };
  const correctStreak = result === "correct" ? base.correctStreak + 1 : 0;
  const interval =
    result === "incorrect"
      ? 10 * 60_000
      : CORRECT_INTERVALS_MS[Math.min(correctStreak, 6) - 1];

  return {
    correctStreak,
    totalAttempts: base.totalAttempts + 1,
    correctAttempts: base.correctAttempts + (result === "correct" ? 1 : 0),
    lastReviewedAt: answeredAt,
    nextReviewAt: new Date(answeredAt.getTime() + interval),
    masteryPercent: Math.min((correctStreak / masteryTarget) * 100, 100),
  };
}

export type LowerLevelAttempt = { exerciseId: string; result: AttemptResult };
export function isLevelUnlocked(
  level: number,
  lowerLevelAttempts: LowerLevelAttempt[],
  minimumDistinct = 10,
  minimumAccuracy = 0.8,
): boolean {
  if (level <= 1) {
    return true;
  }

  const distinct = new Set(
    lowerLevelAttempts.map((attempt) => attempt.exerciseId),
  ).size;
  const correct = lowerLevelAttempts.filter(
    (attempt) => attempt.result === "correct",
  ).length;
  const accuracy =
    lowerLevelAttempts.length === 0 ? 0 : correct / lowerLevelAttempts.length;

  return distinct >= minimumDistinct && accuracy >= minimumAccuracy;
}
