import { db, getEvent } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError, readJson } from "@/lib/http";
import { resetSchema } from "@/lib/validators";
import { MIN_GIFT_VALUE } from "@/lib/constants";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const parsed = resetSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError("Digite RESETAR para confirmar.", 400);
  const event = await getEvent();
  await db.$transaction([
    db.participant.updateMany({ where: { eventId: event.id }, data: { giftToCiphertext: null, revealedAt: null } }),
    db.participant.deleteMany({ where: { eventId: event.id } }),
    db.event.update({ where: { id: event.id }, data: { status: "REGISTRATION", minGiftValue: MIN_GIFT_VALUE } }),
  ]);
  return Response.json({ ok: true });
}
