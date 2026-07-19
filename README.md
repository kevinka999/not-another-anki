# Not Another Anki

Mobile-first German-pronoun practice with Portuguese feedback and a simple
streak-based review schedule.

## Run locally

1. Install dependencies with `pnpm install`.
2. Copy `backend/.env.example` to `backend/.env` and `frontend/.env.example` to
   `frontend/.env`.
3. Start the MongoDB replica set with `docker compose up -d`. If port 27017 is
   occupied, use `MONGODB_PORT=27018 docker compose up -d` and set the same port
   in `MONGODB_URI`.
4. Seed the fixed learner and German-pronoun content with
   `pnpm --filter not-another-anki-backend seed`.
5. In separate terminals run `pnpm --filter not-another-anki-backend dev` and
   `pnpm --filter not-another-anki-frontend dev`.

The learner app is at `http://localhost:5173`; the deliberately separate,
unauthenticated MVP admin surface is at `/admin`. The API and health check are
at `http://localhost:3000/api` and `/api/health`.

## Verify

```sh
pnpm --filter not-another-anki-backend build
pnpm --filter not-another-anki-backend lint
pnpm --filter not-another-anki-backend test
pnpm --filter not-another-anki-frontend build
pnpm --filter not-another-anki-frontend lint
pnpm --filter not-another-anki-frontend test
pnpm --filter not-another-anki-frontend test:e2e
```

The Playwright release journey runs at mobile and desktop sizes, mocks the
stable API boundary, and verifies publication, learner discovery,
incorrect/correct feedback, continuation, protected-answer visibility, and
identity-free requests. Backend tests use deterministic clocks for timezone and
review-delay boundaries.
