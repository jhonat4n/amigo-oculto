"use client";

import "./globals.css";
import { EventTimer } from "@/components/EventTimer";
import { AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { Card } from "@/components/ui/Card";
import { ScreenHeader } from "@/components/ui/ScreenHeader";

export default function GlobalError({ reset }: { error: Error & { digest?: string }; reset: () => void }) {
  return <html lang="pt-BR"><body><EventTimer /><main className="auth-shell"><ScreenHeader /><Card className="state-card"><span className="auth-icon"><AlertTriangle size={22} /></span><span className="eyebrow">Erro inesperado</span><h1>O aplicativo não conseguiu carregar.</h1><p className="muted">Atualize a página ou tente novamente em instantes.</p><Button onClick={() => reset()}>Tentar novamente</Button></Card></main></body></html>;
}
