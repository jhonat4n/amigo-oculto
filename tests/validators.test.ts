import { describe, expect, it } from "vitest";
import { loginSchema, registerSchema } from "@/lib/validators";
import { normalizeName } from "@/lib/sanitize";
import { PIN_LENGTH } from "@/lib/constants";
import { generatePin } from "@/lib/pin";

const valid = { name: "Ana Souza", categories: ["Livros"] as const, likes: "Romances", dislikes: "", pin: "123456", accessCode: "empresa" };

describe("validação de participante", () => {
  it("aceita uma categoria e PIN válido", () => {
    expect(registerSchema.safeParse(valid).success).toBe(true);
  });

  it("rejeita avatar fora da lista fechada", () => {
    expect(registerSchema.safeParse({ ...valid, avatar: "dragao" }).success).toBe(false);
  });

  it("aceita gostos livres sem categoria", () => {
    expect(registerSchema.safeParse({ ...valid, categories: [], likes: "Café especial" }).success).toBe(true);
  });

  it("rejeita categorias e gostos vazios", () => {
    expect(registerSchema.safeParse({ ...valid, categories: [], likes: "" }).success).toBe(false);
  });

  it("valida PIN de seis dígitos em cadastro, login e reset", () => {
    expect(PIN_LENGTH).toBe(6);
    expect(loginSchema.safeParse({ name: valid.name, pin: valid.pin }).success).toBe(true);
    for (const pin of ["1234", "12345", "1234567", "12ab56"]) {
      expect(registerSchema.safeParse({ ...valid, pin }).success).toBe(false);
      expect(loginSchema.safeParse({ name: valid.name, pin }).success).toBe(false);
    }
    expect(loginSchema.safeParse({ name: valid.name, pin: generatePin() }).success).toBe(true);
  });

  it("normaliza nomes para detectar duplicidade", () => {
    expect(normalizeName("  ÁNA SOUZA ")).toBe(normalizeName("ana   souza"));
  });

  it("limita nome e gostos", () => {
    expect(registerSchema.safeParse({ ...valid, name: "a".repeat(61) }).success).toBe(false);
    expect(registerSchema.safeParse({ ...valid, likes: "a".repeat(301) }).success).toBe(false);
  });
});
