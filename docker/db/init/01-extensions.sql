-- Runs once when the database volume is initialised (empty data directory).
-- The migrations must repeat these statements with IF NOT EXISTS, because this
-- script does not run again for an existing volume.

-- Geo queries ("places within 2 km").
CREATE EXTENSION IF NOT EXISTS postgis;

-- Case-insensitive text: unique e-mail addresses and nicknames.
CREATE EXTENSION IF NOT EXISTS citext;

-- pgcrypto is intentionally NOT created: gen_random_uuid() is built into
-- PostgreSQL 13+, and passwords are hashed in the API (Argon2), not in SQL.
