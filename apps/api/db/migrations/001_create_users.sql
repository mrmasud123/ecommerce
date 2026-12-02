-- Users who can log in: customers, vendors and admins.

DO $$ BEGIN
  CREATE TYPE "Role" AS ENUM ('CUSTOMER', 'VENDOR', 'ADMIN');
EXCEPTION
  WHEN duplicate_object THEN NULL; -- already exists
END $$;

CREATE TABLE IF NOT EXISTS users (
  id            TEXT PRIMARY KEY,                     -- set by the API (crypto.randomUUID())
  name          TEXT NOT NULL,
  email         TEXT NOT NULL UNIQUE,                 -- stored lowercase
  password_hash TEXT NOT NULL,                        -- scrypt$<salt>$<hash>, never the real password
  role          "Role" NOT NULL DEFAULT 'CUSTOMER',
  created_at    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at    TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);
