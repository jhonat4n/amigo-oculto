"use client";
import { TriangleAlert } from "lucide-react";
import { EventInformation } from "@/components/EventInformation";
import { useEventTiming } from "@/components/EventTimer";
import { formatEventDate, formatEventTime } from "@/lib/event-config";

import { chocolateTypeLabels } from "@/lib/chocolate-types";
import { chocolateBrandLabels } from "@/lib/chocolate-brands";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { motion, useReducedMotion } from "framer-motion";
import confetti from "canvas-confetti";
import { ArrowRight, Gift, LogOut, Pencil, RefreshCw, Sparkles } from "lucide-react";
import { Avatar } from "@/components/avatars";
import { ParticipantForm, type ParticipantProfile } from "@/components/forms/ParticipantForm";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { GiftBadge } from "@/components/ui/GiftBadge";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { payloadKeys, resolveRevealResponse } from "@/lib/draw-reveal";
import { displayName } from "@/lib/display";
import { revealResponseSchema, type RevealRecipient } from "@/lib/reveal-schema";

type Status = { status: "REGISTRATION" | "DRAWN"; participantCount: number; minGiftValue: number };
type Recipient = RevealRecipient;

export function DrawClient({ initialProfile }: { initialProfile: ParticipantProfile }) {
  const { drawn: timerDrawn } = useEventTiming();
  const router = useRouter();
  const reducedMotion = useReducedMotion();
  const [status, setStatus] = useState<Status | null>(null);
  const profile = initialProfile;
  const [recipient, setRecipient] = useState<Recipient | null>(null);
  const [editing, setEditing] = useState(false);
  const [revealing, setRevealing] = useState(false);
  const [showRevealAnimation, setShowRevealAnimation] = useState(false);
  const [error, setError] = useState("");
  const [loadError, setLoadError] = useState("");
  const revealAnimationTimer = useRef<number | null>(null);

  const redirectToLogin = useCallback(() => {
    router.replace("/entrar?erro=sessao-expirada");
  }, [router]);

  useEffect(() => () => {
    if (revealAnimationTimer.current !== null) window.clearTimeout(revealAnimationTimer.current);
  }, []);

  const load = useCallback(async () => {
    try {
      const [statusResponse, drawResponse] = await Promise.all([
        fetch("/api/status", { cache: "no-store", credentials: "same-origin" }),
        fetch("/api/draw/me", { cache: "no-store", credentials: "same-origin" }),
      ]);
      if (statusResponse.status === 401 || drawResponse.status === 401) {
        redirectToLogin();
        return;
      }
      if (statusResponse.status >= 500 || drawResponse.status >= 500) throw new Error("server");
      if (!statusResponse.ok) throw new Error("status");
      setStatus(await statusResponse.json());
      if (drawResponse.ok) {
        const data = await drawResponse.json();
        if (data.revealed) {
          const parsed = revealResponseSchema.safeParse(data);
          if (!parsed.success) {
            console.warn("[draw reveal] chaves recebidas", payloadKeys(data));
            setLoadError("Não foi possível exibir seu amigo chocolate. Tente novamente.");
            return;
          }
          setRecipient(parsed.data.recipient);
        } else {
          setRecipient(null);
        }
      }
      setLoadError("");
    } catch (loadFailure) {
      setLoadError(loadFailure instanceof Error && loadFailure.message === "server" ? "O serviço está temporariamente indisponível. Tente novamente." : "Não foi possível atualizar seu sorteio agora.");
    }
  }, [redirectToLogin]);

  useEffect(() => {
    void load();
    const timer = window.setInterval(() => void load(), 10000);
    return () => window.clearInterval(timer);
  }, [load, timerDrawn]);

  async function reveal() {
    setError("");
    setRevealing(true);
    setShowRevealAnimation(!reducedMotion);
    if (revealAnimationTimer.current !== null) window.clearTimeout(revealAnimationTimer.current);
    if (!reducedMotion) revealAnimationTimer.current = window.setTimeout(() => setShowRevealAnimation(false), 3000);

    try {
      const response = await fetch("/api/draw/reveal", { method: "POST", credentials: "same-origin" });
      const data = await response.json().catch(() => null);
      const decision = resolveRevealResponse(response.status, data);
      if (decision.kind === "redirect") {
        redirectToLogin();
        return;
      }
      if (decision.kind === "error") {
        if (decision.errorKind === "parse") console.warn("[draw reveal] chaves recebidas", payloadKeys(data));
        setError(decision.message);
        return;
      }

      const parsed = revealResponseSchema.safeParse(data);
      if (!parsed.success) {
        console.warn("[draw reveal] chaves recebidas", payloadKeys(data));
        setError("Não foi possível exibir seu amigo chocolate. Tente novamente.");
        return;
      }

      // O resultado é o estado principal; a animação e o confete são apenas decoração.
      setRecipient(parsed.data.recipient);
      setShowRevealAnimation(false);
      if (!reducedMotion) {
        queueMicrotask(() => {
          try {
            const styles = getComputedStyle(document.documentElement);
            const confettiRun = confetti({ particleCount: 130, spread: 76, origin: { y: 0.62 }, colors: [styles.getPropertyValue("--primary").trim(), styles.getPropertyValue("--accent").trim(), styles.getPropertyValue("--confetti-soft").trim()] });
            if (confettiRun) void confettiRun.catch(() => undefined);
          } catch {
            // O confete nunca pode impedir a exibição do resultado.
          }
        });
      }
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setRevealing(false);
      setShowRevealAnimation(false);
      if (revealAnimationTimer.current !== null) {
        window.clearTimeout(revealAnimationTimer.current);
        revealAnimationTimer.current = null;
      }
    }
  }

  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin", cache: "no-store" });
    if (response.ok) window.location.assign("/");
  }

  if (!status && loadError) return <DrawShell><Card className="state-card"><RetryNotice message={loadError} onRetry={() => void load()} /></Card></DrawShell>;
  if (!status) return <main className="page-shell"><ScreenHeader backHref="/entrar" backLabel="Voltar para entrar" onLogout={() => void logout()} /><div className="loading-panel" aria-busy="true"><Skeleton className="skeleton-orb" /><Skeleton className="skeleton-line skeleton-line-wide" /><Skeleton className="skeleton-line" /><span className="sr-only">Carregando seu sorteio...</span></div></main>;
  if (!profile && loadError) return <DrawShell><Card className="state-card"><RetryNotice message={loadError} onRetry={() => void load()} /></Card></DrawShell>;
  if (!profile) return <DrawShell><Card className="state-card"><span className="auth-icon pointer-events-none"><Sparkles size={22} /></span><span className="eyebrow">Tudo começa aqui</span><h1>Encontre seu cadastro</h1><p className="muted">Você pode participar pela página inicial ou entrar com seu nome e PIN.</p><div className="button-row"><Link className="ui-button ui-button-primary" href="/">Cadastrar</Link><Link className="ui-button ui-button-secondary" href="/entrar">Entrar <ArrowRight size={16} /></Link></div></Card></DrawShell>;
  if (recipient) return <ResultView recipient={recipient} onLogout={() => void logout()} reducedMotion={reducedMotion} notice={loadError} onRetry={() => void load()} />;
  if (status.status === "REGISTRATION") return <WaitingView profile={profile} status={status} editing={editing} onEdit={() => setEditing((value) => !value)} onSaved={() => { setEditing(false); void load(); }} onLogout={() => void logout()} notice={loadError} onRetry={() => void load()} />;

  return <DrawShell><Card className="draw-card"><div className="draw-icon pointer-events-none"><Sparkles size={23} /></div><span className="eyebrow">Chegou a hora</span><h1>Seu amigo chocolate está pronto.</h1><p className="muted intro-copy">Respire fundo. Um chocolate pensado especialmente para alguém está esperando por você.</p>{loadError && <RetryNotice message={loadError} onRetry={() => void load()} />}{error && <RetryNotice message={error} onRetry={() => void reveal()} />}<Button type="button" className="button-wide" loading={revealing} onClick={() => void reveal()}>{revealing ? "Sorteando…" : "Sortear meu amigo chocolate"} {!revealing && <ArrowRight size={17} />}</Button>{revealing && showRevealAnimation && <div className="reveal-animation pointer-events-none" aria-live="polite"><motion.div initial={false} animate={{ rotateY: [0, 180, 360] }} transition={{ duration: 1.2, repeat: 1 }} className="mystery-card pointer-events-none"><Gift size={40} /></motion.div><p>Revelando seu chocolate...</p></div>}<GiftBadge /></Card></DrawShell>;
}

function WaitingView({ profile, status, editing, onEdit, onSaved, onLogout, notice, onRetry }: { profile: ParticipantProfile; status: Status; editing: boolean; onEdit: () => void; onSaved: () => void; onLogout: () => void; notice: string; onRetry: () => void }) {
  const { closed, deadline } = useEventTiming();
  return <DrawShell>{notice && <RetryNotice message={notice} onRetry={onRetry} />}<Card className="waiting-card"><div className="waiting-top"><Avatar avatar={profile.avatar} size={92} label={`Avatar de ${displayName(profile.name)}`} /><div><span className="eyebrow">Inscrições abertas</span><h1>Está tudo certo, {displayName(profile.name).split(" ")[0]}.</h1></div></div><p className="muted">{closed ? "O sorteio ainda não está disponível. Aguarde a comunicação do organizador." : `O sorteio será liberado em ${formatEventDate(deadline)}, após as ${formatEventTime(deadline)}. Retorne após esse horário para conhecer o seu amigo chocolate.`}</p><div className="count-card"><strong>{status.participantCount}</strong><span>pessoas inscritas até agora</span></div><EventInformation compact />{!editing && <div className="waiting-preferences"><Detail title="Marcas" value={chocolateBrandLabels(profile.categories) || "Não informou"} /><Detail title="Tipos" value={chocolateTypeLabels(profile.chocolateTypes) || "Não informou"} /><Detail title="Outras preferências" value={profile.likes || "Não informou"} /></div>}<div className="waiting-actions"><Button disabled={closed} variant="secondary" className="button-wide" onClick={onEdit}><Pencil size={16} /> {editing ? "Fechar edição" : "Editar meu perfil"}</Button><Button variant="ghost" onClick={onLogout}><LogOut size={16} /> Sair</Button></div>{editing && <div className="edit-panel"><ParticipantForm edit initial={profile} onSaved={onSaved} /></div>}</Card></DrawShell>;
}

function ResultView({ recipient, onLogout, reducedMotion, notice, onRetry }: { recipient: Recipient; onLogout: () => void; reducedMotion: boolean | null; notice: string; onRetry: () => void }) {
  return <DrawShell>{notice && <RetryNotice message={notice} onRetry={onRetry} />}<motion.div initial={false} animate={reducedMotion ? undefined : { opacity: 1, y: 0 }}><Card className="result-card" aria-live="polite"><div className="result-intro"><span className="eyebrow">Seu amigo chocolate é</span><Avatar avatar={recipient.avatar} size={132} label={`Avatar de ${displayName(recipient.name)}`} /><h1>{displayName(recipient.name)}</h1><p className="muted">Agora você já sabe quem vai receber seu carinho.</p></div><div className="result-details"><Detail title="Marcas" value={chocolateBrandLabels(recipient.categories) || "Não informou"} /><div className="detail-row"><span>Gosta de</span>{chocolateTypeLabels(recipient.chocolateTypes) && <p>{chocolateTypeLabels(recipient.chocolateTypes)}</p>}{recipient.likes && <p>{recipient.likes}</p>}{!chocolateTypeLabels(recipient.chocolateTypes) && !recipient.likes && <p>Não informou</p>}</div>{recipient.dislikes?.trim() ? <div className="dietary-warning"><h2><TriangleAlert size={20} aria-hidden="true" /> Restrições informadas</h2><p>{recipient.dislikes}</p></div> : <Detail title="Prefere evitar" value="Nada informado" />}</div><GiftBadge /><div className="result-footer"><p className="muted small">Guarde este resultado com carinho. Ele fica disponível sempre que você entrar.</p><Button variant="secondary" className="button-wide" onClick={onLogout}><LogOut size={16} /> Sair</Button></div></Card></motion.div></DrawShell>;
}

function DrawShell({ children }: { children: ReactNode }) {
  async function logout() {
    const response = await fetch("/api/auth/logout", { method: "POST", credentials: "same-origin", cache: "no-store" });
    if (response.ok) window.location.assign("/");
  }

  return <main className="auth-shell"><ScreenHeader backHref="/entrar" backLabel="Voltar para entrar" onLogout={() => void logout()} className="auth-topbar" />{children}</main>;
}

function RetryNotice({ message, onRetry }: { message: string; onRetry: () => void }) {
  return <div className="retry-notice"><Alert>{message}</Alert><Button type="button" variant="secondary" onClick={onRetry}><RefreshCw size={16} /> Tentar novamente</Button></div>;
}

function Detail({ title, value }: { title: string; value: string }) {
  return <div className="detail-row"><span>{title}</span><p>{value}</p></div>;
}
