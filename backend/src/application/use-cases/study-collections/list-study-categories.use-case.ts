import { Inject, Injectable, NotFoundException } from "@nestjs/common";

import {
  CATEGORY_REPOSITORY,
  COLLECTION_REPOSITORY,
  EXERCISE_REPOSITORY,
  type CategoryRepository,
  type CollectionRepository,
  type ExerciseRepository,
} from "../../ports/content.repository";

@Injectable()
export class ListStudyCategoriesUseCase {
  constructor(
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepository,
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
  ) {}

  async execute(collectionId: string) {
    const collection = await this.collections.findById(collectionId);

    if (!collection || collection.status !== "published") {
      throw new NotFoundException("Published collection not found");
    }

    const exercises = await this.exercises.list({
      collectionId,
      status: "published",
      type: "fill_in_blank",
    });

    return this.categories.findByIds([
      ...new Set(exercises.flatMap((exercise) => exercise.categoryIds)),
    ]);
  }
}
