import { db, getEvent } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";

export async function DELETE(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(_request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const event = await getEvent();
  if (event.status !== "REGISTRATION") return jsonError("Não é possível remover participantes após o sorteio.", 409);
  const { id } = await params;
  try {
    await db.participant.delete({ where: { id } });
  } catch {
    return jsonError("Participante não encontrado.", 404);
  }
  return Response.json({ ok: true });
}
