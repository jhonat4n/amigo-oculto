import { timingSafeEqual } from "node:crypto";
import { adminLoginSchema } from "@/lib/validators";
import { setAdminSession } from "@/lib/session";
import { clearLoginAttempts, isLoginBlocked, recordFailedLogin } from "@/lib/rate-limit";
import { getClientIp, isSameOrigin, jsonError, readJson } from "@/lib/http";
import { env } from "@/lib/env";

function matches(actual: string, expected: string) {
  const a = Buffer.from(actual);
  const b = Buffer.from(expected);
  return a.length === b.length && timingSafeEqual(a, b);
}

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  const ip = getClientIp(request);
  const nameKey = "__admin__";
  if (await isLoginBlocked({ nameKey, ip })) return jsonError("Senha administrativa inválida.", 401);
  const parsed = adminLoginSchema.safeParse(await readJson(request));
  const configured = env.ADMIN_PASSWORD;
  if (!parsed.success || !configured || !matches(parsed.data.password, configured)) {
    await recordFailedLogin({ nameKey, ip });
    return jsonError("Senha administrativa inválida.", 401);
  }
  await clearLoginAttempts({ nameKey, ip });
  await setAdminSession();
  return Response.json({ ok: true });
}
