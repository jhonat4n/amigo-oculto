"use client";
import { APP_NAME } from "@/lib/constants";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { motion, useReducedMotion } from "framer-motion";
import { Clock3, ShieldCheck, Candy, UserRound } from "lucide-react";
import { RegistrationWizard } from "@/components/forms/wizard/RegistrationWizard";
import { ParticipantSessionCard, type SessionParticipant } from "@/components/ParticipantSessionCard";
import { GiftBadge } from "@/components/ui/GiftBadge";
import { Stepper } from "@/components/ui/Stepper";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export function HomeClient({ initialParticipant }: { initialParticipant: SessionParticipant | null }) {
  const router = useRouter();
  const reducedMotion = useReducedMotion();

  if (initialParticipant) {
    return <main className="auth-shell"><ScreenHeader showLogin /><ParticipantSessionCard participant={initialParticipant} /></main>;
  }

  return (
    <main className="page-shell">
      <ScreenHeader showLogin />
      <div className="home-grid">
        <motion.section className="hero-panel" initial={false} animate={reducedMotion ? undefined : { opacity: 1, y: 0 }} whileHover={reducedMotion ? undefined : { y: -3 }}>
          <div className="eyebrow"><Candy size={14} aria-hidden="true" /> {APP_NAME} · 2026</div>
          <h1>Um chocolate escolhido com <em>carinho.</em></h1>
          <p className="hero-lead">Uma troca mais pessoal começa quando todo mundo compartilha um pouco de si.</p>
          <GiftBadge />
          <Stepper steps={[{ title: "Cadastre-se", description: "Conte seus gostos", icon: <UserRound size={17} /> }, { title: "Aguarde", description: "O organizador libera", icon: <Clock3 size={17} /> }, { title: "Descubra", description: "Conheça seu amigo", icon: <Candy size={17} /> }]} />
          <p className="privacy-note"><ShieldCheck size={16} /> Seus dados só aparecem para quem sortear você.</p>
        </motion.section>

        <motion.section className="ui-card form-card wizard-card" initial={false} aria-label="Entre na brincadeira: cadastro">
          <RegistrationWizard onRegistered={(name) => router.push(`/entrar?cadastro=sucesso&nome=${encodeURIComponent(name)}`)} />
          <p className="form-footer">Já se cadastrou? <Link href="/entrar" className="text-link">Entrar com meu PIN</Link></p>
        </motion.section>
      </div>
    </main>
  );
}
