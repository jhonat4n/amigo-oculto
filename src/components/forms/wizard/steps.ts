import { registerSchema } from "../../../lib/validators";
import type { AvatarKey } from "../../../lib/constants";

export const STEP_LABELS = ["Perfil", "Gostos", "Acesso", "Revisão"] as const;
export type Step = 0 | 1 | 2 | 3;
export type WizardData = { name: string; avatar: AvatarKey; categories: string[]; chocolateTypes: string[]; likes: string; dislikes: string; accessCode: string; pin: string; confirmPin: string };
export type Field = keyof WizardData;
export type Errors = Partial<Record<Field, string>>;
const fields: Field[][] = [["name", "avatar"], ["categories", "chocolateTypes", "likes", "dislikes"], ["accessCode", "pin", "confirmPin"]];
export function fieldStep(field: Field): Step { return fields.findIndex(group => group.includes(field)) as Step; }

// Run the shared schema, filtering issues to the current step, including refinements.
export function validateStep(step: Step, data: WizardData): Errors {
  const result = registerSchema.safeParse(data);
  const errors: Errors = {};
  if (!result.success) for (const issue of result.error.issues) {
    const field = issue.path[0] as Field;
    if (step === 3 || fields[step].includes(field)) {
      errors[field] ??= issue.code === "too_big" && (field === "likes" || field === "dislikes")
        ? "Use no máximo 300 caracteres." : issue.code === "too_big" && field === "accessCode"
          ? "O código deve ter no máximo 100 caracteres." : issue.message;
    }
  }
  if ((step === 2 || step === 3) && data.pin !== data.confirmPin) errors.confirmPin = "Os PINs não coincidem. Confira a confirmação.";
  return errors;
}
export function nextStep(step: Step, data: WizardData): Step {
  return Object.keys(validateStep(step, data)).length ? step : Math.min(3, step + 1) as Step;
}
export function previousStep(step: Step): Step { return Math.max(0, step - 1) as Step; }
export function errorDestination(message: string): { step: Step; field?: Field } {
  if (/nome/i.test(message)) return { step: 0, field: "name" };
  if (/código|codigo|acesso/i.test(message)) return { step: 2, field: "accessCode" };
  if (/pin/i.test(message)) return { step: 2, field: "pin" };
  return { step: 3 };
}
export function registrationPayload(data: WizardData) {
  const { name, avatar, categories, chocolateTypes, likes, dislikes, pin, accessCode } = data;
  return { name, avatar, categories, chocolateTypes, likes, dislikes, pin, accessCode };
}
