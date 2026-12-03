import { describe, expect, it } from "vitest";
import { resolveParticipantSessionRedirect, resolveRoute } from "@/lib/routes";

describe("decisão de navegação por sessão", () => {
  it("envia /sorteio sem participante para /entrar", () => {
    expect(resolveRoute("/sorteio", false, false)).toBe("/entrar");
  });

  it("envia /admin sem admin para /admin/login", () => {
    expect(resolveRoute("/admin", false, false)).toBe("/admin/login");
  });

  it("não usa a sessão de participante para liberar /admin", () => {
    expect(resolveRoute("/admin", true, false)).toBe("/admin/login");
  });

  it("mantém a home aberta para participante logado", () => {
    expect(resolveRoute("/", true, false)).toBeNull();
  });

  it("manda admin logado de /admin/login para /admin", () => {
    expect(resolveRoute("/admin/login", true, true)).toBe("/admin");
  });

  it("mantém /admin/login aberto para participante sem admin", () => {
    expect(resolveRoute("/admin/login", true, false)).toBeNull();
  });

  it("mantém /entrar aberto para qualquer estado de sessão", () => {
    expect(resolveRoute("/entrar", false, false)).toBeNull();
    expect(resolveRoute("/entrar", true, true)).toBeNull();
  });
  it("limpa cookie obsoleto antes de redirecionar", () => {
    expect(resolveParticipantSessionRedirect(true, false)).toBe("/api/auth/logout");
    expect(resolveParticipantSessionRedirect(false, false)).toBeNull();
    expect(resolveParticipantSessionRedirect(true, true)).toBeNull();
  });
});
