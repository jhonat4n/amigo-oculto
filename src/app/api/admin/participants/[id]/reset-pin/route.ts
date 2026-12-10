import bcrypt from "bcryptjs";
import { db, getEvent } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";
import { generatePin } from "@/lib/pin";

export async function POST(_request: Request, { params }: { params: Promise<{ id: string }> }) {
  if (!isSameOrigin(_request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const event = await getEvent();
  const { id } = await params;
  try {
    const target = await db.participant.findUnique({ where: { id }, select: { nameKey: true, revealedAt: true } });
    if (!target) return jsonError("Participante não encontrado.", 404);
    // Após o sorteio, o PIN só pode ser refeito para quem ainda NÃO revelou o amigo chocolate.
    // Isso evita que alguém (inclusive o organizador) acesse o resultado de quem já revelou.
    if (event.status !== "REGISTRATION" && target.revealedAt) {
      return jsonError("Esta pessoa já revelou o seu amigo chocolate. Por segurança, o PIN não pode ser refeito após o sorteio.", 409);
    }
    const pin = generatePin();
    // Só o PIN muda: cadastro, sorteio criptografado e revelações permanecem intactos.
    await db.participant.update({ where: { id }, data: { pinHash: await bcrypt.hash(pin, 12) } });
    // Libera a pessoa caso ela tenha sido bloqueada por tentativas de PIN incorreto.
    await db.loginAttempt.deleteMany({ where: { nameKey: target.nameKey } });
    return Response.json({ pin });
  } catch {
    return jsonError("Não foi possível gerar o novo PIN.", 500);
  }
}
