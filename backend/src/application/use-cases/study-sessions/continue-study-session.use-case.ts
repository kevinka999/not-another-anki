import {
  ConflictException,
  Inject,
  Injectable,
  NotFoundException,
} from "@nestjs/common";

import {
  EXERCISE_REPOSITORY,
  type ExerciseRepository,
} from "../../ports/content.repository";

import {
  LEARNING_HISTORY_REPOSITORY,
  type LearningHistoryRepository,
} from "../../ports/learning-history.repository";

import { selectNextExercise } from "../../../domain/reviews/exercise-selector";

import { ResolveDefaultLearnerUseCase } from "../learners/resolve-default-learner.use-case";

import { sessionResponse } from "./session-response";

@Injectable()
export class ContinueStudySessionUseCase {
  constructor(
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
    @Inject(LEARNING_HISTORY_REPOSITORY)
    private readonly history: LearningHistoryRepository,
    private readonly resolveLearner: ResolveDefaultLearnerUseCase,
  ) {}

  async execute(sessionId: string, now = new Date()) {
    const learner = await this.resolveLearner.execute();
    const session = await this.history.findSession(sessionId, learner.id);

    if (!session) {
      throw new NotFoundException("Study session not found");
    }

    const current = session.shownExerciseIds.at(-1);

    if (current && !(await this.history.findAttempt(learner.id, current))) {
      throw new ConflictException({
        code: "CURRENT_EXERCISE_UNANSWERED",
        message: "Current exercise must be answered first",
      });
    }

    const exercises = await this.exercises.list({
      collectionId: session.collectionId,
      ...(session.categoryId ? { categoryId: session.categoryId } : {}),
      status: "published",
      type: "fill_in_blank",
    });
    const ids = exercises.map((exercise) => exercise.id);
    const states = await this.history.listStates(learner.id, ids);
    const attempts = await this.history.listAttempts(learner.id, ids);
    const next = selectNextExercise({
      exercises,
      states,
      attempts,
      session,
      now,
    });
    const updated = next
      ? {
          ...session,
          shownExerciseIds: [...session.shownExerciseIds, next.id],
          introducedExerciseIds:
            states.some((state) => state.exerciseId === next.id) ||
            session.introducedExerciseIds.includes(next.id)
              ? session.introducedExerciseIds
              : [...session.introducedExerciseIds, next.id],
          updatedAt: now,
        }
      : { ...session, updatedAt: now, endedAt: now };
    await this.history.saveSession(updated);

    return sessionResponse(updated, next);
  }
}
