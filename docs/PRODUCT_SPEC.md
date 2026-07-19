# Not Another Anki — Product Specification

## 1. Purpose

Not Another Anki is a learning game that combines Duolingo-style active
exercises with Anki-style spaced repetition.

The first learning content is German pronouns. A learner sees a sentence with a
missing part, types the answer, and then receives immediate feedback and an
explanation. Exercises answered incorrectly return sooner; exercises answered
correctly return less often.

The content model must support more study languages and exercise types later,
without tying the data structure to German pronouns.

## 2. Core learning loop

1. The learner chooses a language and a collection of content.
2. The app selects the next exercise that is due for review.
3. If no exercise is due, it introduces an appropriate new exercise, starting
   with the lowest level.
4. The learner completes the prompt and submits an answer.
5. The app checks the answer and shows whether it is correct.
6. The app reveals the answer, translation, and explanation.
7. The attempt updates the learner's review state for that exercise.
8. The learner continues to the next exercise.

The game should not only show new exercises. Reviews take priority, so mistakes
are reinforced before the learner advances too quickly.

## 3. Initial exercise: German pronouns

### Learner view

```text
Ich sehe ___.

[ learner types an answer ]
[ Check ]
```

The target answer is never shown before submission. The translation is also only
shown after the learner answers.

After a correct submission, the feedback area appears below the answer:

```text
Correct! ✓

Translation
Eu vejo ele.

Explanation
"ihn" replaces a masculine noun such as "den Mann".
"er" → "ihn" because the pronoun is the direct object and is in the accusative case.
```

After an incorrect submission, the feedback area clearly marks the answer as
incorrect and reveals the correction:

```text
Not quite.
Correct answer: ihn

Translation
Eu vejo ele.

Explanation
"ihn" replaces a masculine noun such as "den Mann".
"er" → "ihn" because the pronoun is the direct object and is in the accusative case.
```

Showing the explanation after both results makes every attempt a learning moment
rather than only a pass/fail check.

### Answer checking for the first version

- Ignore leading and trailing whitespace.
- Treat capitalization as equal by default (`Ihn` and `ihn`).
- Support one canonical answer plus accepted alternatives, when an exercise
  needs them.
- Do not accept a semantically different answer merely because it is
  grammatically possible; each exercise tests its defined target answer.
- The content author decides whether punctuation is required for a given
  exercise type.

## 4. Content structure

The terms below deliberately separate how content is organised from an
individual item the learner practises.

```text
Study language
└── Collection
    └── Exercise (one independent training unit)
        ├── one or more categories
        ├── level (1–10)
        ├── prompt and answer data
        └── Portuguese translation and explanation
```

### Study language

The language being learned, for example `de` for German. It keeps the
application open to future language courses such as Spanish or English.

### Collection

A named body of related exercises, for example `German pronouns`. Collections
are useful for browsing, enabling/disabling content, and studying a focused
topic.

A collection belongs to one study language.

### Category

A reusable label used to describe an exercise. Categories are not restricted to
one collection: the same exercise can belong to many categories.

Examples for German:

- `pronouns`
- `personal-pronouns`
- `accusative`
- `masculine`
- `direct-object`
- `present-tense`

This allows future study modes such as “review all accusative exercises” or
“practise personal pronouns”, even when the exercises came from different
collections.

### Exercise

One exercise is one stored record and one independently scheduled learning item.
It contains the learning target, the prompt, valid answers, and feedback
content. An exercise belongs to one collection and may belong to zero or more
categories.

Each exercise has a `level` from 1 to 10:

| Level range | Meaning                                                   |
| ----------- | --------------------------------------------------------- |
| 1–3         | Foundation concepts and very common forms                 |
| 4–6         | Normal variations and common grammar combinations         |
| 7–8         | Less familiar forms or multiple concepts together         |
| 9–10        | Advanced, exception-heavy, or context-dependent exercises |

For the pronoun collection, basic forms such as `ich`, `du`, `er`, `sie`, and
`es` should begin at low levels. Case changes and sentences with more
grammatical context can appear at higher levels.

## 5. Generic exercise schema

The database should store a generic exercise envelope plus type-specific
content. `fill_in_blank` is the first exercise type, but it must not be the only
possible one. Translations and explanations are written in Portuguese.

```ts
type Exercise = {
  id: string;
  studyLanguage: string; // e.g. "de"
  collectionId: string;
  categoryIds: string[]; // many-to-many relationship
  type: ExerciseType;
  level: number; // integer, 1–10
  status: "draft" | "published" | "archived";
  content: ExerciseContent;
  createdAt: string;
  updatedAt: string;
};

type ExerciseType =
  | "fill_in_blank"
  | "multiple_choice"
  | "translation"
  | "matching"
  | "listening";

type ExerciseContent = {
  prompt: Prompt;
  answer: AnswerDefinition;
  translation?: string;
  explanation?: string;
  hints?: string[];
};

type Prompt = {
  kind: "text";
  text: string;
  blankCount?: number;
};

type AnswerDefinition = {
  canonical: string;
  acceptedAlternatives?: string[];
  comparison: "case_insensitive_trimmed" | "exact";
};
```

### Example exercise record

```json
{
  "id": "de-pronouns-accusative-001",
  "studyLanguage": "de",
  "collectionId": "de-pronouns",
  "categoryIds": [
    "pronouns",
    "personal-pronouns",
    "accusative",
    "masculine",
    "direct-object"
  ],
  "type": "fill_in_blank",
  "level": 2,
  "status": "published",
  "content": {
    "prompt": {
      "kind": "text",
      "text": "Ich sehe ___ .",
      "blankCount": 1
    },
    "answer": {
      "canonical": "ihn",
      "comparison": "case_insensitive_trimmed"
    },
    "translation": "Eu vejo ele.",
    "explanation": "\"ihn\" substitui um substantivo masculino, como \"den Mann\". \"er\" vira \"ihn\" porque o pronome é objeto direto e está no acusativo."
  }
}
```

## 6. Review and difficulty system

Scheduling belongs to the learner, not the exercise. The same published exercise
therefore has a separate review state for every learner. This state is passive:
it records the current learning data and the next review time calculated by the
review engine. It does not decide what exercise to show next.

```ts
type LearnerExerciseState = {
  learnerId: string;
  exerciseId: string;
  correctStreak: number;
  totalAttempts: number;
  correctAttempts: number;
  lastReviewedAt: string;
  nextReviewAt: string;
};

type ExerciseAttempt = {
  id: string;
  learnerId: string;
  exerciseId: string;
  submittedAnswer: string;
  result: "correct" | "incorrect";
  answeredAt: string;
};
```

An exercise with no `LearnerExerciseState` is new to that learner.
`correctStreak` resets to `0` after an incorrect answer. The historical accuracy
percentage is calculated when needed as `correctAttempts / totalAttempts`; it is
not stored.

### Initial scheduling rules

The review engine is responsible for updating state after an answer, calculating
`nextReviewAt`, unlocking levels, and selecting the next exercise. The first
version should use simple, understandable intervals. It can later be replaced by
a more advanced algorithm without changing exercise content.

| Result           | State update                                                     | Next review             |
| ---------------- | ---------------------------------------------------------------- | ----------------------- |
| Correct answer   | increase `correctStreak`, `totalAttempts`, and `correctAttempts` | based on the new streak |
| Incorrect answer | reset `correctStreak` to `0`; increase `totalAttempts`           | 10 minutes later        |

Suggested intervals after consecutive correct answers:
`10 minutes → 1 day → 3 days → 7 days → 14 days → 30 days`. After the sixth
correct answer in a row, continue using the 30-day interval. A wrong answer
resets the streak and returns the item after 10 minutes.

An exercise reaches initial mastery at a configurable consecutive-correct
target, initially `5`. Mastery can be displayed as
`min((correctStreak / 5) * 100, 100)`, but the engine continues to schedule
mastered exercises at long intervals so the learner does not forget them.

### Choosing the next exercise

For a selected collection or category, the review engine chooses in this order:

1. due exercises that were previously answered incorrectly;
2. other due review exercises;
3. new exercises from the lowest available level;
4. new exercises within the current level, in a varied order.

The engine must avoid frustrating repetition:

- Do not show an incorrect exercise again immediately; use the 10-minute minimum
  delay.
- Do not show the same exercise again until at least three other exercises have
  appeared in the session, unless no other eligible exercise exists.
- Vary exercises with the same priority instead of always using a fixed order.
- Limit new exercises to 10 per session initially.

New exercises unlock gradually. Level 1 is available immediately. Unlock the
next level when the learner has attempted at least 10 distinct exercises in
lower levels and has at least 80% historical accuracy across those lower-level
attempts. The threshold must be configurable.

## 7. Functional requirements for the first release

### Learning session

- Start a session for a collection, or optionally a category filter.
- Display one exercise at a time.
- Use a text input for `fill_in_blank` exercises.
- Allow Enter/Return to submit.
- Show immediate correct/incorrect feedback.
- Do not show the target answer, translation, or explanation before submission.
- On a correct answer, show a success message, then the translation and
  explanation.
- On an incorrect answer, show a wrong-answer message, the correct answer,
  translation, and explanation.
- Prevent resubmission of the same displayed exercise.
- Move to the next exercise only after the learner chooses “Continue”.

### Content management

- Provide an admin-only content area. Ordinary learners have no content-creation
  functionality.
- Allow an admin to create, edit, publish, archive, and list collections.
- Allow an admin to create reusable categories.
- Allow an admin to create, edit, publish, archive, and list exercises.
- Allow an admin to assign one collection and multiple categories to an
  exercise.
- Allow an admin to assign a level from 1 to 10.
- Require a Portuguese translation and explanation for each published exercise.
- Keep drafts out of learner sessions.

### Progress

- Save every answer attempt.
- Update the learner's review state after each attempt.
- Show a simple collection progress view: new, learning, due today, and
  mastered/reviewing items.

## 8. Future exercise types

The shared exercise envelope remains the same. Only `content.prompt` and
`content.answer` need type-specific fields.

| Type              | Example                                          |
| ----------------- | ------------------------------------------------ |
| `multiple_choice` | Choose `ihn` from several pronoun forms          |
| `translation`     | Translate “I see him” into German                |
| `matching`        | Match German pronouns to their forms or meanings |
| `listening`       | Hear a sentence and type the missing word        |

Every type uses the same collection, category, level, Portuguese explanation,
attempt-history, and spaced-review concepts.

## 9. First-release boundaries

- The answer is hidden until the learner submits.
- Translation and explanation are revealed only after submission.
- Translations and explanations are written in Portuguese.
- Only administrators create and manage content; ordinary learners only study
  it.
