import { HomeClient } from "@/components/HomeClient";
import { getSessionParticipant } from "@/lib/auth";
import { getEvent } from "@/lib/db";
import { hasParticipantSessionCookie } from "@/lib/session";
import { resolveParticipantSessionRedirect } from "@/lib/routes";
import { redirect } from "next/navigation";
import type { AvatarKey } from "@/lib/constants";

export default async function HomePage() {
  const [participant, hasCookie, event] = await Promise.all([getSessionParticipant(), hasParticipantSessionCookie(), getEvent()]);
  const staleRedirect = resolveParticipantSessionRedirect(hasCookie, Boolean(participant));
  if (staleRedirect) redirect(staleRedirect);
  return <HomeClient initialParticipant={participant ? { name: participant.name, avatar: participant.avatar as AvatarKey } : null} registrationClosed={event.status !== "REGISTRATION"} />;
}
