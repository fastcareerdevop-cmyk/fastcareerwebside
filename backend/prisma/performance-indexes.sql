-- Apply to the existing PostgreSQL database with autocommit enabled.
CREATE INDEX CONCURRENTLY IF NOT EXISTS users_email_lower_idx ON users (lower(email));
CREATE INDEX CONCURRENTLY IF NOT EXISTS "users_role_createdAt_id_idx"
  ON users (role, "createdAt" DESC, id DESC);
CREATE INDEX CONCURRENTLY IF NOT EXISTS "industrial_trainings_createdAt_id_idx"
  ON industrial_trainings ("createdAt" DESC, id DESC);
