import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import { randomUUID } from "node:crypto";

import {
  EXERCISE_REPOSITORY,
  type ExerciseRepository,
} from "../../ports/content.repository";

import {
  LEARNING_HISTORY_REPOSITORY,
  type LearningHistoryRepository,
} from "../../ports/learning-history.repository";

import type {
  ExerciseAttempt,
  LearnerExerciseState,
} from "../../../domain/reviews/learning-history";

import {
  evaluateAnswer,
  scheduleReview,
} from "../../../domain/reviews/review-engine";

import { ResolveDefaultLearnerUseCase } from "../learners/resolve-default-learner.use-case";

@Injectable()
export class SubmitAttemptUseCase {
  constructor(
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
    @Inject(LEARNING_HISTORY_REPOSITORY)
    private readonly history: LearningHistoryRepository,
    private readonly resolveLearner: ResolveDefaultLearnerUseCase,
  ) {}

  async execute(
    sessionId: string,
    exerciseId: string,
    submittedAnswer: string,
    answeredAt = new Date(),
  ) {
    const learner = await this.resolveLearner.execute();
    const session = await this.history.findSession(sessionId, learner.id);

    if (!session) {
      throw new NotFoundException("Study session not found");
    }

    const currentId = session.shownExerciseIds.at(-1);

    if (currentId !== exerciseId) {
      throw new ConflictException({
        code: "EXERCISE_NOT_CURRENT",
        message: "Exercise is not current",
      });
    }

    if (await this.history.findAttempt(learner.id, exerciseId)) {
      throw new ConflictException({
        code: "EXERCISE_ALREADY_ANSWERED",
        message: "Exercise was already answered",
      });
    }

    const exercise = await this.exercises.findById(exerciseId);

    if (!exercise || exercise.status !== "published") {
      throw new NotFoundException("Published exercise not found");
    }

    const result = evaluateAnswer(exercise.content.answer, submittedAnswer);
    const previous = await this.history.findState(learner.id, exerciseId);
    const scheduled = scheduleReview(previous, result, answeredAt);
    const attempt: ExerciseAttempt = {
      id: randomUUID(),
      learnerId: learner.id,
      exerciseId,
      submittedAnswer,
      result,
      answeredAt,
    };
    const state: LearnerExerciseState = {
      learnerId: learner.id,
      exerciseId,
      correctStreak: scheduled.correctStreak,
      totalAttempts: scheduled.totalAttempts,
      correctAttempts: scheduled.correctAttempts,
      lastReviewedAt: scheduled.lastReviewedAt,
      nextReviewAt: scheduled.nextReviewAt,
      createdAt: previous?.createdAt ?? answeredAt,
      updatedAt: answeredAt,
    };
    await this.history.transaction(async (transaction) => {
      await transaction.appendAttempt(attempt);
      await transaction.saveState(state);
    });

    return {
      attemptId: attempt.id,
      exerciseId,
      submittedAnswer,
      result,
      feedback: {
        canonicalAnswer: exercise.content.answer.canonical,
        translation: exercise.content.translation!,
        explanation: exercise.content.explanation!,
      },
      reviewState: { ...scheduled },
    };
  }
}
