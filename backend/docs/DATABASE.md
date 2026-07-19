# Database lifecycle

MongoDB collections and indexes are defined by version-controlled Mongoose
schemas. `autoIndex` applies them in local development. Production deployments
should run schema/index synchronisation as a release step before disabling
`autoIndex`.

Seed operations are separate and idempotent: they upsert stable IDs without
changing structural setup. Start the local single-node replica set from the
repository root with `docker compose up -d`.
