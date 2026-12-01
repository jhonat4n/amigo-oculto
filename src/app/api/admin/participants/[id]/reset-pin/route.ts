import bcrypt from "bcryptjs";
import { db, getEvent } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";
import { generatePin } from "@/lib/pin";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(_request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const event = await getEvent();
  if (event.status !== "REGISTRATION") return jsonError("Não é possível alterar PINs após o sorteio.", 409);
  const pin = generatePin();
  const { id } = await params;
  try {
    await db.participant.update({ where: { id }, data: { pinHash: await bcrypt.hash(pin, 12) } });
  } catch {
    return jsonError("Participante não encontrado.", 404);
  }
  return Response.json({ pin });
}
