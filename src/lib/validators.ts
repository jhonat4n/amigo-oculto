import { z } from "zod";
import { AVATAR_KEYS, CATEGORIES, PIN_LENGTH } from "./constants";
import { cleanText, normalizeName } from "./sanitize";
import { normalizeChocolateBrands } from "./chocolate-brands";
import { CHOCOLATE_TYPE_KEYS } from "./chocolate-types";

const textField = (max: number) =>
  z.string().max(max).transform(cleanText);

const participantFields = {
    name: z.string().trim().min(2, "Informe seu nome.").max(60, "O nome deve ter no máximo 60 caracteres."),
    avatar: z.enum(AVATAR_KEYS).default("raposa"),
    categories: z.array(z.enum(CATEGORIES)).max(CATEGORIES.length).transform(normalizeChocolateBrands),
    chocolateTypes: z.array(z.enum(CHOCOLATE_TYPE_KEYS)).max(CHOCOLATE_TYPE_KEYS.length).refine(keys => new Set(keys).size === keys.length, "Não repita tipos de chocolate.").default([]),
    likes: textField(300),
    dislikes: z.string().max(300).optional().transform((value) => (value ? cleanText(value) : "")),
    pin: z.string().regex(new RegExp(`^\\d{${PIN_LENGTH}}$`), `O PIN deve ter ${PIN_LENGTH} dígitos.`),
    accessCode: z.string().trim().min(1, "Informe o código da empresa.").max(100),
  };

const participantBaseSchema = z.object(participantFields);

export const registerSchema = participantBaseSchema
  .refine((data) => data.categories.length > 0 || data.chocolateTypes.length > 0 || data.likes.length > 0, {
    message: "Informe ao menos uma marca, um tipo de chocolate ou uma preferência.",
    path: ["categories"],
  });

export const updateParticipantSchema = z
  .object({ ...participantFields })
  .omit({ pin: true, accessCode: true })
  .refine((data) => data.categories.length > 0 || data.chocolateTypes.length > 0 || data.likes.length > 0, {
    message: "Informe ao menos uma marca, um tipo de chocolate ou uma preferência.",
    path: ["categories"],
  });

export const participantSchema = registerSchema;

export const loginSchema = z.object({
  name: z.string().trim().min(2).max(60),
  pin: z.string().regex(new RegExp(`^\\d{${PIN_LENGTH}}$`), `O PIN deve ter ${PIN_LENGTH} dígitos.`),
});

export const adminLoginSchema = z.object({ password: z.string().min(1) });

export const resetSchema = z.object({ confirmation: z.literal("RESETAR") });
export const reopenSchema = z.object({ confirmation: z.literal("REABRIR") });

export function toParticipantInput(input: { name: string; avatar: string; categories: string[]; chocolateTypes?: string[]; likes: string; dislikes?: string }) {
  return {
    name: cleanText(input.name),
    nameKey: normalizeName(input.name),
    avatar: input.avatar,
    categories: JSON.stringify(input.categories),
    chocolateTypes: JSON.stringify(input.chocolateTypes ?? []),
    likes: input.likes,
    dislikes: input.dislikes || null,
  };
}
