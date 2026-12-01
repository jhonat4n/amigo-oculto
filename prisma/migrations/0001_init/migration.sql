-- Initial PostgreSQL schema for the single-company event.
CREATE TYPE "EventStatus" AS ENUM ('REGISTRATION', 'DRAWN');

CREATE TABLE "Event" (
    "id" INTEGER NOT NULL DEFAULT 1,
    "status" "EventStatus" NOT NULL DEFAULT 'REGISTRATION',
    "name" TEXT NOT NULL DEFAULT 'Amigo Oculto da Empresa',
    "minGiftValue" INTEGER NOT NULL DEFAULT 20,
    "eventDate" TIMESTAMP(3),
    CONSTRAINT "Event_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "Participant" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "pinHash" TEXT NOT NULL,
    "categories" TEXT NOT NULL,
    "likes" TEXT NOT NULL,
    "dislikes" TEXT,
    "giftToCiphertext" TEXT,
    "revealedAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "eventId" INTEGER NOT NULL DEFAULT 1,
    CONSTRAINT "Participant_pkey" PRIMARY KEY ("id")
);

CREATE TABLE "LoginAttempt" (
    "id" TEXT NOT NULL,
    "nameKey" TEXT NOT NULL,
    "ip" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT "LoginAttempt_pkey" PRIMARY KEY ("id")
);

CREATE UNIQUE INDEX "Participant_nameKey_key" ON "Participant"("nameKey");
CREATE INDEX "Participant_eventId_idx" ON "Participant"("eventId");
CREATE INDEX "LoginAttempt_nameKey_createdAt_idx" ON "LoginAttempt"("nameKey", "createdAt");
CREATE INDEX "LoginAttempt_ip_createdAt_idx" ON "LoginAttempt"("ip", "createdAt");

ALTER TABLE "Participant" ADD CONSTRAINT "Participant_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "Event"("id") ON DELETE CASCADE ON UPDATE CASCADE;
