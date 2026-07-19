import {
  Inject,
  Injectable,
  NotFoundException,
  UnprocessableEntityException,
} from "@nestjs/common";

import { randomUUID } from "node:crypto";

import {
  CATEGORY_REPOSITORY,
  COLLECTION_REPOSITORY,
  EXERCISE_REPOSITORY,
  type CategoryRepository,
  type CollectionRepository,
  type ExerciseRepository,
} from "../../ports/content.repository";

import {
  LEARNING_HISTORY_REPOSITORY,
  type LearningHistoryRepository,
} from "../../ports/learning-history.repository";

import { selectNextExercise } from "../../../domain/reviews/exercise-selector";

import type { StudySession } from "../../../domain/reviews/learning-history";

import { ResolveDefaultLearnerUseCase } from "../learners/resolve-default-learner.use-case";

import { sessionResponse } from "./session-response";

@Injectable()
export class StartStudySessionUseCase {
  constructor(
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepository,
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
    @Inject(LEARNING_HISTORY_REPOSITORY)
    private readonly history: LearningHistoryRepository,
    private readonly resolveLearner: ResolveDefaultLearnerUseCase,
  ) {}

  async execute(
    input: { collectionId: string; categoryId?: string },
    now = new Date(),
  ) {
    const learner = await this.resolveLearner.execute();
    const collection = await this.collections.findById(input.collectionId);

    if (!collection || collection.status !== "published") {
      throw new NotFoundException("Published collection not found");
    }

    if (input.categoryId) {
      const category = await this.categories.findById(input.categoryId);

      if (!category || category.studyLanguage !== collection.studyLanguage) {
        throw new UnprocessableEntityException(
          "Category does not match collection language",
        );
      }
    }

    const exercises = await this.exercises.list({
      collectionId: collection.id,
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
      status: "published",
      type: "fill_in_blank",
    });
    const exerciseIds = exercises.map((exercise) => exercise.id);
    const states = await this.history.listStates(learner.id, exerciseIds);
    const attempts = await this.history.listAttempts(learner.id, exerciseIds);
    const base: StudySession = {
      id: randomUUID(),
      learnerId: learner.id,
      collectionId: collection.id,
      ...(input.categoryId ? { categoryId: input.categoryId } : {}),
      shownExerciseIds: [],
      introducedExerciseIds: [],
      createdAt: now,
      updatedAt: now,
    };
    const next = selectNextExercise({
      exercises,
      states,
      attempts,
      session: base,
      now,
    });
    const session = next
      ? {
          ...base,
          shownExerciseIds: [next.id],
          introducedExerciseIds: states.some(
            (state) => state.exerciseId === next.id,
          )
            ? []
            : [next.id],
        }
      : base;
    await this.history.createSession(session);

    return sessionResponse(session, next);
  }
}
