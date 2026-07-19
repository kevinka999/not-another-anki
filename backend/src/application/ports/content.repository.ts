import type {
  Category,
  Collection,
  ContentStatus,
  Exercise,
  ExerciseType,
} from "../../domain/content/content";

export const COLLECTION_REPOSITORY = Symbol("COLLECTION_REPOSITORY");
export const CATEGORY_REPOSITORY = Symbol("CATEGORY_REPOSITORY");
export const EXERCISE_REPOSITORY = Symbol("EXERCISE_REPOSITORY");

export interface CollectionRepository {
  list(filter?: {
    studyLanguage?: string;
    status?: ContentStatus;
  }): Promise<Collection[]>;
  findById(id: string): Promise<Collection | null>;
  save(collection: Collection): Promise<Collection>;
}

export interface CategoryRepository {
  list(filter?: { studyLanguage?: string }): Promise<Category[]>;
  findById(id: string): Promise<Category | null>;
  findByIds(ids: string[]): Promise<Category[]>;
  save(category: Category): Promise<Category>;
}

export interface ExerciseRepository {
  list(filter?: {
    collectionId?: string;
    categoryId?: string;
    status?: ContentStatus;
    type?: ExerciseType;
    level?: number;
  }): Promise<Exercise[]>;
  findById(id: string): Promise<Exercise | null>;
  save(exercise: Exercise): Promise<Exercise>;
}
