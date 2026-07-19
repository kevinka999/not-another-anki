# Not Another Anki — API Contract

- Base path: `/api`.

## 2. Shared representations

```ts
type CollectionResponse = {
  id: string;
  studyLanguage: string;
  name: string;
  description?: string;
  status: "draft" | "published" | "archived";
  createdAt: string;
  updatedAt: string;
};

type CategoryResponse = {
  id: string;
  studyLanguage: string;
  name: string;
  slug: string;
  createdAt: string;
  updatedAt: string;
};

type ExerciseResponse = {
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
  content: ExerciseContent;
  createdAt: string;
  updatedAt: string;
};
```

`ExerciseContent` has the generic shape defined in `DOMAIN_MODEL.md`. The first
release accepts `fill_in_blank` content with a text prompt and canonical answer
definition.

## 3. Admin content endpoints

### Collections

| Method  | Path                               | Purpose                                                          |
| ------- | ---------------------------------- | ---------------------------------------------------------------- |
| `GET`   | `/admin/collections`               | List collections; optional `studyLanguage` and `status` filters. |
| `POST`  | `/admin/collections`               | Create a collection.                                             |
| `PATCH` | `/admin/collections/:collectionId` | Edit name, description, or status.                               |

Create request:

```json
{
  "studyLanguage": "de",
  "name": "German pronouns",
  "description": "Personal pronouns and their cases.",
  "status": "draft"
}
```

`201` returns `CollectionResponse`. `PATCH` returns `CollectionResponse`;
publishing is rejected with `422` when the collection is not valid for learner
use according to applicable validation.

### Categories

| Method  | Path                            | Purpose                                                    |
| ------- | ------------------------------- | ---------------------------------------------------------- |
| `GET`   | `/admin/categories`             | List reusable categories; optional `studyLanguage` filter. |
| `POST`  | `/admin/categories`             | Create a reusable category.                                |
| `PATCH` | `/admin/categories/:categoryId` | Rename a category.                                         |

Create request:

```json
{
  "studyLanguage": "de",
  "name": "Accusative",
  "slug": "accusative"
}
```

`slug` must be unique within its study language; duplicate values return `409`.

### Exercises

| Method  | Path                           | Purpose                                                                                       |
| ------- | ------------------------------ | --------------------------------------------------------------------------------------------- |
| `GET`   | `/admin/exercises`             | List exercises; supports `collectionId`, `categoryId`, `status`, `type`, and `level` filters. |
| `POST`  | `/admin/exercises`             | Create an exercise.                                                                           |
| `GET`   | `/admin/exercises/:exerciseId` | Get one exercise, including answer data.                                                      |
| `PATCH` | `/admin/exercises/:exerciseId` | Edit an exercise or change its status.                                                        |

Create request:

```json
{
  "collectionId": "de-pronouns",
  "categoryIds": ["pronouns", "accusative", "masculine"],
  "type": "fill_in_blank",
  "level": 2,
  "status": "draft",
  "content": {
    "prompt": { "kind": "text", "text": "Ich sehe ___.", "blankCount": 1 },
    "answer": { "canonical": "ihn", "comparison": "case_insensitive_trimmed" },
    "translation": "Eu vejo ele.",
    "explanation": "\"ihn\" substitui um substantivo masculino."
  }
}
```

The API derives `studyLanguage` from the referenced collection. Categories must
belong to that language. A `PATCH` request uses the same fields as the create
request, all optional, and validates the combined resulting exercise. A change
to `status: "published"` requires translation and explanation. `201` or `200`
returns `ExerciseResponse`.

Archiving uses `PATCH` with `{ "status": "archived" }`; there is no hard-delete
endpoint.

## 4. Learner session endpoints

### Start a session

`POST /study-sessions`

```json
{
  "collectionId": "de-pronouns",
  "categoryId": "accusative"
}
```

`categoryId` is optional. The collection must be published; the category, if
present, must use the collection language. `201` returns:

```json
{
  "id": "session-123",
  "collectionId": "de-pronouns",
  "categoryId": "accusative",
  "nextExercise": {
    "id": "de-pronouns-accusative-001",
    "type": "fill_in_blank",
    "level": 2,
    "content": {
      "prompt": { "kind": "text", "text": "Ich sehe ___.", "blankCount": 1 },
      "hints": []
    }
  }
}
```

The learner-facing exercise representation must never include `answer`,
`translation`, or `explanation` before submission. `nextExercise` is `null` when
no eligible exercise exists.

### Submit an answer

`POST /study-sessions/:sessionId/exercises/:exerciseId/attempts`

```json
{ "submittedAnswer": "Ihn" }
```

The exercise must be the currently displayed, unanswered exercise in the
session. Otherwise return `409` with `EXERCISE_NOT_CURRENT` or
`EXERCISE_ALREADY_ANSWERED`. `201` returns:

```json
{
  "attemptId": "attempt-456",
  "exerciseId": "de-pronouns-accusative-001",
  "submittedAnswer": "Ihn",
  "result": "correct",
  "feedback": {
    "canonicalAnswer": "ihn",
    "translation": "Eu vejo ele.",
    "explanation": "\"ihn\" substitui um substantivo masculino."
  },
  "reviewState": {
    "correctStreak": 1,
    "totalAttempts": 1,
    "correctAttempts": 1,
    "lastReviewedAt": "2026-07-18T10:00:00.000Z",
    "nextReviewAt": "2026-07-18T10:10:00.000Z",
    "masteryPercent": 20
  }
}
```

Feedback is returned for both outcomes. `canonicalAnswer` is always returned
after submission; the client uses `result` to choose its correct or incorrect
presentation.

### Continue the session

`POST /study-sessions/:sessionId/continue`

This endpoint is valid only after the current exercise has been answered. It
selects and records the next exercise, then returns the same session shape as
session creation. If the current exercise is still unanswered, return `409` with
`CURRENT_EXERCISE_UNANSWERED`.

## 5. Learner discovery and progress

### List study collections

`GET /study-collections?studyLanguage=de`

Returns published collections available to the default learner. Answer
definitions and draft/archived collections are never included.

### Collection progress

`GET /study-collections/:collectionId/progress`

Returns `200`:

```json
{
  "collectionId": "de-pronouns",
  "masteryTarget": 5,
  "new": 12,
  "learning": 8,
  "dueToday": 3,
  "masteredReviewing": 5
}
```

Metrics are independent classifications and are not guaranteed to sum to the
collection's exercise count. `dueToday` uses the learner's current calendar day.

### Collection categories

`GET /study-collections/:collectionId/categories` returns categories referenced
by published exercises in the published collection. Learners may pass one
returned category ID when starting a session.

## 6. Status summary

| Status | Meaning                                                                 |
| ------ | ----------------------------------------------------------------------- |
| `200`  | Successful read or update.                                              |
| `201`  | A collection, category, exercise, session, or attempt was created.      |
| `400`  | Invalid JSON, malformed identifier, or invalid primitive request value. |
| `401`  | No authenticated caller when authentication is enabled.                 |
| `403`  | Authenticated caller lacks admin permission.                            |
| `404`  | Requested resource is unavailable or does not exist.                    |
| `409`  | Session/request conflicts with current state.                           |
| `422`  | Request violates content, language, publication, or scheduling rules.   |
