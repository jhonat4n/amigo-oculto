"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export function AdminLoginForm() {
  const router = useRouter(); const [password, setPassword] = useState(""); const [error, setError] = useState("");
  async function submit(event: React.FormEvent<HTMLFormElement>) { event.preventDefault(); const response = await fetch("/api/admin/login", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ password }) }); const data = await response.json().catch(() => ({})); if (!response.ok) { setError(data.error ?? "Senha inválida."); return; } router.push("/admin"); }
  return <form onSubmit={submit} className="form-stack"><div><label htmlFor="admin-password">Senha administrativa</label><input id="admin-password" type="password" value={password} onChange={(event) => setPassword(event.target.value)} required /></div>{error && <p className="form-error" role="alert">{error}</p>}<button className="primary-button" type="submit">Entrar</button></form>;
}
