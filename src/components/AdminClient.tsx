"use client";

import { useCallback, useEffect, useState } from "react";
import Link from "next/link";
import { Check, KeyRound, LockKeyhole, LogOut, RefreshCw, Trash2, UserRound } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";
import { Skeleton } from "@/components/ui/Skeleton";
import { GIFT_VALUE_RANGE_LABEL } from "@/lib/constants";
import { displayName } from "@/lib/display";

type Participant = { id: string; name: string; revealed: boolean };
type Status = { status: "REGISTRATION" | "DRAWN"; participantCount: number; minGiftValue: number };

export function AdminClient() {
  const [status, setStatus] = useState<Status | null>(null);
  const [participants, setParticipants] = useState<Participant[]>([]);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [unauthorized, setUnauthorized] = useState(false);

  const load = useCallback(async () => {
    try {
      const [statusResponse, participantResponse] = await Promise.all([fetch("/api/status", { cache: "no-store", credentials: "same-origin" }), fetch("/api/admin/participants", { cache: "no-store", credentials: "same-origin" })]);
      if (statusResponse.status === 401) { window.location.assign("/entrar?erro=sessao-expirada"); return; }
      if (participantResponse.status === 401) { setUnauthorized(true); return; }
      if (!statusResponse.ok || !participantResponse.ok) throw new Error("load");
      setStatus(await statusResponse.json());
      setParticipants((await participantResponse.json()).participants);
      setError("");
    } catch {
      setError("Não foi possível atualizar o painel agora.");
    }
  }, []);

  useEffect(() => { void load(); }, [load]);

  async function action(url: string, options?: RequestInit) {
    setLoading(true); setError(""); setMessage("");
    try {
      const response = await fetch(url, options);
      const data = await response.json().catch(() => ({}));
      if (!response.ok) { setError(data.error ?? "Não foi possível concluir a ação."); return null; }
      await load();
      return data;
    } catch {
      setError("Não foi possível conectar ao servidor.");
      return null;
    } finally { setLoading(false); }
  }

  async function closeRegistration() {
    if (!window.confirm("Esta ação encerra as inscrições e gera o sorteio para todos os participantes. Deseja continuar?")) return; await action("/api/admin/close-registration", { method: "POST" }); }
  async function resetPin(id: string, name: string) { const data = await action(`/api/admin/participants/${id}/reset-pin`, { method: "POST" }); if (data?.pin) setMessage(`Novo PIN de ${displayName(name)}: ${data.pin} (anote agora; ele não será exibido novamente).`); }
  async function remove(id: string) { if (window.confirm("Remover este participante?")) await action(`/api/admin/participants/${id}`, { method: "DELETE" }); }
  async function reset() { if (window.prompt("Digite RESETAR para reiniciar o evento.") === "RESETAR") await action("/api/admin/reset", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirmation: "RESETAR" }) }); }
  async function reopen() { if (window.prompt("Isto descarta o sorteio atual e as revelações já feitas: todos precisarão sortear novamente. Os cadastros são mantidos. Digite REABRIR para confirmar.") === "REABRIR") { const data = await action("/api/admin/reopen-registration", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ confirmation: "REABRIR" }) }); if (data) setMessage("Inscrições reabertas e sorteio anterior descartado. Quando todos estiverem cadastrados, clique em “Encerrar inscrições” para gerar o novo sorteio."); } }
  async function logout() { const response = await fetch("/api/admin/logout", { method: "POST", credentials: "same-origin", cache: "no-store" }); if (response.ok) window.location.assign("/admin/login"); }

  if (unauthorized) return <main className="page-shell"><ScreenHeader /><Card className="state-card admin-state-card"><span className="auth-icon"><LockKeyhole size={22} /></span><span className="eyebrow">Área restrita</span><h1>Painel do organizador</h1><p className="muted">Entre como administrador para acompanhar as inscrições.</p><Link className="ui-button ui-button-primary" href="/admin/login">Ir para login</Link></Card></main>;
  if (!status) return <main className="page-shell"><ScreenHeader /><div className="admin-loading"><Skeleton className="skeleton-line skeleton-line-wide" /><Skeleton className="skeleton-block" /><Skeleton className="skeleton-block" /><span className="sr-only">Carregando painel...</span></div></main>;

  return <main className="page-shell admin-page"><ScreenHeader /><header className="admin-header"><div><span className="eyebrow">Painel privado</span><h1>{status.status === "REGISTRATION" ? "Inscrições" : "Sorteio liberado"}</h1><p className="muted">Organize a rodada com tranquilidade.</p></div><div className="header-actions"><Button variant="secondary" onClick={() => void load()}><RefreshCw size={16} /> Atualizar</Button><Button variant="ghost" onClick={() => void logout()}><LogOut size={16} /> Sair do admin</Button></div></header>{error && <Alert>{error}</Alert>}{message && <Alert tone="success">{message}</Alert>}<section className="event-information"><h2>Situação das inscrições</h2><p>Status: {status.status === "DRAWN" ? "Sorteio disponível" : "Inscrições abertas"} · {status.participantCount} participantes</p></section><div className="stats-grid"><Stat icon={<UserRound size={18} />} value={String(status.participantCount)} label="inscritos" /><Stat icon={<GiftIcon />} value={GIFT_VALUE_RANGE_LABEL} label="valor do chocolate" /><Stat icon={<Check size={18} />} value={String(participants.filter((item) => item.revealed).length)} label="já revelaram" /></div><Card className="admin-card"><div className="panel-heading"><div><h2>Participantes</h2><p className="muted small">A relação de quem tirou quem nunca aparece neste painel.</p></div>{status.status === "REGISTRATION" ? <Button disabled={loading || participants.length < 3} onClick={() => void closeRegistration()}>Encerrar inscrições</Button> : <Button variant="secondary" disabled={loading} onClick={() => void reopen()}>Reabrir inscrições</Button>}</div>{participants.length === 0 ? <div className="empty-state"><span className="empty-mark" aria-hidden="true">✦</span><p>Nenhuma inscrição ainda.</p></div> : <div className="participant-list">{participants.map((participant) => <div className="participant-row" key={participant.id}><div className="participant-name"><span className="participant-dot"><UserRound size={15} /></span><span>{displayName(participant.name)}</span></div><span className={`status-pill ${participant.revealed ? "done" : ""}`}>{participant.revealed ? "Revelou" : "Aguardando"}</span>{(status.status === "REGISTRATION" || !participant.revealed) && <div className="row-actions"><Button variant="ghost" title="Gerar novo PIN" aria-label={`Gerar novo PIN para ${displayName(participant.name)}`} onClick={() => void resetPin(participant.id, participant.name)}><KeyRound size={16} /></Button>{status.status === "REGISTRATION" && <Button variant="ghost" title="Remover participante" aria-label={`Remover ${displayName(participant.name)}`} onClick={() => void remove(participant.id)}><Trash2 size={16} /></Button>}</div>}</div>)}</div>}</Card><Button variant="danger" onClick={() => void reset()}><Trash2 size={16} /> Reiniciar evento</Button></main>;
}

function Stat({ icon, value, label }: { icon: React.ReactNode; value: string; label: string }) { return <div className="stat-card"><span className="stat-icon">{icon}</span><strong>{value}</strong><span>{label}</span></div>; }
function GiftIcon() { return <span aria-hidden="true">R$</span>; }
