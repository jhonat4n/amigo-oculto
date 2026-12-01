import { db, getEvent } from "@/lib/db";
import { isAdmin } from "@/lib/auth";
import { isSameOrigin, jsonError } from "@/lib/http";
import { createAssignments } from "@/lib/draw/sattolo";
import { encryptAssignment } from "@/lib/assignment-crypto";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  if (!(await isAdmin())) return jsonError("Acesso não autorizado.", 401);
  const event = await getEvent();
  if (event.status === "DRAWN") return Response.json({ status: event.status });
  const participants = await db.participant.findMany({ where: { eventId: event.id }, orderBy: { createdAt: "asc" } });
  if (participants.length < 3) return jsonError("São necessários pelo menos 3 participantes.", 409);
  const assignments = createAssignments(participants.map((participant) => participant.id));

  await db.$transaction(async (tx) => {
    for (const assignment of assignments) {
      await tx.participant.update({ where: { id: assignment.giver }, data: { giftToCiphertext: encryptAssignment(assignment.recipient), revealedAt: null } });
    }
    await tx.event.update({ where: { id: event.id }, data: { status: "DRAWN" } });
  });
  return Response.json({ status: "DRAWN" });
}
