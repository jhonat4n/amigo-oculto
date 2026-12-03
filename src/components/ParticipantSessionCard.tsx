"use client";

import Link from "next/link";
import { useState } from "react";
import { LogOut, Sparkles } from "lucide-react";
import { Avatar } from "@/components/avatars";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import type { AvatarKey } from "@/lib/constants";
import { displayName } from "@/lib/display";

export type SessionParticipant = { name: string; avatar: AvatarKey };

export function ParticipantSessionCard({ participant }: { participant: SessionParticipant }) {
  const [loading, setLoading] = useState(false);

  async function logout() {
    setLoading(true);
    try {
      const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin", cache: "no-store" });
      if (response.ok) window.location.assign("/");
    } finally {
      setLoading(false);
    }
  }

  return (
    <Card className="session-card">
      <div className="auth-icon"><Sparkles size={22} /></div>
      <span className="eyebrow">Você já está dentro</span>
      <div className="session-person">
        <Avatar avatar={participant.avatar} size={82} label={`Avatar de ${displayName(participant.name)}`} />
        <div><h1>{displayName(participant.name)}</h1><p className="muted">Seu acesso está ativo e pronto para continuar.</p></div>
      </div>
      <div className="button-row session-actions">
        <Link className="ui-button ui-button-primary" href="/sorteio">Ir para meu sorteio</Link>
        <Button variant="secondary" loading={loading} onClick={() => void logout()}><LogOut size={16} /> Sair</Button>
      </div>
    </Card>
  );
}
