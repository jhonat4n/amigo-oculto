import type { Metadata } from "next";
import { EntrarClient } from "@/components/EntrarClient";
import { getSessionParticipant } from "@/lib/auth";
import { hasParticipantSessionCookie } from "@/lib/session";
import { resolveParticipantSessionRedirect } from "@/lib/routes";
import { redirect } from "next/navigation";
import type { AvatarKey } from "@/lib/constants";

export const metadata: Metadata = { title: "Entrar | Amigo chocolate" };

export default async function LoginPage() {
  const [participant, hasCookie] = await Promise.all([getSessionParticipant(), hasParticipantSessionCookie()]);
  const staleRedirect = resolveParticipantSessionRedirect(hasCookie, Boolean(participant));
  if (staleRedirect) redirect(staleRedirect);
  return <EntrarClient initialParticipant={participant ? { name: participant.name, avatar: participant.avatar as AvatarKey } : null} />;
}
