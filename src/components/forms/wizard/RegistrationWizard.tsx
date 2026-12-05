"use client";
import { useEventTiming } from "@/components/EventTimer";
import { registrationClosedMessage } from "@/lib/event-config";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { useRouter } from "next/navigation";
import { CHOCOLATE_BRANDS, chocolateBrandLabels, toggleChocolateBrand } from "@/lib/chocolate-brands";
import Link from "next/link";
import { HomeInformation } from "@/components/HomeInformation";
import { ChocolateTypeChips } from "../ChocolateTypeChips";
import { chocolateTypeLabels } from "@/lib/chocolate-types";
import { Check, ShieldCheck } from "lucide-react";
import { Avatar, AVATARS } from "@/components/avatars";
import { Button } from "@/components/ui/Button";
import { Chip } from "@/components/ui/Chip";
import { Input } from "@/components/ui/Input";
import { Textarea } from "@/components/ui/Textarea";
import { Alert } from "@/components/ui/Alert";
import { AVATAR_KEYS, PIN_LENGTH } from "@/lib/constants";
import { displayName } from "@/lib/display";
import { errorDestination, fieldStep, nextStep, previousStep, registrationPayload, STEP_LABELS, validateStep, type Errors, type Field, type Step, type WizardData } from "./steps";

const titles = ["Seu perfil", "Seus gostos", "Seu acesso", "Tudo pronto?"];
const hints = ["Use o nome pelo qual você é conhecido na empresa.", "Escolha marcas ou escreva o que você gosta.", "Crie seu PIN e guarde-o para entrar depois.", "Confira as pistas que seu amigo vai receber."];

export function RegistrationWizard({ onRegistered }: { onRegistered: (name: string) => void }) {
  const { deadline } = useEventTiming();
  const [data, setData] = useState<WizardData>({ name: "", avatar: "raposa", categories: [], chocolateTypes: [], likes: "", dislikes: "", accessCode: "", pin: "", confirmPin: "" });
  const [step, setStep] = useState<Step>(0);
  const [errors, setErrors] = useState<Errors>({});
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [visible, setVisible] = useState(false);
  const busy = useRef(false);
  const content = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const router = useRouter();
  const mounted = useRef(false);

  useEffect(() => {
    if (mounted.current) (content.current?.querySelector<HTMLElement>("input, [role=radio][aria-checked=true], .ui-chip, textarea") ?? content.current?.querySelector<HTMLElement>("h2"))?.focus();
    mounted.current = true;
  }, [step]);

  function change<K extends Field>(field: K, value: WizardData[K]) {
    setData(current => ({ ...current, [field]: value }));
    setErrors(current => ({ ...current, [field]: undefined }));
  }
  function focusError(found: Errors) {
    requestAnimationFrame(() => {
      const field = Object.keys(found)[0];
      document.getElementById(`wizard-${field}`)?.focus();
    });
  }
  function fieldError(field: Field) {
    return errors[field] ? <p id={`wizard-${field}-error`} className="wizard-field-error" role="alert">{errors[field]}</p> : null;
  }
  function a11y(field: Field) {
    return { id: `wizard-${field}`, "aria-invalid": !!errors[field], "aria-describedby": errors[field] ? `wizard-${field}-error` : undefined };
  }
  async function submit(event: FormEvent) {
    event.preventDefault();
    if (busy.current) return;
    const found = validateStep(step, data);
    setErrors(found);
    if (Object.keys(found).length) {
      if (step === 3) setStep(fieldStep(Object.keys(found)[0] as Field));
      focusError(found);
      return;
    }
    if (step < 3) { setStep(nextStep(step, data)); setError(""); return; }
    busy.current = true;
    setLoading(true);
    setError("");
    let registered = false;
    try {
      const response = await fetch("/api/participants", { method: "POST", headers: { "Content-Type": "application/json" }, credentials: "same-origin", body: JSON.stringify(registrationPayload(data)) });
      const result = await response.json().catch(() => ({}));
      if (response.status === 401) { router.replace("/entrar?erro=sessao-expirada"); return; }
      if (response.status === 403 && result.code === "REGISTRATION_CLOSED") { setError(registrationClosedMessage(deadline)); setStep(3); return; }
      if (!response.ok) {
        const message = typeof result.error === "string" ? result.error : "Não foi possível concluir o cadastro. Tente novamente.";
        const target = errorDestination(message);
        setStep(target.step);
        if (target.field) { const found = { [target.field]: message }; setErrors(found); focusError(found); }
        else setError(message);
        return;
      }
      onRegistered(result.participant?.name ?? data.name);
      registered = true;
    } catch { setError("Não foi possível conectar ao servidor. Tente novamente."); }
    finally { if (!registered) { busy.current = false; setLoading(false); } }
  }

  return <form className="registration-wizard" onSubmit={submit} noValidate onKeyDown={event => {
    if (event.key === "Enter" && !event.nativeEvent.isComposing && !(event.target instanceof HTMLTextAreaElement) && (!(event.target instanceof HTMLButtonElement) || event.target.getAttribute("role") === "radio")) {
      event.preventDefault(); event.currentTarget.requestSubmit();
    }
  }}>
    <div className="wizard-progress">
      <div className="wizard-progress-heading"><p aria-live="polite" aria-atomic="true">Passo {step + 1} de 4 · {STEP_LABELS[step]}</p><HomeInformation triggerOnly /></div>
      <progress value={step + 1} max={4} aria-label={`Passo ${step + 1} de 4`} />
      <ol>{STEP_LABELS.map((label, index) => <li key={label} aria-current={step === index ? "step" : undefined} className={index <= step ? "is-reached" : ""}>{label}</li>)}</ol>
    </div>
    <div className={`wizard-content wizard-step-${step}`} ref={content}>
      <motion.div key={step} initial={false} animate={reduced ? undefined : { x: [8, 0] }} transition={{ duration: .18 }}>
        <h2 tabIndex={-1}>{titles[step]}</h2><p className="wizard-hint">{hints[step]}</p>
        {step === 0 && <><div className="field-block"><label htmlFor="wizard-name">Seu nome</label><Input {...a11y("name")} value={data.name} onChange={e => change("name", e.target.value)} maxLength={60} autoComplete="name" placeholder="Como você é conhecido?" />{fieldError("name")}</div><p className="avatar-legend">Escolha seu avatar</p><div id="wizard-avatar" tabIndex={-1} className="avatar-picker" role="radiogroup" aria-describedby={errors.avatar ? "wizard-avatar-error" : undefined} aria-label="Seu avatar">
          {AVATAR_KEYS.map((key, index) => <button type="button" key={key} role="radio" aria-checked={data.avatar === key} tabIndex={data.avatar === key ? 0 : -1} aria-label={AVATARS[key].label} className={`avatar-option ${data.avatar === key ? "avatar-option-selected" : ""}`} onClick={() => change("avatar", key)} onKeyDown={event => {
            const direction = ["ArrowRight", "ArrowDown"].includes(event.key) ? 1 : ["ArrowLeft", "ArrowUp"].includes(event.key) ? -1 : 0;
            if (direction || event.key === "Home" || event.key === "End") {
              event.preventDefault();
              const next = event.key === "Home" ? 0 : event.key === "End" ? AVATAR_KEYS.length - 1 : (index + direction + AVATAR_KEYS.length) % AVATAR_KEYS.length;
              change("avatar", AVATAR_KEYS[next]);
              (event.currentTarget.parentElement?.children[next] as HTMLElement)?.focus();
            }
          }}><Avatar avatar={key} size={56} /><span>{AVATARS[key].label}</span></button>)}
        </div>{fieldError("avatar")}</>}
        {step === 1 && <div className="wizard-tastes">
          <fieldset><legend>Marcas favoritas · pode escolher várias</legend>
            <div className="chip-grid" id="wizard-categories" tabIndex={-1} aria-describedby={errors.categories ? "wizard-categories-error" : undefined}>
              {CHOCOLATE_BRANDS.map(({ key: category, label, icon: Icon }) => {
                const selected = data.categories.includes(category);
                return <Chip key={category} selected={selected} onClick={() => change("categories", toggleChocolateBrand(data.categories, category))} icon={<Icon size={15} aria-hidden="true" />}>{label}{selected && <Check size={14} aria-hidden="true" />}</Chip>;
              })}
            </div>{fieldError("categories")}
          </fieldset>
          <div className="wizard-other-preferences"><ChocolateTypeChips id="wizard-chocolateTypes" value={data.chocolateTypes} onChange={keys => change("chocolateTypes", keys)} invalid={!!errors.chocolateTypes} describedBy={errors.chocolateTypes ? "wizard-chocolateTypes-error" : undefined} />{fieldError("chocolateTypes")}<label htmlFor="wizard-likes">Outras preferências (opcional)</label><Textarea {...a11y("likes")} rows={2} maxLength={300} value={data.likes} onChange={e => change("likes", e.target.value)} placeholder="Ex.: com amendoim, trufado, barra grande" />{fieldError("likes")}</div>
          <div><label htmlFor="wizard-dislikes">Prefiro evitar (restrições alimentares)</label><p className="field-help" id="wizard-diet-help">Informe aqui qualquer restrição, como intolerância à lactose, alergias a amendoim ou castanhas, ou diabetes.</p><Textarea {...a11y("dislikes")} aria-describedby={`wizard-diet-help${errors.dislikes ? " wizard-dislikes-error" : ""}`} rows={2} maxLength={300} value={data.dislikes} onChange={e => change("dislikes", e.target.value)} placeholder="Ex.: intolerância à lactose" />{fieldError("dislikes")}</div>
        </div>}
        {step === 2 && <div className="wizard-access">
          <div><label htmlFor="wizard-accessCode">Código da empresa</label><Input {...a11y("accessCode")} maxLength={100} autoComplete="off" value={data.accessCode} onChange={e => change("accessCode", e.target.value)} />{fieldError("accessCode")}</div>
          {(["pin", "confirmPin"] as const).map(field => <div key={field}><label htmlFor={`wizard-${field}`}>{field === "pin" ? `Crie um PIN de ${PIN_LENGTH} dígitos` : "Confirmar PIN"}</label><Input {...a11y(field)} type={visible ? "text" : "password"} inputMode="numeric" maxLength={PIN_LENGTH} autoComplete="new-password" value={data[field]} onChange={e => change(field, e.target.value.replace(/\D/g, ""))} />{fieldError(field)}</div>)}
          <Button type="button" variant="ghost" aria-pressed={visible} onClick={() => setVisible(current => !current)}>{visible ? "Ocultar PINs" : "Mostrar PINs"}</Button>
        </div>}
        {step === 3 && <div className="wizard-review">
          <div className="wizard-person"><Avatar avatar={data.avatar} size={96} /><h2>{displayName(data.name)}</h2></div>
          <dl><dt>Marcas</dt><dd>{chocolateBrandLabels(data.categories) || "Nenhuma selecionada"}</dd><dt>Tipos</dt><dd>{chocolateTypeLabels(data.chocolateTypes) || "Não informado"}</dd><dt>Outras preferências</dt><dd>{data.likes || "Não informado"}</dd><dt>Prefiro evitar</dt><dd>{data.dislikes || "Não informado"}</dd></dl>
          {error && <Alert>{error}</Alert>}
        </div>}
      </motion.div>
    </div>
    <div className="wizard-actions"><Button type="button" variant="secondary" disabled={step === 0 || loading} onClick={() => { setStep(previousStep(step)); setErrors({}); setError(""); }}>Voltar</Button><Button type="submit" loading={loading}>{loading ? "Enviando…" : step === 3 ? (error ? "Tentar novamente" : "Concluir cadastro") : "Continuar"}</Button></div>
    <div className="wizard-assurance"><p><ShieldCheck size={14} aria-hidden="true" /> Seus dados só aparecem para quem sortear você</p></div>
    <p className="form-footer">Já se cadastrou? <Link href="/entrar" className="text-link">Entrar com meu PIN</Link></p>
  </form>;
}
