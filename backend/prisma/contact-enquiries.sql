CREATE TABLE IF NOT EXISTS "contact_enquiries" (
  "id" TEXT PRIMARY KEY,
  "name" TEXT NOT NULL,
  "email" TEXT NOT NULL,
  "phone" TEXT NOT NULL,
  "company" TEXT NOT NULL DEFAULT '',
  "message" TEXT NOT NULL,
  "type" TEXT NOT NULL,
  "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS "contact_enquiries_created_at_id_idx"
  ON "contact_enquiries" ("created_at", "id");
