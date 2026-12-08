"use client";
import { APP_NAME } from "@/lib/constants";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { RegistrationWizard } from "@/components/forms/wizard/RegistrationWizard";
import { ParticipantSessionCard, type SessionParticipant } from "@/components/ParticipantSessionCard";
import { HomeInformation } from "./HomeInformation";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export function HomeClient({ initialParticipant, registrationClosed = false }: { initialParticipant: SessionParticipant | null; registrationClosed?: boolean }) {
  const router = useRouter();

  if (initialParticipant) {
    return <main className="auth-shell"><ScreenHeader showLogin /><ParticipantSessionCard participant={initialParticipant} /></main>;
  }

  return (
    <main className="page-shell home-page">
      <ScreenHeader showLogin />
      <section className="home-opening">
        <p className="eyebrow">{APP_NAME} · 2026</p>
        <h1>Um chocolate escolhido com <em>carinho.</em></h1>
        <p className="hero-lead">Uma troca mais pessoal começa quando todo mundo compartilha um pouco de si.</p>
      </section>
      <div className="home-grid">
        <HomeInformation />
        <section className="ui-card wizard-card" aria-label="Entre na brincadeira: cadastro">
          {registrationClosed ? <div className="closed-registration"><HomeInformation triggerOnly /><h2>Inscrições encerradas</h2><p>As inscrições foram encerradas pelo organizador.</p><Link className="ui-button ui-button-primary" href="/entrar">Entrar com meu PIN</Link></div> : <RegistrationWizard onRegistered={(name) => router.push(`/entrar?cadastro=sucesso&nome=${encodeURIComponent(name)}`)} />}
        </section>
      </div>
    </main>
  );
}
