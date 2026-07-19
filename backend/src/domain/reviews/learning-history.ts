import type { AttemptResult } from "./review-engine";

export type ExerciseAttempt = {
  id: string;
  learnerId: string;
  exerciseId: string;
  submittedAnswer: string;
  result: AttemptResult;
  answeredAt: Date;
};

export type LearnerExerciseState = {
  learnerId: string;
  exerciseId: string;
  correctStreak: number;
  totalAttempts: number;
  correctAttempts: number;
  lastReviewedAt: Date;
  nextReviewAt: Date;
  createdAt: Date;
  updatedAt: Date;
};

export type StudySession = {
  id: string;
  learnerId: string;
  collectionId: string;
  categoryId?: string;
  shownExerciseIds: string[];
  introducedExerciseIds: string[];
  createdAt: Date;
  updatedAt: Date;
  endedAt?: Date;
};
