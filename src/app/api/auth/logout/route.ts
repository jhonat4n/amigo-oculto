import { clearSessions } from "@/lib/session";
import { isSameOrigin, jsonError } from "@/lib/http";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  await clearSessions();
  return Response.json({ ok: true });
}
