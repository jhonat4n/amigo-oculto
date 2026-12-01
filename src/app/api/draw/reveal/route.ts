import { db, getEvent } from "@/lib/db";
import { requireParticipant } from "@/lib/auth";
import { isSameOrigin, noStoreError, noStoreJson } from "@/lib/http";
import { decryptAssignment } from "@/lib/assignment-crypto";

function serialize(participant: { name: string; categories: string; likes: string; dislikes: string | null }) {
  return { name: participant.name, categories: JSON.parse(participant.categories) as string[], likes: participant.likes, dislikes: participant.dislikes };
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return noStoreError("Origem da requisição inválida.", 403);
  const participant = await requireParticipant();
  if (!participant) return noStoreError("Faça login para revelar seu resultado.", 401);
  const event = await getEvent();
  if (event.status !== "DRAWN") return noStoreError("O sorteio ainda não foi liberado.", 409);

  const current = await db.participant.findUnique({ where: { id: participant.id } });
  if (!current?.giftToCiphertext) return noStoreError("Seu resultado ainda não está disponível.", 404);
  const recipientId = decryptAssignment(current.giftToCiphertext);
  const recipient = await db.participant.findUnique({ where: { id: recipientId } });
  if (!recipient) return noStoreError("Seu resultado ainda não está disponível.", 404);
  if (!current.revealedAt) {
    await db.participant.update({ where: { id: current.id }, data: { revealedAt: new Date() } });
  }
  return noStoreJson({ recipient: serialize(recipient), minGiftValue: event.minGiftValue });
}
