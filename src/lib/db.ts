import { PrismaClient } from "@prisma/client";
import { EVENT_ID, MIN_GIFT_VALUE } from "./constants";
import { env } from "./env";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export const db = globalForPrisma.prisma ?? new PrismaClient({ datasources: { db: { url: env.DATABASE_URL } } });

if (process.env.NODE_ENV !== "production") globalForPrisma.prisma = db;

export async function getEvent() {
  const event = await db.event.upsert({
    where: { id: EVENT_ID },
    update: {},
    create: {
      id: EVENT_ID,
      name: "Amigo Oculto da Empresa",
      minGiftValue: MIN_GIFT_VALUE,
    },
  });

  if (event.minGiftValue < MIN_GIFT_VALUE) {
    return db.event.update({ where: { id: EVENT_ID }, data: { minGiftValue: MIN_GIFT_VALUE } });
  }

  return event;
}
