# Backend

1. Copy `.env.example` to `.env`.
2. From the repository root run `docker compose up -d`. The companion container
   initialises the single-node `rs0` replica set.
3. Run `pnpm install`, then `pnpm --filter not-another-anki-backend seed`.
4. Start the API with `pnpm --filter not-another-anki-backend dev`; health is
   available at `http://localhost:3000/api/health`.

Checks: `pnpm --filter not-another-anki-backend build`, `lint`, `test`, and
`test:integration`. Timestamps are stored in UTC; `LEARNER_TIMEZONE` controls
calendar-day progress classification.
