"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Eye, EyeOff } from "lucide-react";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Input } from "@/components/ui/Input";
import { PIN_LENGTH } from "@/lib/constants";

export function LoginForm({ initialName = "" }: { initialName?: string }) {
  const router = useRouter();
  const [name, setName] = useState(initialName);
  const [pin, setPin] = useState("");
  const [showPin, setShowPin] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setLoading(true);
    setError("");
    try {
      const response = await fetch("/api/auth/login", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify({ name, pin }) });
      const data = await response.json().catch(() => ({}));
      if (!response.ok) {
        setError(data.error ?? "Não foi possível entrar.");
        return;
      }
      router.push("/sorteio");
      router.refresh();
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="form-stack">
      <div className="field-block"><label htmlFor="login-name">Nome cadastrado</label><Input id="login-name" value={name} onChange={(event) => setName(event.target.value)} required autoComplete="name" /></div>
      <div className="field-block"><label htmlFor="login-pin">PIN de {PIN_LENGTH} dígitos</label><div style={{ position: "relative" }}><Input id="login-pin" type={showPin ? "text" : "password"} inputMode="numeric" pattern={`[0-9]{${PIN_LENGTH}}`} maxLength={PIN_LENGTH} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))} required autoComplete="current-password" style={{ paddingRight: "3rem" }} /><button type="button" onClick={() => setShowPin((value) => !value)} aria-label={showPin ? "Ocultar PIN" : "Mostrar PIN"} aria-pressed={showPin} title={showPin ? "Ocultar PIN" : "Mostrar PIN"} style={{ position: "absolute", right: "0.5rem", top: "50%", transform: "translateY(-50%)", display: "grid", placeItems: "center", width: "2.25rem", height: "2.25rem", background: "transparent", border: 0, borderRadius: "0.5rem", color: "inherit", opacity: 0.75, cursor: "pointer" }}>{showPin ? <EyeOff size={18} aria-hidden="true" /> : <Eye size={18} aria-hidden="true" />}</button></div></div>
      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={loading} className="button-wide">{loading ? "Entrando..." : "Entrar e ver meu sorteio"}</Button>
    </form>
  );
}
