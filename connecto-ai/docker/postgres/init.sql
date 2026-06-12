-- =============================================================================
-- Connecto AI — PostgreSQL initialisation script
-- Runs once when the postgres container is first created.
-- =============================================================================

-- Ensure the target database exists (it is also created by POSTGRES_DB env var,
-- but this is here for documentation and extension-setup purposes).

-- Enable the pgcrypto extension for UUID generation at the DB layer
CREATE EXTENSION IF NOT EXISTS pgcrypto;

-- Enable pg_trgm for trigram-based text search (useful for future search features)
CREATE EXTENSION IF NOT EXISTS pg_trgm;
