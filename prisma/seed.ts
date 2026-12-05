import { MIN_GIFT_VALUE } from "../src/lib/constants";
import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";

const db = new PrismaClient();

async function main() {
  if (process.env.NODE_ENV === "production") {
    throw new Error("O seed de demonstração não pode ser executado em produção.");
  }
  await db.participant.deleteMany();
  await db.event.upsert({ where: { id: 1 }, update: { status: "REGISTRATION", minGiftValue: MIN_GIFT_VALUE }, create: { id: 1, name: "Amigo chocolate", minGiftValue: MIN_GIFT_VALUE } });
  const participants = [
    ["Ana Souza", "ana-souza", ["garoto", "neugebauer"], ["ao-leite"], "Chocolate ao leite", "Alergia a castanhas"],
    ["Bruno Lima", "bruno-lima", ["qualquer-um"], ["meio-amargo", "amargo"], "Chocolate meio amargo", "Nada muito doce"],
    ["Carla Mendes", "carla-mendes", ["cacau-show", "kinder"], [], "Trufas e barras", ""],
  ] as const;
  for (const [name, nameKey, categories, chocolateTypes, likes, dislikes] of participants) {
    await db.participant.create({ data: { name, nameKey, chocolateTypes: JSON.stringify(chocolateTypes), categories: JSON.stringify(categories), likes, dislikes: dislikes || null, pinHash: await bcrypt.hash("123456", 12) } });
  }
}

main().finally(() => db.$disconnect());
