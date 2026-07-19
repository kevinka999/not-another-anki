import { Inject, Injectable } from "@nestjs/common";

import {
  EXERCISE_REPOSITORY,
  type ExerciseRepository,
} from "../../ports/content.repository";

import type { Exercise } from "../../../domain/content/content";

@Injectable()
export class ListPublishedExercisesUseCase {
  constructor(
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
  ) {}

  list(collectionId: string, categoryId?: string): Promise<Exercise[]> {
    return this.exercises.list({
      collectionId,
      ...(categoryId ? { categoryId } : {}),
      status: "published",
      type: "fill_in_blank",
    });
  }
}
