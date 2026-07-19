# Not Another Anki — MVP Implementation Plan

## Goal

Deliver the first complete German-pronoun learning loop: content can be managed
and published, and one fixed learner can study published exercises with
immediate Portuguese feedback, persisted attempts, and simple spaced repetition.

The plan is backend-first. Complete the backend phases before starting the
frontend phases so the UI can build against stable HTTP contracts.

## MVP identity and access decision

- The MVP has one fixed learner resolved inside the backend. Learner-facing
  requests never accept a `learnerId` from the client.
- Persist `learnerId` on sessions, attempts, and review state so authentication
  and multiple learners can be added later without changing the learning data
  model.
- Do not build registration, login, logout, password handling, tokens, sessions
  for authentication, account settings, or learner switching.
- Admin pages and `/api/admin/*` endpoints remain separate from learner
  navigation, but authentication and authorization are deferred. For the MVP,
  “admin-only” describes the product surface, not a security boundary.
- Do not add a temporary client-side user picker or mock authentication flow.

See
[Product Specification — First-release boundaries](./PRODUCT_SPEC.md#9-first-release-boundaries),
[Domain Model — Learner](./DOMAIN_MODEL.md#learner), and
[API Contract — Status summary](./API_CONTRACT.md#6-status-summary).

## Delivery rules

- Each phase is a self-contained delivery block and should leave the repository
  runnable and its completed behavior tested.
- Finish phases in order. Backend phases 1–10 precede frontend phases 11–16.
- Keep controllers thin, workflows in use cases, domain code framework-free, and
  persistence behind application ports and explicit mappers.
- Use kebab-case file and folder names. Follow app-specific `AGENTS.md`
  instructions while working inside `backend/` or `frontend/`.
- When behavior or contracts change, update the relevant shared documents in the
  same delivery: `PRODUCT_SPEC.md`, `DOMAIN_MODEL.md`, and/or `API_CONTRACT.md`.
- Check a phase only after its implementation, tests, and relevant documentation
  are complete.

## Backend deliveries

### Phase 1 — Backend project shell

- [x] Scaffold the NestJS TypeScript application under `backend/`.
- [x] Add package scripts for development, build, lint, unit tests, and
      integration tests.
- [x] Establish the source layout only where real code is needed: `domain/`,
      `application/`, and `infrastructure/`.
- [x] Configure the `/api` base path, request validation, global error handling,
      CORS for local frontend development, and a health endpoint.
- [x] Add environment validation with an example environment file; fail clearly
      when required configuration is missing.

Deliverable: the API starts locally, `GET /api/health` succeeds, and build,
lint, and test commands pass without MongoDB-dependent features.

Read before implementation:
[Backend Architecture — Core Rules](../backend/docs/ARCHITECTURE.md#core-rules),
[Dependency Direction](../backend/docs/ARCHITECTURE.md#dependency-direction),
and [Source Shape](../backend/docs/ARCHITECTURE.md#source-shape).

### Phase 2 — MongoDB foundation and fixed learner

- [x] Add a repeatable local MongoDB setup and configure it as a replica set so
      the later attempt workflow can use transactions in development and tests.
- [x] Configure Mongoose, connection lifecycle handling, and a database
      infrastructure module.
- [x] Define how schema/index changes are applied and versioned; keep seed data
      separate from structural database setup.
- [x] Define the learner domain model, persistence schema, mapper, repository
      port, MongoDB repository, injection token, and module wiring.
- [x] Create an idempotent bootstrap/seed operation for one stable default
      learner.
- [x] Implement a default-learner resolver used internally by every
      learner-facing use case.
- [x] Add indexes and integration tests for learner persistence and repeatable
      bootstrap behavior.

Deliverable: the backend connects to MongoDB and always resolves the same
persisted learner without receiving identity from an HTTP request.

Read before implementation:
[Domain Model — Learner progress entities](./DOMAIN_MODEL.md#3-learner-progress-entities),
[Persistence and integrity](./DOMAIN_MODEL.md#7-persistence-and-integrity), and
[Backend Architecture — Dependency Injection and Ports](../backend/docs/ARCHITECTURE.md#dependency-injection-and-ports).

### Phase 3 — Content domain and persistence

- [x] Implement domain models and validation for collections, reusable
      categories, and the generic exercise envelope.
- [x] Support the full future-facing exercise type enum in storage, while
      accepting only `fill_in_blank` behavior for the MVP.
- [x] Add Mongoose schemas, indexes, explicit mappers, repository ports,
      implementations, and DI tokens for all content entities.
- [x] Enforce stable string API identifiers, UTC timestamps, unique category
      slug per study language, exercise collection/status/level indexes, and
      category membership indexes.
- [x] Test mapping, persistence constraints, and draft/published/archived state
      representation.

Deliverable: collections, categories, and exercises can be persisted and
retrieved through application ports without exposing Mongoose documents outside
infrastructure.

Read before implementation:
[Product Specification — Content structure](./PRODUCT_SPEC.md#4-content-structure),
[Generic exercise schema](./PRODUCT_SPEC.md#5-generic-exercise-schema),
[Domain Model — Content entities](./DOMAIN_MODEL.md#2-content-entities), and
[Backend Architecture — Naming and File Creation](../backend/docs/ARCHITECTURE.md#naming-and-file-creation).

### Phase 4 — Collection and category administration API

- [x] Implement list, create, and update use cases and endpoints for
      collections.
- [x] Support publishing and archiving collections through update operations; do
      not add hard-delete endpoints.
- [x] Implement list, create, and rename use cases and endpoints for reusable
      categories.
- [x] Support the documented collection and category filters.
- [x] Return the documented `409` for duplicate language/slug pairs and
      consistent validation/not-found errors.

Deliverable: an API client can manage collection and category records through
the documented `/api/admin/*` endpoints.

Read before implementation:
[Product Specification — Content management](./PRODUCT_SPEC.md#content-management),
[Domain Model — Collection and Category](./DOMAIN_MODEL.md#2-content-entities),
and
[API Contract — Collections and Categories](./API_CONTRACT.md#3-admin-content-endpoints).

### Phase 5 — Exercise administration API and publication rules

- [x] Implement exercise list, get, create, and update use cases and endpoints
      with every documented filter.
- [x] Derive `studyLanguage` from the selected collection instead of trusting
      client input.
- [x] Validate collection existence, category existence and language
      consistency, level `1–10`, fill-in-the-blank content, and the combined
      result of partial updates.
- [x] Require non-empty Portuguese translation and explanation before
      publishing.
- [x] Implement archiving through `PATCH`; preserve content and future learner
      history.
- [x] Add integration tests proving drafts and archived exercises cannot leak
      into learner queries.

Deliverable: an API client can create, edit, publish, archive, inspect, and
filter valid `fill_in_blank` exercises.

Read before implementation:
[Product Specification — Initial exercise](./PRODUCT_SPEC.md#3-initial-exercise-german-pronouns),
[Domain Model — Exercise](./DOMAIN_MODEL.md#exercise), and
[API Contract — Exercises](./API_CONTRACT.md#exercises).

### Phase 6 — Answer evaluation and review scheduling domain

- [x] Implement deterministic answer evaluation for `case_insensitive_trimmed`
      and `exact`, including canonical answers and accepted alternatives.
- [x] Preserve the submitted answer exactly as entered for attempt history.
- [x] Implement pure scheduling logic for correct-streak intervals,
      incorrect-answer reset, mastery percentage, and configurable thresholds.
- [x] Implement pure level-unlocking calculations based on distinct lower-level
      exercises attempted and historical lower-level accuracy.
- [x] Add focused unit tests for boundary cases, intervals, streak reset,
      mastery cap, unlocking threshold, and accuracy calculation.

Deliverable: framework-free domain/application services can evaluate answers and
calculate all review-state transitions deterministically.

Read before implementation:
[Product Specification — Answer checking](./PRODUCT_SPEC.md#answer-checking-for-the-first-version),
[Review and difficulty system](./PRODUCT_SPEC.md#6-review-and-difficulty-system),
and
[Domain Model — Answer evaluation and Review engine](./DOMAIN_MODEL.md#4-answer-evaluation).

### Phase 7 — Learning-history persistence

- [x] Add append-only `ExerciseAttempt` persistence.
- [x] Add `LearnerExerciseState` persistence with a unique
      `(learnerId, exerciseId)` index.
- [x] Add `StudySession` persistence with shown and introduced exercise
      histories.
- [x] Add query capabilities and indexes needed by due-review selection,
      lower-level accuracy, new-item limits, repetition avoidance, and progress
      calculations.
- [x] Define and implement a MongoDB transaction boundary for attempt creation
      and learner-state mutation.

Deliverable: all learner-owned records are scoped to the fixed learner and
support the review workflows without denormalizing derived accuracy.

Read before implementation:
[Domain Model — Learner progress entities](./DOMAIN_MODEL.md#3-learner-progress-entities),
[State update after an attempt](./DOMAIN_MODEL.md#state-update-after-an-attempt),
and [Persistence and integrity](./DOMAIN_MODEL.md#7-persistence-and-integrity).

### Phase 8 — Exercise selection and session start

- [x] Implement next-exercise selection for a published collection and optional
      category filter.
- [x] Apply priority in order: previously incorrect due items, other due
      reviews, then new items from the lowest unlocked level.
- [x] Enforce the 10-minute incorrect-answer delay, three-other-exercise
      repetition rule, varied same-priority selection, unlocked levels, and
      ten-new-exercise session limit.
- [x] Implement `POST /api/study-sessions` and record the selected current
      exercise in session history.
- [x] Return only learner-safe exercise data; never expose answer, translation,
      or explanation before submission.
- [x] Return `nextExercise: null` rather than violating eligibility rules when
      nothing is available.

Deliverable: the fixed learner can start a valid persisted session and receive
one safe, correctly selected exercise.

Read before implementation:
[Product Specification — Choosing the next exercise](./PRODUCT_SPEC.md#choosing-the-next-exercise),
[Domain Model — Next-exercise selection](./DOMAIN_MODEL.md#next-exercise-selection),
and [API Contract — Start a session](./API_CONTRACT.md#start-a-session).

### Phase 9 — Attempt submission and session continuation

- [x] Implement the atomic submit-attempt use case: validate current exercise,
      evaluate, append the attempt, update learner state, and reveal feedback.
- [x] Prevent duplicate or out-of-order submissions with the documented
      `EXERCISE_NOT_CURRENT` and `EXERCISE_ALREADY_ANSWERED` conflicts.
- [x] Return canonical answer, Portuguese translation, Portuguese explanation,
      and updated review state after both correct and incorrect submissions.
- [x] Implement explicit session continuation only after the current exercise is
      answered.
- [x] Select and record the next exercise on continuation; return
      `CURRENT_EXERCISE_UNANSWERED` when appropriate.
- [x] Add integration tests for a multi-exercise session, submission conflicts,
      state updates, delay, repetition avoidance, and no-eligible-item behavior.

Deliverable: the backend supports the complete start → answer → feedback →
continue learning loop with persisted history.

Read before implementation:
[Product Specification — Core learning loop](./PRODUCT_SPEC.md#2-core-learning-loop),
[Learning session requirements](./PRODUCT_SPEC.md#learning-session),
[Domain Model — State update after an attempt](./DOMAIN_MODEL.md#state-update-after-an-attempt),
and [API Contract — Submit and Continue](./API_CONTRACT.md#submit-an-answer).

### Phase 10 — Learner discovery, progress, seed data, and backend release

- [x] Implement published collection discovery with optional study-language
      filtering.
- [x] Implement collection progress for new, learning, due today, and
      mastered/reviewing classifications.
- [x] Calculate `dueToday` using a configured fixed-learner timezone while
      persisting timestamps in UTC.
- [x] Create a repeatable seed dataset with the fixed learner and enough
      published German-pronoun exercises across categories and levels to
      exercise selection rules.
- [x] Complete backend unit and integration coverage for content validation,
      scheduling, sessions, attempts, progress, and learner-data scoping.
- [x] Document local backend/MongoDB setup, seeding, environment values, and
      verification commands.

Deliverable: the backend contract is stable, seeded, documented, and
independently usable by an API client before frontend work begins.

Read before implementation:
[Product Specification — Progress](./PRODUCT_SPEC.md#progress),
[Domain Model — Progress classifications](./DOMAIN_MODEL.md#6-progress-classifications),
and
[API Contract — Learner discovery and progress](./API_CONTRACT.md#5-learner-discovery-and-progress).

## Frontend deliveries

### Phase 11 — Frontend shell, design foundation, and PWA baseline

- [x] Scaffold the React/TypeScript Vite application under `frontend/`.
- [x] Configure Tailwind and define reusable design tokens in
      `src/design/tokens.css`.
- [x] Establish Atomic Design folders for domain-agnostic shared components and
      `pages/` for feature composition.
- [x] Add routing with separate learner and admin areas; ordinary learner
      navigation must not expose authoring controls.
- [x] Add a typed API-client boundary, server-error mapping, environment
      configuration, and loading/empty/error primitives.
- [x] Configure the mobile-first PWA manifest, installability baseline,
      responsive shell, safe-area behavior, and touch-friendly defaults.

Deliverable: an installable, responsive frontend shell runs locally and can call
the stable backend health endpoint.

Read before implementation:
[Frontend Agent Instructions](../frontend/AGENTS.md),
[Product Specification — Purpose](./PRODUCT_SPEC.md#1-purpose), and
[API Contract](./API_CONTRACT.md).

### Phase 12 — Learner collection discovery and progress UI

- [x] Build the published collection list with language filtering where useful
      for the first dataset.
- [x] Build a collection detail/start surface with an optional category filter.
- [x] Display new, learning, due today, and mastered/reviewing metrics without
      implying that all counts must sum to the collection total.
- [x] Handle no collections, unavailable collection, loading, and API failure
      states.
- [x] Keep learner identity invisible; send no learner ID and show no account
      controls.

Deliverable: the fixed learner can browse available content, understand
collection progress, and start a study session on mobile or desktop.

Read before implementation:
[Product Specification — Core learning loop](./PRODUCT_SPEC.md#2-core-learning-loop),
[Progress](./PRODUCT_SPEC.md#progress), and
[API Contract — Learner discovery and progress](./API_CONTRACT.md#5-learner-discovery-and-progress).

### Phase 13 — Learner exercise and feedback flow

- [x] Build the one-at-a-time `fill_in_blank` exercise screen with a text input,
      touch-friendly Check button, and Enter/Return submission.
- [x] Never render answer data, translation, or explanation before successful
      submission.
- [x] Disable repeat submission while pending and after an accepted attempt.
- [x] Build clearly distinct correct and incorrect feedback; reveal the
      canonical answer on incorrect responses and Portuguese
      translation/explanation for both outcomes.
- [x] Require an explicit Continue action before requesting the next exercise.
- [x] Handle session conflicts, network retry without accidental duplicate
      attempts, and `nextExercise: null` messaging.
- [x] Add frontend tests for hidden content, keyboard submission, feedback
      states, duplicate prevention, Continue gating, and empty sessions.

Deliverable: the complete learning loop is usable end-to-end in the browser and
installed PWA.

Read before implementation:
[Product Specification — Initial exercise](./PRODUCT_SPEC.md#3-initial-exercise-german-pronouns),
[Learning session requirements](./PRODUCT_SPEC.md#learning-session), and
[API Contract — Learner session endpoints](./API_CONTRACT.md#4-learner-session-endpoints).

### Phase 14 — Admin collections and categories UI

- [x] Build admin collection list, create, edit, publish, and archive flows.
- [x] Build reusable category list, create, and rename flows.
- [x] Surface validation, duplicate-slug, not-found, and publication errors from
      the API.
- [x] Reuse domain-agnostic form, field, button, status, confirmation, and
      feedback components.
- [x] Keep admin routes out of ordinary learner navigation while acknowledging
      that authentication is deferred.

Deliverable: a content maintainer can manage collection and category metadata
from a responsive admin surface.

Read before implementation:
[Product Specification — Content management](./PRODUCT_SPEC.md#content-management),
[API Contract — Collections and Categories](./API_CONTRACT.md#3-admin-content-endpoints),
and
[Frontend Agent Instructions — Component Design](../frontend/AGENTS.md#component-design).

### Phase 15 — Admin exercise authoring UI

- [x] Build exercise list and filter controls for collection, category, status,
      type, and level.
- [x] Build create/edit forms for the MVP `fill_in_blank` prompt, canonical
      answer, alternatives, comparison mode, categories, level, Portuguese
      translation, explanation, and hints.
- [x] Build publish and archive actions with clear server-validation feedback.
- [x] Make draft/published/archived state visible and prevent the UI from
      implying unsupported hard deletion.
- [x] Add focused tests for form mapping, partial edits, publication validation,
      filters, and status actions.

Deliverable: a content maintainer can create enough valid German-pronoun
material for real learner sessions without using a raw API client.

Read before implementation:
[Product Specification — Generic exercise schema](./PRODUCT_SPEC.md#5-generic-exercise-schema),
[Content management](./PRODUCT_SPEC.md#content-management), and
[API Contract — Exercises](./API_CONTRACT.md#exercises).

### Phase 16 — End-to-end quality and MVP release

- [x] Add end-to-end coverage for seeded startup, content publication,
      collection discovery, session start, correct and incorrect answers,
      feedback, continuation, and progress updates.
- [x] Verify mobile-first layouts, touch targets, keyboard behavior,
      accessibility labels, focus handling, safe areas, and responsive desktop
      enhancement.
- [x] Verify that drafts, archived content, and answer definitions never leak
      into learner surfaces.
- [x] Verify fixed-learner isolation: no identity fields in client requests, no
      account UI, and `learnerId` present on all learner-owned database records.
- [x] Verify timezone behavior for due-today metrics and the ten-minute delay
      with deterministic clocks in automated tests.
- [x] Complete root developer documentation for starting MongoDB, backend,
      frontend, seeding data, and running all checks.

Deliverable: a new developer can run the seeded MVP, and the core learning and
content-management journeys pass automated and manual release checks.

Read before implementation:
[Product Specification — Functional requirements](./PRODUCT_SPEC.md#7-functional-requirements-for-the-first-release),
[Domain Model — Persistence and integrity](./DOMAIN_MODEL.md#7-persistence-and-integrity),
[API Contract — Status summary](./API_CONTRACT.md#6-status-summary), and both
app-specific `AGENTS.md` files.

## Explicit MVP boundaries

- Only `fill_in_blank` is interactive; retain the future exercise-type enum
  without building other renderers or workflows.
- Use the documented streak-based scheduler, not SM-2, FSRS, or machine
  learning.
- Use one fixed backend-resolved learner. No authentication, registration,
  account management, learner selection, multi-device identity, or social
  features.
- Keep `/admin` separate in the UI and `/api/admin` separate in the API, but do
  not treat either as secured until authentication and authorization are
  deliberately added after MVP.
- Support collection study with an optional category filter only; do not add
  cross-collection category study or other study modes.
- Do not hard-delete content with learner history.
- Do not add analytics, import/export, AI-generated content, richer course
  administration, or advanced authoring tools.

## Deferred follow-ups

- Authentication, authorization, learner profiles, multiple learners, and
  account recovery.
- Additional exercise renderers: multiple choice, translation, matching, and
  listening.
- Advanced scheduling configuration or algorithms.
- Cross-collection discovery and category study.
- Analytics, import/export, AI-assisted authoring, and richer content
  administration.
