import { ensureDrawIfDue } from "@/lib/close-registration";
import { db, getEvent } from "@/lib/db";
import { getSessionParticipant, sessionInvalidResponse } from "@/lib/auth";
import { isSameOrigin, logRouteError, noStoreError, noStoreJson } from "@/lib/http";
import { decryptAssignment } from "@/lib/assignment-crypto";
import { makeRevealResponse } from "@/lib/reveal-schema";

function serialize(participant: { name: string; avatar: string; categories: string; chocolateTypes?: string; likes: string; dislikes: string | null }, minGiftValue: number) {
  return makeRevealResponse({ name: participant.name, avatar: participant.avatar, categories: JSON.parse(participant.categories) as string[], chocolateTypes: JSON.parse(participant.chocolateTypes ?? "[]") as string[], likes: participant.likes, dislikes: participant.dislikes }, minGiftValue);
}

export async function POST(request: Request) {
  try {
    if (!isSameOrigin(request)) return noStoreError("Origem da requisição inválida.", 403);
    const participant = await getSessionParticipant();
    if (!participant) return sessionInvalidResponse();
    await ensureDrawIfDue();
    const event = await getEvent();
    if (event.status !== "DRAWN") return noStoreError("O sorteio ainda não foi liberado.", 409);
    const current = await db.participant.findUnique({ where: { id: participant.id }, select: { id: true, giftToCiphertext: true, revealedAt: true } });
    if (!current?.giftToCiphertext) return noStoreError("Seu resultado ainda não está disponível.", 404);
    const recipient = await db.participant.findUnique({ where: { id: decryptAssignment(current.giftToCiphertext) }, select: { name: true, avatar: true, categories: true, chocolateTypes: true, likes: true, dislikes: true } });
    if (!recipient) return noStoreError("Seu resultado ainda não está disponível.", 404);
    if (!current.revealedAt) await db.participant.update({ where: { id: participant.id }, data: { revealedAt: new Date() } });
    return noStoreJson(serialize(recipient, event.minGiftValue));
  } catch (error) {
    logRouteError("/api/draw/reveal", error);
    return noStoreError("Não foi possível revelar seu resultado agora.", 500);
  }
}
