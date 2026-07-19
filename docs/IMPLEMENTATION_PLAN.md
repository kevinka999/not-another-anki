# Not Another Anki — MVP Implementation Plan

## Goal

Deliver the first complete learning loop for published German-pronoun exercises: an administrator can manage content, and a learner can study one collection with answer feedback, persisted attempts, and simple spaced repetition.

The phases below are ordered to keep each increment coherent and testable. Shared contract changes must update `PRODUCT_SPEC.md`, `DOMAIN_MODEL.md`, and `API_CONTRACT.md` in the same change when applicable.

## Phase 0 — Foundation

- Establish the NestJS API and React/TypeScript application shells.
- Configure MongoDB, environment validation, migrations/seed approach, and a default learner resolver.
- Add repository ports, Mongoose implementations, explicit persistence mappers, and module wiring according to `backend/docs/ARCHITECTURE.md`.
- Add a minimal API health check and frontend API client boundary.

Done when the applications run locally, the backend connects to MongoDB, and the default learner can be resolved without exposing learner identity in client requests.

## Phase 1 — Content administration

- Implement collections, reusable categories, and generic exercises with draft, published, and archived states.
- Implement admin list/create/edit/archive/publish flows and the endpoints in `API_CONTRACT.md`.
- Validate language consistency, exercise levels, category assignments, and required Portuguese feedback before publication.
- Seed a small published German-pronoun collection spanning several levels and categories.

Done when an administrator can publish enough `fill_in_blank` exercises to support a real session, while drafts and archived exercises stay unavailable to learners.

## Phase 2 — Answering and persistence

- Implement deterministic answer comparison for the initial exercise type.
- Add append-only attempt persistence and unique learner-exercise review state persistence.
- Implement the atomic submission workflow: evaluate, save attempt, update review state, and return revealed feedback.
- Enforce one submission for the displayed exercise and return clear conflict responses for invalid repeats.

Done when answer submissions preserve the original answer, return correct/incorrect feedback with translation and explanation, and persist the scheduling state exactly once.

## Phase 3 — Review engine and sessions

- Implement session persistence and next-exercise selection.
- Apply due-review priority, 10-minute incorrect-answer delay, varied tie-breaking, three-exercise repetition avoidance, level unlocking, and the ten-new-exercise session limit.
- Implement session start and explicit continue actions; no automatic advance after submission.
- Add collection progress calculations for new, learning, due today, and mastered/reviewing items.

Done when a learner can complete a multi-exercise session and receive the right next item without seeing unpublished content or bypassing scheduling constraints.

## Phase 4 — Learner experience

- Build collection browsing and start-session UI.
- Build the one-at-a-time fill-in-the-blank screen with keyboard submission.
- Hide answer, translation, and explanation until the answer is submitted.
- Build distinct correct and incorrect feedback states, a deliberate Continue action, empty-session messaging, and collection progress.
- Build the admin content UI only after the API flows are stable; ordinary learner navigation must contain no authoring controls.

Done when the core learning loop is usable end-to-end in the browser with Portuguese feedback and accessible keyboard flow.

## Phase 5 — Quality and release readiness

- Add unit tests for answer evaluation, intervals, mastery, unlocking, selection priority, delay, and repetition rules.
- Add integration tests for admin publication validation, learner session flow, duplicate-submission protection, and progress metrics.
- Add frontend tests for hidden-before-submit content, feedback states, Continue gating, and progress display.
- Provide a repeatable seed dataset and developer setup documentation.
- Review error responses, authorization boundaries, and timezone handling for due-today metrics.

Done when the German-pronoun MVP has reliable automated coverage around its learning rules and a new developer can run it with seeded content.

## Explicit MVP boundaries

- Only `fill_in_blank` is interactive in the first release; the data envelope may retain the future exercise-type enum.
- Use a simple streak-based scheduler, not a SM-2 or machine-learned scheduler.
- Use the default learner internally; defer account, sign-in, multi-device sync, and social features.
- Do not build study modes beyond collection study with an optional category filter.
- Do not implement hard deletion for content with learner history.

## Deferred follow-ups

- Authentication and learner profiles.
- Additional exercise renderers: multiple choice, translation, matching, and listening.
- Advanced scheduling parameters, analytics, import/export, and richer authoring tooling.
- Collection discovery, category-based study across collections, and course administration beyond the MVP.
