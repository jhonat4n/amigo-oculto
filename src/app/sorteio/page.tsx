import { ensureDrawIfDue } from "@/lib/close-registration";
import type { Metadata } from "next";
import { DrawClient } from "@/components/draw/DrawClient";
import { getSessionParticipant } from "@/lib/auth";
import { hasParticipantSessionCookie } from "@/lib/session";
import { resolveParticipantSessionRedirect } from "@/lib/routes";
import type { AvatarKey } from "@/lib/constants";
import type { ParticipantProfile } from "@/components/forms/ParticipantForm";
import { redirect } from "next/navigation";

export const metadata: Metadata = { title: "Meu sorteio | Amigo chocolate" };

export const dynamic = "force-dynamic";
export const revalidate = 0;

export default async function DrawPage() {
  const [participant, hasCookie] = await Promise.all([getSessionParticipant(), hasParticipantSessionCookie()]);
  if (!participant) {
    const staleRedirect = resolveParticipantSessionRedirect(hasCookie, false);
    if (staleRedirect) redirect(staleRedirect);
    redirect("/entrar?erro=sem-sessao");
  }
  await ensureDrawIfDue();
  const initialProfile: ParticipantProfile = { name: participant.name, avatar: participant.avatar as AvatarKey, categories: JSON.parse(participant.categories) as string[], chocolateTypes: JSON.parse(participant.chocolateTypes ?? "[]") as string[], likes: participant.likes, dislikes: participant.dislikes ?? "" };
  return <DrawClient initialProfile={initialProfile} />;
}
