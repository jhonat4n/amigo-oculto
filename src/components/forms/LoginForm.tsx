"use client";

import { useState } from "react";
import { LoaderCircle } from "lucide-react";
import { PIN_LENGTH } from "@/lib/constants";
import { useRouter } from "next/navigation";

export function LoginForm() {
  const router = useRouter();
  const [name, setName] = useState("");
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setLoading(true); setError("");
    const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ name, pin }) });
    const data = await response.json().catch(() => ({})); setLoading(false);
    if (!response.ok) { setError(data.error ?? "Não foi possível entrar."); return; }
    router.push("/sorteio"); router.refresh();
  }
  return <form onSubmit={submit} className="form-stack"><div><label htmlFor="login-name">Nome cadastrado</label><input id="login-name" value={name} onChange={(event) => setName(event.target.value)} required /></div><div><label htmlFor="login-pin">PIN de {PIN_LENGTH} dígitos</label><input id="login-pin" inputMode="numeric" pattern={`[0-9]{${PIN_LENGTH}}`} maxLength={PIN_LENGTH} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))} required /></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={18} /> Entrando…</> : "Entrar e ver meu sorteio"}</button></form>;
}
