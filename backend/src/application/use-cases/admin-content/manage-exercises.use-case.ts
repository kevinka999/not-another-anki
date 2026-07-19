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
  validateExercise,
  type ContentStatus,
  type Exercise,
  type ExerciseContent,
  type ExerciseType,
} from "../../../domain/content/content";

type ExerciseInput = {
  collectionId: string;
  categoryIds: string[];
  type: ExerciseType;
  level: number;
  status?: ContentStatus;
  content: ExerciseContent;
};

@Injectable()
export class ManageExercisesUseCase {
  constructor(
    @Inject(EXERCISE_REPOSITORY)
    private readonly exercises: ExerciseRepository,
    @Inject(COLLECTION_REPOSITORY)
    private readonly collections: CollectionRepository,
    @Inject(CATEGORY_REPOSITORY)
    private readonly categories: CategoryRepository,
  ) {}

  list(filter: Parameters<ExerciseRepository["list"]>[0]) {
    return this.exercises.list(filter);
  }

  async get(id: string): Promise<Exercise> {
    const value = await this.exercises.findById(id);

    if (!value) {
      throw new NotFoundException("Exercise not found");
    }

    return value;
  }

  async create(input: ExerciseInput, now = new Date()): Promise<Exercise> {
    const value = await this.validated({
      id: randomUUID(),
      ...input,
      status: input.status ?? "draft",
      studyLanguage: "",
      createdAt: now,
      updatedAt: now,
    });

    return this.exercises.save(value);
  }

  async update(
    id: string,
    input: Partial<ExerciseInput>,
    now = new Date(),
  ): Promise<Exercise> {
    const current = await this.get(id);
    const value = await this.validated({
      ...current,
      ...input,
      updatedAt: now,
    });

    return this.exercises.save(value);
  }

  private async validated(value: Exercise): Promise<Exercise> {
    const collection = await this.collections.findById(value.collectionId);

    if (!collection) {
      throw new UnprocessableEntityException(
        "Referenced collection does not exist",
      );
    }

    const categories = await this.categories.findByIds(value.categoryIds);

    if (
      categories.length !== new Set(value.categoryIds).size ||
      categories.some(
        (category) => category.studyLanguage !== collection.studyLanguage,
      )
    ) {
      throw new UnprocessableEntityException(
        "Categories must exist and use the collection language",
      );
    }

    const derived = { ...value, studyLanguage: collection.studyLanguage };

    try {
      validateExercise(derived);
    } catch (error) {
      throw new UnprocessableEntityException(
        error instanceof Error ? error.message : "Invalid exercise",
      );
    }

    return derived;
  }
}
