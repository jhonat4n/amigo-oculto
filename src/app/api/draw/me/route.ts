import { ensureDrawIfDue } from "@/lib/close-registration";
import { db, getEvent } from "@/lib/db";
import { getSessionParticipant, sessionInvalidResponse } from "@/lib/auth";
import { logRouteError, noStoreError, noStoreJson } from "@/lib/http";
import { decryptAssignment } from "@/lib/assignment-crypto";
import { makeRevealResponse } from "@/lib/reveal-schema";

export async function GET() {
  try {
    const participant = await getSessionParticipant();
    if (!participant) return sessionInvalidResponse();
    await ensureDrawIfDue();
    const event = await getEvent();
    if (event.status !== "DRAWN") return noStoreJson({ revealed: false, status: event.status });
    const current = await db.participant.findUnique({ where: { id: participant.id }, select: { id: true, giftToCiphertext: true, revealedAt: true } });
    if (!current?.revealedAt || !current.giftToCiphertext) return noStoreJson({ revealed: false, status: event.status });
    const recipient = await db.participant.findUnique({ where: { id: decryptAssignment(current.giftToCiphertext) }, select: { name: true, avatar: true, categories: true, chocolateTypes: true, likes: true, dislikes: true } });
    if (!recipient) return noStoreError("Seu resultado ainda não está disponível.", 404);
    return noStoreJson(makeRevealResponse({ name: recipient.name, avatar: recipient.avatar, categories: JSON.parse(recipient.categories) as string[], chocolateTypes: JSON.parse(recipient.chocolateTypes ?? "[]") as string[], likes: recipient.likes, dislikes: recipient.dislikes }, event.minGiftValue));
  } catch (error) {
    logRouteError("/api/draw/me", error);
    return noStoreError("Não foi possível consultar seu resultado agora.", 500);
  }
}
