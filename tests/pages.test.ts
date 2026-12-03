import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  getSessionParticipant: vi.fn(),
  hasParticipantSessionCookie: vi.fn(),
  redirect: vi.fn(() => { throw new Error("NEXT_REDIRECT"); }),
}));

vi.mock("@/lib/auth", () => ({ getSessionParticipant: mocks.getSessionParticipant }));
vi.mock("@/lib/session", () => ({ hasParticipantSessionCookie: mocks.hasParticipantSessionCookie }));
vi.mock("next/navigation", () => ({ redirect: mocks.redirect }));
vi.mock("@/components/HomeClient", () => ({ HomeClient: (props: unknown) => props }));
vi.mock("@/components/EntrarClient", () => ({ EntrarClient: (props: unknown) => props }));
vi.mock("@/components/draw/DrawClient", () => ({ DrawClient: (props: unknown) => props }));

import HomePage from "@/app/page";
import LoginPage from "@/app/entrar/page";
import DrawPage from "@/app/sorteio/page";

describe("guards server-side de sessão de participante", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    mocks.getSessionParticipant.mockResolvedValue(null);
    mocks.hasParticipantSessionCookie.mockResolvedValue(false);
  });

  it("redireciona home com cookie obsoleto para a limpeza da sessão", async () => {
    mocks.hasParticipantSessionCookie.mockResolvedValue(true);
    await expect(HomePage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith("/api/auth/logout");
  });

  it("redireciona entrada com cookie obsoleto para a limpeza da sessão", async () => {
    mocks.hasParticipantSessionCookie.mockResolvedValue(true);
    await expect(LoginPage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith("/api/auth/logout");
  });

  it("redireciona sorteio com cookie obsoleto antes de renderizar", async () => {
    mocks.hasParticipantSessionCookie.mockResolvedValue(true);
    await expect(DrawPage()).rejects.toThrow("NEXT_REDIRECT");
    expect(mocks.redirect).toHaveBeenCalledWith("/api/auth/logout");
  });

});
