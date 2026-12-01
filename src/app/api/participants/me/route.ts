import { db, getEvent } from "@/lib/db";
import { requireParticipant } from "@/lib/auth";
import { isSameOrigin, jsonError, readJson } from "@/lib/http";
import { toParticipantInput, updateParticipantSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  const participant = await requireParticipant();
  if (!participant) return jsonError("Faça login para editar seu perfil.", 401);
  const event = await getEvent();
  if (event.status !== "REGISTRATION") return jsonError("O sorteio já foi liberado e o perfil está bloqueado.", 409);

  const parsed = updateParticipantSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Dados inválidos.");
  const updated = await db.participant.update({ where: { id: participant.id }, data: toParticipantInput(parsed.data) });
  return Response.json({ participant: { name: updated.name } });
}

export async function GET() {
  const participant = await requireParticipant();
  if (!participant) return jsonError("Faça login para consultar seu perfil.", 401);
  return Response.json({ participant: { name: participant.name, categories: JSON.parse(participant.categories), likes: participant.likes, dislikes: participant.dislikes ?? "" } });
}
