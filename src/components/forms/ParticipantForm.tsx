"use client";
import { useEventTiming } from "@/components/EventTimer";
import { registrationClosedMessage } from "@/lib/event-config";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CHOCOLATE_BRANDS, editableChocolateBrands, toggleChocolateBrand } from "@/lib/chocolate-brands";
import { ChocolateTypeChips } from "./ChocolateTypeChips";
import { registerSchema, updateParticipantSchema } from "@/lib/validators";
import { Check } from "lucide-react";
import { AVATAR_KEYS, PIN_LENGTH, type AvatarKey } from "@/lib/constants";
import { AvatarPicker } from "@/components/avatars";
import { Alert } from "@/components/ui/Alert";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";

export type ParticipantProfile = { name: string; avatar: AvatarKey; categories: string[]; chocolateTypes: string[]; likes: string; dislikes: string };


export function ParticipantForm({ initial, edit = false, onSaved, onRegistered }: { initial?: Partial<ParticipantProfile>; edit?: boolean; onSaved?: () => void; onRegistered?: (name: string) => void }) {
  const { deadline } = useEventTiming();
  const router = useRouter();
  const [name, setName] = useState(initial?.name ?? "");
  const [avatar, setAvatar] = useState<AvatarKey>(initial?.avatar && AVATAR_KEYS.includes(initial.avatar) ? initial.avatar : "raposa");
  const [categories, setCategories] = useState<string[]>(editableChocolateBrands(initial?.categories ?? []));
  const [chocolateTypes, setChocolateTypes] = useState<string[]>(initial?.chocolateTypes ?? []);
  const [likes, setLikes] = useState(initial?.likes ?? "");
  const [dislikes, setDislikes] = useState(initial?.dislikes ?? "");
  const [pin, setPin] = useState("");
  const [accessCode, setAccessCode] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  function toggleCategory(category: string) {
    setCategories(current => toggleChocolateBrand(current, category));
  }

  async function submit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    const payload = { name, avatar, categories: editableChocolateBrands(categories), chocolateTypes, likes, dislikes, ...(edit ? {} : { pin, accessCode }) };
    const parsed = (edit ? updateParticipantSchema : registerSchema).safeParse(payload);
    if (!parsed.success) { setError(parsed.error.issues[0].message); return; }
    setLoading(true);
    try {
      const response = await fetch(edit ? "/api/participants/me" : "/api/participants", {
        method: edit ? "PATCH" : "POST",
        headers: { "Content-Type": "application/json" },
        credentials: "same-origin",
        body: JSON.stringify(parsed.data),
      });
      const data = await response.json().catch(() => ({}));
      if (response.status === 401) {
        router.replace("/entrar?erro=sessao-expirada");
        return;
      }
      if (response.status === 403 && data.code === "REGISTRATION_CLOSED") { setError(registrationClosedMessage(deadline)); return; }
      if (!response.ok) {
        setError(data.error ?? "Não foi possível salvar seus dados.");
        return;
      }
      if (edit) onSaved?.();
      else onRegistered?.(data.participant?.name ?? name);
    } catch {
      setError("Não foi possível conectar ao servidor. Tente novamente.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={submit} className="form-stack">
      <section className="form-section" aria-labelledby="identity-title">
        <div className="section-kicker"><span className="section-number">01</span><div><h3 id="identity-title">Quem é você?</h3><p>Começamos pelo essencial.</p></div></div>
        <label htmlFor="name">Seu nome</label>
        <Input id="name" value={name} onChange={(event) => setName(event.target.value)} maxLength={60} required placeholder="Como você é conhecido na empresa?" autoComplete="name" />
      </section>

      <section className="form-section" aria-labelledby="avatar-title">
        <div className="section-kicker"><span className="section-number">02</span><div><h3 id="avatar-title">Seu avatar</h3><p>Escolha um companheiro para o sorteio.</p></div></div>
        <AvatarPicker value={avatar} onChange={setAvatar} />
      </section>

      <section className="form-section" aria-labelledby="taste-title">
        <div className="section-kicker"><span className="section-number">03</span><div><h3 id="taste-title">Seus gostos</h3><p>Algumas pistas ajudam seu amigo.</p></div></div>
        <fieldset>
          <legend>Marcas favoritas</legend>
          <div className="chip-grid">
            {CHOCOLATE_BRANDS.map(({ key: category, label, icon: Icon }) => {
              const selected = categories.includes(category);
              return <Chip key={category} selected={selected} onClick={() => toggleCategory(category)} icon={<Icon size={15} aria-hidden="true" />}>{label}{selected && <Check size={14} aria-hidden="true" />}</Chip>;
            })}
          </div>
        </fieldset>
        <div className="field-block"><ChocolateTypeChips value={chocolateTypes} onChange={setChocolateTypes} /><label htmlFor="likes">Outras preferências (opcional)</label><Textarea className="other-preferences-text" id="likes" value={likes} onChange={event => setLikes(event.target.value)} maxLength={300} rows={2} placeholder="Ex.: com amendoim, trufado, barra grande" /></div>
        <div className="field-block"><label htmlFor="dislikes">Prefiro evitar (restrições alimentares)</label><p className="field-help" id="diet-help">Informe aqui qualquer restrição, como intolerância à lactose, alergias a amendoim ou castanhas, ou diabetes.</p><Textarea aria-describedby="diet-help" id="dislikes" value={dislikes} onChange={(event) => setDislikes(event.target.value)} maxLength={300} rows={2} placeholder="Ex.: intolerância à lactose" /></div>
      </section>

      {!edit && <section className="form-section" aria-labelledby="access-title">
        <div className="section-kicker"><span className="section-number">04</span><div><h3 id="access-title">Seu acesso</h3><p>Guarde estas informações com carinho.</p></div></div>
        <div className="field-block"><label htmlFor="access-code">Código da empresa</label><Input id="access-code" value={accessCode} onChange={(event) => setAccessCode(event.target.value)} required placeholder="Código recebido pela empresa" autoComplete="off" /></div>
        <div className="field-block"><label htmlFor="pin">Crie um PIN de {PIN_LENGTH} dígitos</label><Input id="pin" inputMode="numeric" pattern={`[0-9]{${PIN_LENGTH}}`} maxLength={PIN_LENGTH} value={pin} onChange={(event) => setPin(event.target.value.replace(/\D/g, ""))} required placeholder="••••••" autoComplete="new-password" /></div>
      </section>}

      {error && <Alert>{error}</Alert>}
      <Button type="submit" loading={loading} className="button-wide">{loading ? (edit ? "Salvando..." : "Cadastrando...") : edit ? "Salvar alterações" : "Concluir cadastro"}</Button>
    </form>
  );
}
