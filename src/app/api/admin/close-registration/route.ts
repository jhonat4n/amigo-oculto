import { closeRegistration } from "@/lib/close-registration";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const result = await closeRegistration();
  if (result.insufficient) return jsonError("São necessários pelo menos 3 participantes.", 409);
  return Response.json({ status: result.status });
}
