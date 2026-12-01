import { db } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { jsonError } from "@/lib/http";

export async function GET() {
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const participants = await db.participant.findMany({ orderBy: { createdAt: "asc" }, select: { id: true, name: true, revealedAt: true } });
  return Response.json({ participants: participants.map(({ id, name, revealedAt }) => ({ id, name, revealed: Boolean(revealedAt) })) });
}
