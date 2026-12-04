import { ensureDrawIfDue } from "@/lib/close-registration";
import bcrypt from "bcryptjs";
import { db } from "@/lib/db";
import { jsonError, readJson, getClientIp, isSameOrigin } from "@/lib/http";
import { clearLoginAttempts, isLoginBlocked, recordFailedLogin } from "@/lib/rate-limit";
import { setParticipantSession } from "@/lib/session";
import { loginSchema } from "@/lib/validators";
import { normalizeName } from "@/lib/sanitize";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  const body = await readJson(request);
  const ip = getClientIp(request);
  const nameKey = normalizeName(typeof body?.name === "string" ? body.name : "__invalid__");
  if (await isLoginBlocked({ nameKey, ip })) return jsonError("Nome ou PIN incorreto", 401);
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    await recordFailedLogin({ nameKey, ip });
    return jsonError("Nome ou PIN incorreto", 401);
  }

  const participant = await db.participant.findUnique({ where: { nameKey } });
  if (!participant || !(await bcrypt.compare(parsed.data.pin, participant.pinHash))) {
    await recordFailedLogin({ nameKey, ip });
    return jsonError("Nome ou PIN incorreto", 401);
  }
  await ensureDrawIfDue();
  await clearLoginAttempts({ nameKey, ip });
  await setParticipantSession(participant.id);
  return Response.json({ participant: { name: participant.name } });
}
