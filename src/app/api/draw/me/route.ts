import { db, getEvent } from "@/lib/db";
import { requireParticipant } from "@/lib/auth";
import { noStoreError, noStoreJson } from "@/lib/http";
import { decryptAssignment } from "@/lib/assignment-crypto";

export async function GET() {
  const participant = await requireParticipant();
  if (!participant) return noStoreError("Faça login para consultar seu resultado.", 401);
  const event = await getEvent();
  if (event.status !== "DRAWN") return noStoreJson({ revealed: false, status: event.status });
  const current = await db.participant.findUnique({ where: { id: participant.id } });
  if (!current?.revealedAt || !current.giftToCiphertext) return noStoreJson({ revealed: false, status: event.status });
  const recipient = await db.participant.findUnique({ where: { id: decryptAssignment(current.giftToCiphertext) } });
  if (!recipient) return noStoreError("Seu resultado ainda não está disponível.", 404);
  return noStoreJson({ revealed: true, recipient: { name: recipient.name, categories: JSON.parse(recipient.categories), likes: recipient.likes, dislikes: recipient.dislikes }, minGiftValue: event.minGiftValue });
}
