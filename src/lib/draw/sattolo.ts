import { randomInt } from "node:crypto";

export function sattolo<T>(items: readonly T[]): T[] {
  if (items.length < 2) throw new Error("O algoritmo precisa de ao menos 2 itens.");
  const ids = [...items];
  for (let i = ids.length - 1; i >= 1; i -= 1) {
    const j = randomInt(0, i);
    [ids[i], ids[j]] = [ids[j], ids[i]];
  }
  return ids;
}

export function createAssignments<T>(items: readonly T[]) {
  const shuffled = sattolo(items);
  return shuffled.map((giver, index) => ({ giver, recipient: shuffled[(index + 1) % shuffled.length] }));
}
