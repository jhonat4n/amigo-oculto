import { z } from "zod";

const base64Key = z.string().refine((value) => {
  if (!/^[A-Za-z0-9+/]+={0,2}$/.test(value)) return false;
  try {
    return Buffer.from(value, "base64").length === 32;
  } catch {
    return false;
  }
}, "deve ser Base64 válido com exatamente 32 bytes.");

const envSchema = z.object({
  DATABASE_URL: z.string().url().refine((value) => value.startsWith("postgresql://") || value.startsWith("postgres://"), "deve ser uma URL PostgreSQL."),
  DIRECT_URL: z.string().url().refine((value) => value.startsWith("postgresql://") || value.startsWith("postgres://"), "deve ser uma URL PostgreSQL."),
  SESSION_SECRET: z.string().min(32, "deve ter pelo menos 32 caracteres."),
  ASSIGNMENT_KEY: base64Key,
  ADMIN_PASSWORD: z.string().min(12, "deve ter pelo menos 12 caracteres."),
  ACCESS_CODE: z.string().min(1, "não pode ser vazio."),
  NEXT_PUBLIC_APP_URL: z.string().url().optional(),
  REGISTRATION_DEADLINE: z.string().datetime({ offset: true, message: "REGISTRATION_DEADLINE deve ser uma data ISO válida com offset (ex.: 2026-12-08T18:00:00-03:00)." }).refine(value => /[+-]\d{2}:\d{2}$/.test(value), "Informe o offset explícito, por exemplo -03:00.").refine(value => Number.isFinite(Date.parse(value)), "Data ou offset inválido.").optional(),
});

export type AppEnv = z.infer<typeof envSchema>;

export function validateEnv(values: NodeJS.ProcessEnv = process.env): AppEnv {
  const parsed = envSchema.safeParse({
    DATABASE_URL: values.DATABASE_URL,
    DIRECT_URL: values.DIRECT_URL,
    SESSION_SECRET: values.SESSION_SECRET,
    ASSIGNMENT_KEY: values.ASSIGNMENT_KEY,
    ADMIN_PASSWORD: values.ADMIN_PASSWORD,
    ACCESS_CODE: values.ACCESS_CODE,
    NEXT_PUBLIC_APP_URL: values.NEXT_PUBLIC_APP_URL,
    REGISTRATION_DEADLINE: values.REGISTRATION_DEADLINE,
  });
  if (!parsed.success) {
    const details = parsed.error.issues.map((issue) => `${issue.path.join(".")}: ${issue.message}`).join("; ");
    throw new Error(`Configuração de ambiente inválida: ${details}`);
  }
  return parsed.data;
}

export const env = validateEnv();
