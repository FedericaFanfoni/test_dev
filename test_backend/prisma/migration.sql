-- Enable pgcrypto for gen_random_uuid()
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Drop old tables if they exist (SAFE in development)
DROP TABLE IF EXISTS "RefreshToken" CASCADE;
DROP TABLE IF EXISTS "Account" CASCADE;

-- Create Account table
CREATE TABLE "Account" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "email" TEXT UNIQUE NOT NULL,
    "password" TEXT NOT NULL,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "active" BOOLEAN DEFAULT FALSE
);

-- Create RefreshToken table
CREATE TABLE "RefreshToken" (
    "id" UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    "token" TEXT UNIQUE NOT NULL,
    "accountId" UUID NOT NULL,
    "revoked" BOOLEAN DEFAULT FALSE,
    "createdAt" TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    "expiredAt" TIMESTAMP NOT NULL,
    CONSTRAINT "RefreshToken_accountId_fkey"
        FOREIGN KEY ("accountId") REFERENCES "Account"("id")
        ON DELETE CASCADE
        ON UPDATE CASCADE
);