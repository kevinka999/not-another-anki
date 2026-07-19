import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import { ConfigService } from "@nestjs/config";

import {
  COLLECTION_REPOSITORY,
  EXERCISE_REPOSITORY,
  type CollectionRepository,
  type ExerciseRepository,
} from "../../ports/content.repository";

import {
  LEARNING_HISTORY_REPOSITORY,
  type LearningHistoryRepository,
} from "../../ports/learning-history.repository";

import type { Environment } from "../../../infrastructure/config/environment";

import { ResolveDefaultLearnerUseCase } from "../learners/resolve-default-learner.use-case";

export function calendarDay(value: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", {
    timeZone,
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).format(value);
}

@Injectable()
export class GetCollectionProgressUseCase {
  constructor(
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
    @Inject(LEARNING_HISTORY_REPOSITORY)
    private readonly history: LearningHistoryRepository,
    private readonly resolveLearner: ResolveDefaultLearnerUseCase,
    private readonly config: ConfigService<Environment, true>,
  ) {}

  async execute(collectionId: string, now = new Date()) {
    const collection = await this.collections.findById(collectionId);

    if (!collection || collection.status !== "published") {
      throw new NotFoundException("Published collection not found");
    }

    const learner = await this.resolveLearner.execute();
    const exercises = await this.exercises.list({
      collectionId,
      status: "published",
      type: "fill_in_blank",
    });
    const states = await this.history.listStates(
      learner.id,
      exercises.map((exercise) => exercise.id),
    );
    const byId = new Map(states.map((state) => [state.exerciseId, state]));
    const masteryTarget = 5;
    const timeZone = this.config.get("learnerTimezone", { infer: true });
    const today = calendarDay(now, timeZone);

    return {
      collectionId,
      masteryTarget,
      new: exercises.filter((exercise) => !byId.has(exercise.id)).length,
      learning: states.filter((state) => state.correctStreak < masteryTarget)
        .length,
      dueToday: states.filter(
        (state) => calendarDay(state.nextReviewAt, timeZone) === today,
      ).length,
      masteredReviewing: states.filter(
        (state) => state.correctStreak >= masteryTarget,
      ).length,
    };
  }
}
