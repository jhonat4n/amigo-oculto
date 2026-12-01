"use client";

import Link from "next/link";
import { GiftBadge } from "@/components/ui/GiftBadge";
import { ParticipantForm } from "@/components/forms/ParticipantForm";

export function HomeClient() {
  return <main className="shell"><div className="hero-grid"><section className="hero-copy"><p className="eyebrow">Amigo oculto · 2026</p><h1>Um presente escolhido com carinho.</h1><p className="hero-text">Compartilhe seus gostos, descubra alguém especial e deixe a troca da empresa mais divertida.</p><GiftBadge /><p className="muted small">Seus dados só ficam visíveis para a pessoa que tirar você.</p></section><section className="glass-card form-card"><div className="card-heading"><div><p className="eyebrow">Sua vez</p><h2>Entre na brincadeira</h2></div><span className="sparkle-mark">✦</span></div><ParticipantForm /><p className="center muted small">Já se cadastrou? <Link href="/entrar" className="text-link">Entrar com meu PIN</Link></p></section></div></main>;
}
