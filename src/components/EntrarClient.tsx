"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { KeyRound } from "lucide-react";
import { LoginForm } from "@/components/forms/LoginForm";
import { ParticipantSessionCard, type SessionParticipant } from "@/components/ParticipantSessionCard";
import { Alert } from "@/components/ui/Alert";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export function EntrarClient({ initialParticipant }: { initialParticipant: SessionParticipant | null }) {
  const searchParams = useSearchParams();
  const reducedMotion = useReducedMotion();
  const initialName = searchParams.get("nome") ?? "";
  const completed = searchParams.get("cadastro") === "sucesso";
  const sessionExpired = searchParams.get("erro") === "sessao-expirada";
  const needsLogin = searchParams.get("erro") === "sem-sessao";
  if (initialParticipant) {
    return <main className="auth-shell"><ScreenHeader backHref="/" className="auth-topbar" /><ParticipantSessionCard participant={initialParticipant} /></main>;
  }

  return (
    <main className="auth-shell">
      <ScreenHeader backHref="/" className="auth-topbar" />
      <motion.section className="ui-card auth-card" initial={false} animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}>
        <div className="auth-icon"><KeyRound size={22} /></div>
        <span className="eyebrow">Seu espaço</span>
        <h1>Volte para o seu sorteio</h1>
        <p className="muted intro-copy">Use o mesmo nome e PIN que você cadastrou para acompanhar tudo.</p>
        {completed && <Alert tone="success">Cadastro concluído! Guarde seu PIN. Volte aqui quando o sorteio for liberado.</Alert>}
        {sessionExpired && <Alert>Sua sessão expirou. Entre novamente.</Alert>}
        {needsLogin && <Alert>Entre para ver seu sorteio.</Alert>}
        <LoginForm initialName={initialName} />
        <p className="form-footer"><Link href="/" className="text-link">Ainda não participei</Link></p>
      </motion.section>
    </main>
  );
}
