import { NextResponse } from "next/server";
import { getAdminSession, getParticipantSession, expireParticipantCookie } from "./session";
import { db } from "./db";

export async function getSessionParticipant() {
  const session = await getParticipantSession();
  if (!session) return null;
  return db.participant.findUnique({ where: { id: session.participantId } });
}

export const requireParticipant = getSessionParticipant;

export function sessionInvalidResponse() {
  const response = NextResponse.json({ code: "SESSION_INVALID" }, { status: 401, headers: { "Cache-Control": "no-store" } });
  return expireParticipantCookie(response);
}

export async function isAdmin() {
  return Boolean(await getAdminSession());
}
