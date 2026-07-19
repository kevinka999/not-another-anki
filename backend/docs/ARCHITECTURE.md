# Backend Architecture

## Scope

This document is the backend architecture guideline for Not Another Anki. It
records how to structure backend code, name files, and apply Clean Architecture
decisions.

It does not define product behaviour, domain rules, persistence fields, or
endpoint request/response shapes. Keep those decisions in the relevant shared
product, domain, and API documents.

## Core Rules

- Controllers are thin HTTP adapters: validate and map request data, then call
  one use case.
- Controllers and DTOs live beside their related use case under
  `application/use-cases/`. They remain presentation-layer files; colocation
  keeps feature code easy to scan.
- Use cases own application workflow and coordinate domain rules, repositories,
  external providers, and transactions when needed.
- Domain code is pure TypeScript. It must not import NestJS, Mongoose, HTTP
  clients, or environment configuration.
- Infrastructure implements application ports and may import domain types for
  mapping and persistence.
- Use cases depend on interfaces and injection tokens, never concrete
  infrastructure implementations.
- MongoDB schemas are persistence models, not domain models. Map documents to
  domain or application objects explicitly.
- Keep learner-owned persisted data scoped to a learner, even while the first
  release has a single default learner.
- Do not introduce a port for deterministic logic that is internal to the
  application.

## Dependency Direction

Allowed direction:

```text
application/use-cases/*/*.controller -> application/use-cases/*/*.use-case -> domain
                                                       |
                                                       v
                                               application/ports <- infrastructure
                                                                    -> domain
```

Allowed dependencies:

- Controllers and DTOs depend on NestJS, validation libraries, and their
  colocated use cases.
- Use cases depend on domain code and application ports.
- Infrastructure depends on application ports and may depend on domain code for
  mapping.
- Nest modules wire concrete infrastructure providers to application tokens.

Forbidden dependencies include domain code importing framework or infrastructure
code, use cases importing controllers, DTOs, or concrete providers, repositories
calling use cases, and providers owning workflow decisions.

## Source Shape

Keep this shape compact until the application needs more separation:

```text
src/
  domain/
    learners/
    content/
    reviews/

  application/
    ports/
    use-cases/
      learners/
        learners.controller.ts
        learner-response.dto.ts
        resolve-default-learner.use-case.ts
      exercises/
        exercises.controller.ts
        create-exercise.dto.ts
        create-exercise.use-case.ts

  infrastructure/
    database/
    config/

  app.module.ts
```

Layer meaning:

- `domain/` contains entities, value objects, and pure domain services.
- `application/use-cases/` contains feature folders with one or more use cases
  and their colocated controllers and DTOs.
- `application/ports/` contains contracts required by use cases.
- `infrastructure/` contains Nest providers that implement ports.
- `*.controller.ts` and `*.dto.ts` are presentation-layer files even though they
  are colocated with feature workflows.
- `*.use-case.ts` owns a workflow and must not depend on controllers or DTOs.

Avoid empty folders created only to match this sketch. Add a folder when it
contains code for a real feature or boundary.

## Dependency Injection and Ports

Define a Nest injection token for each application port. Bind the token to a
concrete provider inside an infrastructure module; inject the token into the use
case.

```ts
export const LEARNER_REPOSITORY = Symbol("LEARNER_REPOSITORY");
export const COLLECTION_REPOSITORY = Symbol("COLLECTION_REPOSITORY");
export const EXERCISE_REPOSITORY = Symbol("EXERCISE_REPOSITORY");
export const REVIEW_REPOSITORY = Symbol("REVIEW_REPOSITORY");
```

Create ports only for dependencies that cross an application boundary, such as
persistence, time, randomisation, or an external service. Name a port after the
capability it provides, not after its current implementation.

## Naming and File Creation

- Use kebab-case for every file and folder name.
- Name use-case files as `<verb>-<noun>.use-case.ts` and classes as
  `<Verb><Noun>UseCase`.
- Name repository files as `<technology>-<noun>.repository.ts` and classes as
  `<Technology><Noun>Repository`.
- Name controller files as `<feature>.controller.ts` and DTO files as
  `<purpose>.dto.ts`.
- Keep a controller and its DTOs in the same `application/use-cases/<feature>/`
  folder as the related use case.
- Place database schemas, persistence mappers, and repository implementations
  under `infrastructure/database/`.
- Create explicit mapper files when a persistence schema and a domain object
  differ; do not leak Mongoose documents across the boundary.

Examples:

```text
application/use-cases/exercises/create-exercise.use-case.ts
application/use-cases/exercises/create-exercise.dto.ts
application/use-cases/exercises/exercises.controller.ts
infrastructure/database/exercises/mongo-exercise.repository.ts
infrastructure/database/exercises/exercise-document.mapper.ts
```

## When To Update This File

Update this file only when a backend architecture decision changes, including
source layout, dependency direction, DI/token rules, port boundaries, naming
conventions, or infrastructure ownership.

For changes to product behaviour, API contracts, or domain/persistence rules,
update the relevant shared documentation instead.
