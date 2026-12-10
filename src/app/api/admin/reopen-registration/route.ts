import { db, getEvent } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError, readJson } from "@/lib/http";
import { reopenSchema } from "@/lib/validators";

// Reabre as inscrições descartando SOMENTE o sorteio (atribuições e revelações).
// Participantes, PINs, avatares e preferências permanecem intactos.
export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const parsed = reopenSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("Digite REABRIR para confirmar.", 400);
  const event = await getEvent();
  if (event.status !== "DRAWN") return jsonError("As inscrições já estão abertas.", 409);
  await db.$transaction([
    db.participant.updateMany({ where: { eventId: event.id }, data: { giftToCiphertext: null, revealedAt: null } }),
    db.event.update({ where: { id: event.id }, data: { status: "REGISTRATION" } }),
  ]);
  return Response.json({ ok: true });
}
