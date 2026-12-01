import { getAdminSession, getParticipantSession } from "./session";
import { db } from "./db";

export async function requireParticipant() {
  const session = await getParticipantSession();
  if (!session) return null;
  return db.participant.findUnique({ where: { id: session.participantId } });
}

export async function isAdmin() {
  return Boolean(await getAdminSession());
}
