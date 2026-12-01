"use client";

import { useState } from "react";
import { Check, LoaderCircle, Sparkles } from "lucide-react";
import { PIN_LENGTH } from "@/lib/constants";
import { CATEGORIES } from "@/lib/constants";

type Profile = { name: string; categories: string[]; likes: string; dislikes: string };

export function ParticipantForm({ initial, edit = false, onSaved }: { initial?: Profile; edit?: boolean; onSaved?: () => void }) {
  const [name, setName] = useState(initial?.name ?? "");
  const [categories, setCategories] = useState<string[]>(initial?.categories ?? []);
  const [likes, setLikes] = useState(initial?.likes ?? "");
  const [dislikes, setDislikes] = useState(initial?.dislikes ?? "");
  const [pin, setPin] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleCategory(category: string) {
    setCategories((current) => current.includes(category) ? current.filter((item) => item !== category) : [...current, category]);
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setLoading(true);
    const response = await fetch(edit ? "/api/participants/me" : "/api/participants", {
      method: edit ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ name, categories, likes, dislikes, ...(edit ? {} : { pin, accessCode }) }),
    });
    const data = await response.json().catch(() => ({}));
    setLoading(false);
    if (!response.ok) {
      setError(data.error ?? "Não foi possível salvar seus dados.");
      return;
    }
    onSaved?.();
  }

  return (
    <form onSubmit={submit} className="form-stack">
      <div>
        <label htmlFor="name">Seu nome</label>
        <input id="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required placeholder="Como você é conhecido na empresa?" />
      </div>
      <fieldset>
        <legend>Do que você gosta?</legend>
        <div className="chip-grid">
          {CATEGORIES.map((category) => {
            const selected = categories.includes(category);
            return <button type="button" key={category} className={`chip ${selected ? "chip-selected" : ""}`} onClick={() => toggleCategory(category)} aria-pressed={selected}><Sparkles size={15} aria-hidden="true" />{category}{selected && <Check size={14} aria-hidden="true" />}</button>;
          })}
        </div>
      </fieldset>
      <div>
        <label htmlFor="likes">Gosto de… <span className="label-hint">(opcional se escolher uma categoria)</span></label>
        <textarea id="likes" value={likes} onChange={(event) => setLikes(event.target.value)} maxLength={300} rows={3} placeholder="Ex.: café especial, ficção científica, coisas para minha mesa…" />
      </div>
      <div>
        <label htmlFor="dislikes">Prefiro não receber / alergias <span className="label-hint">(opcional)</span></label>
        <textarea id="dislikes" value={dislikes} onChange={(event) => setDislikes(event.target.value)} maxLength={300} rows={2} placeholder="Ex.: tenho alergia a castanhas" />
      </div>
      {!edit && <><div><label htmlFor="access-code">Código da empresa</label><input id="access-code" value={accessCode} onChange={(event) => setAccessCode(event.target.value)} required placeholder="Código recebido pela empresa" /></div><div><label htmlFor="pin">Crie um PIN de {PIN_LENGTH} dígitos</label><input id="pin" inputMode="numeric" pattern={`[0-9]{${PIN_LENGTH}}`} maxLength={PIN_LENGTH} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))} required placeholder="••••••" /></div></>}
      {error && <p className="form-error" role="alert">{error}</p>}
      <button className="primary-button" type="submit" disabled={loading}>{loading ? <><LoaderCircle className="spin" size={18} /> Salvando…</> : edit ? "Salvar alterações" : "Entrar no sorteio"}</button>
    </form>
  );
}
