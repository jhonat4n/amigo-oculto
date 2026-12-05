import { registrationClosed } from "@/lib/event-config";
import { registrationDeadline } from "@/lib/server-event-config";
import { db, getEvent } from "@/lib/db";
import { getSessionParticipant, sessionInvalidResponse } from "@/lib/auth";
import { isSameOrigin, jsonError, noStoreJson, readJson } from "@/lib/http";
import { toParticipantInput, updateParticipantSchema } from "@/lib/validators";

export async function PATCH(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  const participant = await getSessionParticipant();
  if (!participant) return sessionInvalidResponse();
  const event = await getEvent();
  if (event.status !== "REGISTRATION" || registrationClosed(registrationDeadline())) return Response.json({ code: "REGISTRATION_CLOSED" }, { status: 403 });

  const parsed = updateParticipantSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Dados inválidos.");
  const updated = await db.$transaction(async tx => {
    const writable = await tx.event.updateMany({ where: { id: event.id, status: "REGISTRATION" }, data: { status: "REGISTRATION" } });
    if (!writable.count || registrationClosed(registrationDeadline())) return null;
    return tx.participant.update({ where: { id: participant.id }, data: toParticipantInput(parsed.data) });
  });
  if (!updated) return Response.json({ code: "REGISTRATION_CLOSED" }, { status: 403 });
  return noStoreJson({ participant: { name: updated.name, avatar: updated.avatar } });
}

export async function GET() {
  const participant = await getSessionParticipant();
  if (!participant) return sessionInvalidResponse();
  return noStoreJson({ participant: { name: participant.name, avatar: participant.avatar, categories: JSON.parse(participant.categories), chocolateTypes: JSON.parse(participant.chocolateTypes ?? "[]") as string[], likes: participant.likes, dislikes: participant.dislikes ?? "" } });
}
