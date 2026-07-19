import type { Exercise } from "../../../domain/content/content";

import type { StudySession } from "../../../domain/reviews/learning-history";

export function sessionResponse(
  session: StudySession,
  exercise: Exercise | null,
) {
  return {
    id: session.id,
    collectionId: session.collectionId,
    ...(session.categoryId ? { categoryId: session.categoryId } : {}),
    nextExercise: exercise
      ? {
          id: exercise.id,
          type: exercise.type,
          level: exercise.level,
          content: {
            prompt: exercise.content.prompt,
            hints: exercise.content.hints ?? [],
          },
        }
      : null,
  };
}
