import { describe, expect, it } from "vitest";
import { AVATARS, getAvatarDefinition } from "@/components/avatars";
import { getRevealScreenState, resolveRevealResponse } from "@/lib/draw-reveal";
import { revealResponseSchema } from "@/lib/reveal-schema";

const validResponse = {
  revealed: true as const,
  recipient: {
    name: "Bruno",
    avatar: "panda",
    categories: ["Games"],
    likes: "Jogos",
    dislikes: null,
  },
  minGiftValue: 20,
};

describe("contrato da revela\u00e7\u00e3o", () => {
  it("aceita a resposta real e rejeita campos obrigat\u00f3rios ausentes", () => {
    expect(revealResponseSchema.safeParse(validResponse).success).toBe(true);
    const withoutLikes = { ...validResponse, recipient: { ...validResponse.recipient, likes: undefined } };
    expect(revealResponseSchema.safeParse(withoutLikes).success).toBe(false);
  });
});

describe("avatar", () => {
  it("usa raposa para uma chave desconhecida", () => {
    expect(getAvatarDefinition("avatar-inexistente")).toBe(AVATARS.raposa);
  });
});

describe("estado da tela de revela\u00e7\u00e3o", () => {
  it("cobre sucesso, parse inv\u00e1lido, sess\u00e3o expirada e erro 500", () => {
    expect(resolveRevealResponse(200, validResponse)).toMatchObject({ kind: "success" });
    expect(resolveRevealResponse(200, { revealed: true })).toMatchObject({ kind: "error", errorKind: "parse" });
    expect(resolveRevealResponse(401, { code: "SESSION_INVALID" })).toEqual({ kind: "redirect" });
    expect(resolveRevealResponse(500, { error: "detalhe interno" })).toMatchObject({ kind: "error", errorKind: "server" });
  });

  it("decide pronto, carregando, resultado e erro", () => {
    expect(getRevealScreenState({ loading: false, hasResult: false })).toBe("pronto");
    expect(getRevealScreenState({ loading: true, hasResult: false })).toBe("carregando");
    expect(getRevealScreenState({ loading: false, hasResult: true })).toBe("resultado");
    expect(getRevealScreenState({ loading: false, hasResult: false, errorKind: "parse" })).toBe("erro");
  });
});
