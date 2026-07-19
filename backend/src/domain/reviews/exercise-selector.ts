import type { Exercise } from "../content/content";

import type {
  ExerciseAttempt,
  LearnerExerciseState,
  StudySession,
} from "./learning-history";

import { isLevelUnlocked } from "./review-engine";

export type SelectionContext = {
  exercises: Exercise[];
  states: LearnerExerciseState[];
  attempts: ExerciseAttempt[];
  session: StudySession;
  now: Date;
  random?: () => number;
};

export function selectNextExercise({
  exercises,
  states,
  attempts,
  session,
  now,
  random = Math.random,
}: SelectionContext): Exercise | null {
  const stateByExercise = new Map(
    states.map((state) => [state.exerciseId, state]),
  );
  const latestAttempts = new Map<string, ExerciseAttempt>();

  for (const attempt of attempts) {
    if (
      !latestAttempts.has(attempt.exerciseId) ||
      latestAttempts.get(attempt.exerciseId)!.answeredAt < attempt.answeredAt
    ) {
      latestAttempts.set(attempt.exerciseId, attempt);
    }
  }

  const due = exercises.filter((exercise) => {
    const state = stateByExercise.get(exercise.id);

    return state && state.nextReviewAt <= now;
  });
  const incorrectDue = due.filter(
    (exercise) => latestAttempts.get(exercise.id)?.result === "incorrect",
  );
  const otherDue = due.filter((exercise) => !incorrectDue.includes(exercise));
  const newExercises = exercises.filter(
    (exercise) =>
      !stateByExercise.has(exercise.id) &&
      !session.introducedExerciseIds.includes(exercise.id),
  );
  const introducedCount = session.introducedExerciseIds.length;
  let newEligible: Exercise[] = [];

  if (introducedCount < 10) {
    const levels = [
      ...new Set(newExercises.map((exercise) => exercise.level)),
    ].sort((a, b) => a - b);
    const level = levels.find((candidate) => {
      const lowerIds = new Set(
        exercises
          .filter((exercise) => exercise.level < candidate)
          .map((exercise) => exercise.id),
      );

      return isLevelUnlocked(
        candidate,
        attempts.filter((attempt) => lowerIds.has(attempt.exerciseId)),
      );
    });

    if (level !== undefined) {
      newEligible = newExercises.filter((exercise) => exercise.level === level);
    }
  }

  const candidates = incorrectDue.length
    ? incorrectDue
    : otherDue.length
      ? otherDue
      : newEligible;

  if (!candidates.length) {
    return null;
  }

  const recent = new Set(session.shownExerciseIds.slice(-3));
  const withoutRecent = candidates.filter(
    (exercise) => !recent.has(exercise.id),
  );
  const pool = withoutRecent.length ? withoutRecent : candidates;

  return pool[Math.floor(random() * pool.length)] ?? null;
}
