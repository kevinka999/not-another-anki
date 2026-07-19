export const CONTENT_STATUSES = ["draft", "published", "archived"] as const;
export const EXERCISE_TYPES = [
  "fill_in_blank",
  "multiple_choice",
  "translation",
  "matching",
  "listening",
] as const;
export type ContentStatus = (typeof CONTENT_STATUSES)[number];
export type ExerciseType = (typeof EXERCISE_TYPES)[number];

export type Collection = {
  id: string;
  studyLanguage: string;
  name: string;
  description?: string;
  status: ContentStatus;
  createdAt: Date;
  updatedAt: Date;
};

export type Category = {
  id: string;
  studyLanguage: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
};

export type AnswerDefinition = {
  canonical: string;
  acceptedAlternatives?: string[];
  comparison: "case_insensitive_trimmed" | "exact";
};

export type ExerciseContent = {
  prompt: { kind: "text"; text: string; blankCount?: number };
  answer: AnswerDefinition;
  translation?: string;
  explanation?: string;
  hints?: string[];
};

export type Exercise = {
  id: string;
  studyLanguage: string;
  collectionId: string;
  categoryIds: string[];
  type: ExerciseType;
  level: number;
  status: ContentStatus;
  content: ExerciseContent;
  createdAt: Date;
  updatedAt: Date;
};

export class ContentValidationError extends Error {}

export function validateCollection(collection: Collection): void {
  if (
    !collection.id.trim() ||
    !collection.studyLanguage.trim() ||
    !collection.name.trim()
  ) {
    throw new ContentValidationError(
      "Collection id, study language, and name are required",
    );
  }
}

export function validateCategory(category: Category): void {
  if (
    !category.id.trim() ||
    !category.studyLanguage.trim() ||
    !category.name.trim() ||
    !/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(category.slug)
  ) {
    throw new ContentValidationError(
      "Category requires an id, language, name, and kebab-case slug",
    );
  }
}

export function validateExercise(exercise: Exercise): void {
  if (
    !Number.isInteger(exercise.level) ||
    exercise.level < 1 ||
    exercise.level > 10
  ) {
    throw new ContentValidationError(
      "Exercise level must be an integer from 1 through 10",
    );
  }

  if (exercise.type !== "fill_in_blank") {
    throw new ContentValidationError(
      "Only fill_in_blank exercises are supported in the MVP",
    );
  }

  if (
    !exercise.content.prompt.text.trim() ||
    !exercise.content.answer.canonical.trim()
  ) {
    throw new ContentValidationError(
      "Prompt text and canonical answer are required",
    );
  }

  if (
    (exercise.content.prompt.blankCount ?? 1) !== 1 ||
    !exercise.content.prompt.text.includes("___")
  ) {
    throw new ContentValidationError(
      "Fill-in-the-blank prompts require exactly one blank",
    );
  }

  if (
    exercise.status === "published" &&
    (!exercise.content.translation?.trim() ||
      !exercise.content.explanation?.trim())
  ) {
    throw new ContentValidationError(
      "Published exercises require Portuguese translation and explanation",
    );
  }
}
