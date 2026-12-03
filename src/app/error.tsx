"use client";

import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export default function Error({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <main className="auth-shell"><ScreenHeader /><Card className="state-card"><span className="auth-icon"><AlertTriangle size={22} /></span><span className="eyebrow">Algo saiu do esperado</span><h1>Não foi possível carregar esta tela.</h1><p className="muted">Tente novamente. Se o problema continuar, avise o organizador do sorteio.</p><Button onClick={() => reset()}>Tentar novamente</Button></Card></main>;
}
