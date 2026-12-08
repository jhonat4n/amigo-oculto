import { db, getEvent } from "./db";
import { createAssignments } from "./draw/sattolo";
import { encryptAssignment } from "./assignment-crypto";
import { now, type Clock } from "./event-config";

// O lock condicional pertence à mesma transação das atribuições: concorrentes
// aguardam o commit e reavaliam o status, inclusive entre processos distintos.
export async function closeRegistration() {
  const event = await getEvent();
  if (event.status === "DRAWN") return { status: event.status, insufficient: false };
  return db.$transaction(async (tx) => {
    const claim = await tx.event.updateMany({ where: { id: event.id, status: "REGISTRATION" }, data: { status: "DRAWN" } });
    if (!claim.count) return { status: "DRAWN" as const, insufficient: false };
    const participants = await tx.participant.findMany({ where: { eventId: event.id }, orderBy: { createdAt: "asc" } });
    if (participants.length < 3) {
      await tx.event.update({ where: { id: event.id }, data: { status: "REGISTRATION" } });
      return { status: "REGISTRATION" as const, insufficient: true };
    }
    const assignments = createAssignments(participants.map((participant) => participant.id));
    for (const assignment of assignments) {
      await tx.participant.update({ where: { id: assignment.giver }, data: { giftToCiphertext: encryptAssignment(assignment.recipient), revealedAt: null } });
    }
    await tx.event.update({ where: { id: event.id }, data: { status: "DRAWN" } });
    return { status: "DRAWN" as const, insufficient: false };
  });
}

// Sorteio automático DESATIVADO: o sorteio só é gerado quando o organizador encerra
// as inscrições manualmente no painel admin (closeRegistration).
export async function ensureDrawIfDue(clock: Clock = now): Promise<Awaited<ReturnType<typeof closeRegistration>> | undefined> {
  void clock;
  return undefined;
}
