export type Collection = {
  id: string;
  studyLanguage: string;
  name: string;
  description?: string;
  status: "published";
  createdAt: string;
  updatedAt: string;
};

export type Category = {
  id: string;
  studyLanguage: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

export type Progress = {
  collectionId: string;
  masteryTarget: number;
  new: number;
  learning: number;
  dueToday: number;
  masteredReviewing: number;
};

export type LearnerExercise = {
  id: string;
  type: "fill_in_blank";
  level: number;
  content: {
    prompt: { kind: "text"; text: string; blankCount?: number };
    hints: string[];
  };
};

export type StudySession = {
  id: string;
  collectionId: string;
  categoryId?: string;
  nextExercise: LearnerExercise | null;
};

export type AttemptResponse = {
  attemptId: string;
  exerciseId: string;
  submittedAnswer: string;
  result: "correct" | "incorrect";
  feedback: {
    canonicalAnswer: string;
    translation: string;
    explanation: string;
  };
  reviewState: {
    correctStreak: number;
    totalAttempts: number;
    correctAttempts: number;
    lastReviewedAt: string;
    nextReviewAt: string;
    masteryPercent: number;
  };
};

export type AdminExercise = {
  id: string;
  studyLanguage: string;
  collectionId: string;
  categoryIds: string[];
  type:
    | "fill_in_blank"
    | "multiple_choice"
    | "translation"
    | "matching"
    | "listening";
  level: number;
  status: "draft" | "published" | "archived";
  content: {
    prompt: { kind: "text"; text: string; blankCount?: number };
    answer: {
      canonical: string;
      acceptedAlternatives?: string[];
      comparison: "case_insensitive_trimmed" | "exact";
    };
    translation?: string;
    explanation?: string;
    hints?: string[];
  };
  createdAt: string;
  updatedAt: string;
};
