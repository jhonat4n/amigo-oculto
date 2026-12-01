"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useState } from "react";
import { motion } from "framer-motion";
import confetti from "canvas-confetti";
import { Gift, LoaderCircle, Pencil, Sparkles } from "lucide-react";
import { ParticipantForm } from "@/components/forms/ParticipantForm";
import { GiftBadge } from "@/components/ui/GiftBadge";

type Status = { status: "REGISTRATION" | "DRAWN"; participantCount: number; minGiftValue: number };
type Recipient = { name: string; categories: string[]; likes: string; dislikes: string | null };

export function DrawClient() {
  const router = useRouter();
  const [status, setStatus] = useState<Status | null>(null);
  const [profile, setProfile] = useState<{ name: string; categories: string[]; likes: string; dislikes: string } | null>(null);
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [editing, setEditing] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [error, setError] = useState("");

  const load = useCallback(async () => {
    const response = await fetch("/api/status", { cache: "no-store" });
    if (response.ok) setStatus(await response.json());
    const me = await fetch("/api/participants/me", { cache: "no-store" });
    if (me.ok) setProfile((await me.json()).participant);
    const draw = await fetch("/api/draw/me", { cache: "no-store" });
    if (draw.ok) { const data = await draw.json(); if (data.revealed) setRecipient(data.recipient); }
  }, []);

  useEffect(() => { void load(); const timer = window.setInterval(() => void load(), 10000); return () => window.clearInterval(timer); }, [load]);

  async function reveal() {
    setError(""); setRevealing(true);
    const response = await fetch("/api/draw/reveal", { method: "POST" });
    const data = await response.json().catch(() => ({}));
    if (!response.ok) { setRevealing(false); setError(data.error ?? "Não foi possível revelar agora."); return; }
    window.setTimeout(() => { setRecipient(data.recipient); setRevealing(false); void confetti({ particleCount: 150, spread: 80, origin: { y: 0.62 } }); }, 3000);
  }

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/");
    router.refresh();
  }

  if (!status) return <main className="center-page"><LoaderCircle className="spin" size={28} aria-label="Carregando" /></main>;
  if (!profile) return <main className="center-page"><section className="glass-card narrow-card"><Sparkles size={30} className="accent-icon" /><h1>Vamos encontrar seu cadastro</h1><p className="muted">Você pode participar pela página inicial ou entrar com seu nome e PIN.</p><div className="button-row"><Link className="primary-button" href="/">Cadastrar</Link><Link className="secondary-button" href="/entrar">Entrar</Link></div></section></main>;
  if (recipient) return <main className="center-page"><section className="glass-card result-card" aria-live="polite"><p className="eyebrow">Seu amigo oculto é</p><h1>{recipient.name}</h1><div className="result-details"><Detail title="Categorias" value={recipient.categories.join(" · ")} /><Detail title="Gosta de" value={recipient.likes || "Não informou"} /><Detail title="Prefere evitar" value={recipient.dislikes || "Nada informado"} /></div><GiftBadge value={status.minGiftValue} /><p className="muted small center">Guarde este resultado com carinho. Ele fica disponível sempre que você entrar.</p><button className="secondary-button full-button" onClick={() => void logout()}>Sair</button></section></main>;
  if (status.status === "REGISTRATION") return <main className="center-page"><section className="glass-card narrow-card"><div className="waiting-icon"><Gift size={28} /></div><p className="eyebrow">Inscrições abertas</p><h1>Está tudo certo, {profile.name.split(" ")[0]}.</h1><p className="muted">Estamos esperando mais pessoas entrarem. O sorteio será liberado pelo administrador quando chegar a hora.</p><div className="count-card"><strong>{status.participantCount}</strong><span>pessoas inscritas</span></div><GiftBadge value={status.minGiftValue} /><button className="secondary-button full-button" onClick={() => setEditing((value) => !value)}><Pencil size={16} /> {editing ? "Fechar edição" : "Editar meu perfil"}</button>{editing && <div className="edit-panel"><ParticipantForm edit initial={profile} onSaved={() => { setEditing(false); void load(); }} /></div>}</section></main>;
  return <main className="center-page"><section className="glass-card narrow-card suspense-card"><div className="waiting-icon"><Sparkles size={28} /></div><p className="eyebrow">Chegou a hora</p><h1>Seu amigo oculto está pronto.</h1><p className="muted">Prepare-se para descobrir uma pessoa especial.</p>{error && <p className="form-error" role="alert">{error}</p>}{revealing ? <div className="reveal-animation" aria-live="polite"><motion.div initial={{ rotateY: 0, opacity: 1 }} animate={{ rotateY: [0, 180, 360], opacity: 1 }} transition={{ duration: 1, repeat: 2 }} className="mystery-card">?</motion.div><p>Revelando seu presente…</p></div> : <button className="primary-button full-button" onClick={reveal}>Sortear meu amigo oculto</button>}<GiftBadge value={status.minGiftValue} /></section></main>;
}

function Detail({ title, value }: { title: string; value: string }) { return <div><strong>{title}</strong><p>{value}</p></div>; }
