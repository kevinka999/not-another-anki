import type {
  ExerciseAttempt,
  LearnerExerciseState,
  StudySession,
} from "../../domain/reviews/learning-history";

export const LEARNING_HISTORY_REPOSITORY = Symbol(
  "LEARNING_HISTORY_REPOSITORY",
);
export interface LearningHistoryTransaction {
  appendAttempt(attempt: ExerciseAttempt): Promise<ExerciseAttempt>;
  saveState(state: LearnerExerciseState): Promise<LearnerExerciseState>;
}

export interface LearningHistoryRepository extends LearningHistoryTransaction {
  findAttempt(
    learnerId: string,
    exerciseId: string,
    answeredAt?: Date,
  ): Promise<ExerciseAttempt | null>;
  listAttempts(
    learnerId: string,
    exerciseIds?: string[],
  ): Promise<ExerciseAttempt[]>;
  findState(
    learnerId: string,
    exerciseId: string,
  ): Promise<LearnerExerciseState | null>;
  listStates(
    learnerId: string,
    exerciseIds?: string[],
    dueBefore?: Date,
  ): Promise<LearnerExerciseState[]>;
  createSession(session: StudySession): Promise<StudySession>;
  findSession(id: string, learnerId: string): Promise<StudySession | null>;
  saveSession(session: StudySession): Promise<StudySession>;
  transaction<T>(
    work: (transaction: LearningHistoryTransaction) => Promise<T>,
  ): Promise<T>;
}
