# Not Another Anki — Domain Model

## 1. Scope and ownership

This document defines the domain entities, persistence rules, and learning
workflow for the first release. Product behaviour belongs in `PRODUCT_SPEC.md`;
HTTP request and response shapes belong in `API_CONTRACT.md`.

| Area                    | Owner          | Purpose                                                      |
| ----------------------- | -------------- | ------------------------------------------------------------ |
| Content                 | Administrators | Create and publish reusable learning material.               |
| Progress and scheduling | Learner        | Track attempts and determine when each exercise is reviewed. |
| Exercise selection      | Review engine  | Select the next eligible exercise for the active session.    |

The first release resolves one default learner for every learner-facing action.
All learner-owned records must still retain `learnerId` so authentication and
multiple learners can be introduced without changing the data model.

## 2. Content entities

### StudyLanguage

`StudyLanguage` identifies the language being learned, such as `de`. It is
initially represented by the `studyLanguage` value stored on a collection and
its exercises; a separate persisted language catalogue is not required for the
MVP.

### Collection

```ts
type Collection = {
  id: string;
  studyLanguage: string;
  name: string;
  description?: string;
  status: "draft" | "published" | "archived";
  createdAt: Date;
  updatedAt: Date;
};
```

- A collection belongs to exactly one study language.
- Only published collections are available to learners.
- Archiving preserves content and learner history, but prevents new learner
  sessions for that collection.

### Category

```ts
type Category = {
  id: string;
  studyLanguage: string;
  name: string;
  slug: string;
  createdAt: Date;
  updatedAt: Date;
};
```

- Categories are reusable within a study language and are not owned by a
  collection.
- `slug` is unique per study language and provides stable human-readable
  identification.
- An exercise may have no categories or many categories.

### Exercise

```ts
type Exercise = {
  id: string;
  studyLanguage: string;
  collectionId: string;
  categoryIds: string[];
  type: ExerciseType;
  level: number;
  status: "draft" | "published" | "archived";
  content: ExerciseContent;
  createdAt: Date;
  updatedAt: Date;
};

type ExerciseType =
  | "fill_in_blank"
  | "multiple_choice"
  | "translation"
  | "matching"
  | "listening";

type ExerciseContent = {
  prompt: {
    kind: "text";
    text: string;
    blankCount?: number;
  };
  answer: {
    canonical: string;
    acceptedAlternatives?: string[];
    comparison: "case_insensitive_trimmed" | "exact";
  };
  translation?: string;
  explanation?: string;
  hints?: string[];
};
```

Rules:

- `studyLanguage` must match the owning collection and every referenced
  category.
- `level` is an integer from 1 through 10.
- An exercise has exactly one collection.
- A published exercise requires a non-empty Portuguese `translation` and
  `explanation`.
- Only published exercises are eligible for learner sessions. Existing attempts
  and states remain intact if an exercise is later archived.
- The generic envelope is stable. New exercise types extend type-specific prompt
  and answer data without changing collection, category, level, attempt, or
  scheduling concepts.

## 3. Learner progress entities

### Learner

```ts
type Learner = {
  id: string;
  displayName?: string;
  createdAt: Date;
  updatedAt: Date;
};
```

The MVP uses a resolved default learner. A learner is a real domain owner, not a
placeholder omitted from progress records.

### LearnerExerciseState

```ts
type LearnerExerciseState = {
  learnerId: string;
  exerciseId: string;
  correctStreak: number;
  totalAttempts: number;
  correctAttempts: number;
  lastReviewedAt: Date;
  nextReviewAt: Date;
  createdAt: Date;
  updatedAt: Date;
};
```

- There is at most one state for each `(learnerId, exerciseId)` pair; this pair
  must be uniquely indexed.
- No state means that the exercise is new to that learner.
- Historical accuracy is derived as `correctAttempts / totalAttempts`, never
  persisted separately.
- `lastReviewedAt` and `nextReviewAt` are set when the first attempt creates the
  state.

### ExerciseAttempt

```ts
type ExerciseAttempt = {
  id: string;
  learnerId: string;
  exerciseId: string;
  submittedAnswer: string;
  result: "correct" | "incorrect";
  answeredAt: Date;
};
```

Attempts are append-only learning history. Do not overwrite, delete as routine
cleanup, or derive past attempts from the mutable review state.

### StudySession

```ts
type StudySession = {
  id: string;
  learnerId: string;
  collectionId: string;
  categoryId?: string;
  shownExerciseIds: string[];
  introducedExerciseIds: string[];
  createdAt: Date;
  updatedAt: Date;
  endedAt?: Date;
};
```

A session holds short-lived selection context rather than scheduling truth. It
is used to enforce the ten-new-exercise limit and the three-other-exercises
repetition rule. A category filter is valid only when the category and
collection share the selected study language.

## 4. Answer evaluation

Answer checking is deterministic application/domain logic.

1. Read the submitted answer exactly as entered for
   `ExerciseAttempt.submittedAnswer`.
2. For `case_insensitive_trimmed`, trim leading and trailing whitespace and
   compare case-insensitively against the canonical answer and every accepted
   alternative.
3. For `exact`, compare exactly; the content author decides whether punctuation
   is therefore required.
4. Return `correct` when any permitted answer matches; otherwise return
   `incorrect`.

The evaluator never accepts an answer simply because it is grammatically or
semantically plausible. It evaluates only the exercise's defined answers.

## 5. Review engine

The review engine owns selection, scheduling, level unlocking, and progress
classification. `LearnerExerciseState` records its decisions but does not select
exercises itself.

### State update after an attempt

Every accepted answer submission is one atomic workflow:

1. Evaluate the answer against the published exercise definition.
2. Append an `ExerciseAttempt`.
3. Create or update `LearnerExerciseState`.
4. Set `lastReviewedAt` to the current time and calculate `nextReviewAt`.

| Result    | `correctStreak`  | Counters                                        | Next review interval          |
| --------- | ---------------- | ----------------------------------------------- | ----------------------------- |
| Correct   | Increment by one | Increment `totalAttempts` and `correctAttempts` | Based on the resulting streak |
| Incorrect | Reset to `0`     | Increment `totalAttempts` only                  | 10 minutes                    |

Correct-streak intervals are: 1 → 10 minutes, 2 → 1 day, 3 → 3 days, 4 → 7 days,
5 → 14 days, 6 or more → 30 days. Times are calculated from the answer time.

Initial mastery is reached at a configurable consecutive-correct target,
initially `5`. Its display percentage is
`min((correctStreak / target) * 100, 100)`. Mastery does not remove an exercise
from future review.

### Level unlocking

- Level 1 is unlocked immediately.
- A later level unlocks when the learner has attempted at least the configurable
  minimum of 10 distinct published exercises in all lower levels and has at
  least the configurable 80% historical accuracy across attempts on those
  lower-level exercises.
- Distinct-exercise counting is based on attempts, not merely exercises shown in
  a session.
- Accuracy uses all lower-level attempts: total correct lower-level attempts
  divided by total lower-level attempts.

### Next-exercise selection

For the session's collection and optional category filter, consider only
published exercises in the collection that match the filter. Select in this
priority order:

1. Due exercises with an earlier incorrect attempt than their latest correct
   progression priority.
2. Other exercises whose `nextReviewAt` is at or before now.
3. New exercises from the lowest unlocked level containing eligible new content.
4. Other new exercises in the current lowest eligible level.

Within the same priority, vary selection rather than relying on database
insertion order. Exclude an exercise shown in the last three session selections
when another eligible exercise exists. A previously incorrect exercise remains
ineligible until its ten-minute `nextReviewAt` delay passes. Introduce at most
10 new exercises in one session.

If nothing is eligible, the engine returns no next exercise rather than
violating the delay, publication, or repetition rules.

## 6. Progress classifications

Collection progress is calculated for published exercises in the selected
collection:

| Classification     | Definition                                                                     |
| ------------------ | ------------------------------------------------------------------------------ |
| New                | No state exists for the learner.                                               |
| Learning           | A state exists and `correctStreak` is below the mastery target.                |
| Due today          | A state exists and `nextReviewAt` falls on the learner's current calendar day. |
| Mastered/reviewing | A state exists and `correctStreak` is at least the mastery target.             |

These counts may overlap only where their names imply a time/status view: for
example, a mastered item can also be due today. The API returns each metric
independently and does not imply that the four values sum to the total exercise
count.

## 7. Persistence and integrity

- Store identifiers as stable database IDs; public API responses serialize them
  as strings.
- Persist timestamps in UTC and apply the learner's timezone only when
  calculating calendar-based views such as `dueToday`.
- Enforce referential integrity in application validation: referenced
  collection, category, learner, and exercise records must exist.
- Do not physically delete content that has attempts or learner state. Archive
  it instead.
- Create indexes for exercise collection/status/level, category membership,
  attempt learner/exercise/time, and learner-state learner/exercise and
  learner/next-review-time queries.
