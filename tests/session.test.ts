import { beforeEach, describe, expect, it, vi } from "vitest";

const mocks = vi.hoisted(() => ({
  cookieValue: null as string | null,
  get: vi.fn(),
  set: vi.fn(),
  findUnique: vi.fn(),
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(async () => ({ get: mocks.get, set: mocks.set })),
}));
vi.mock("@/lib/env", () => ({ env: { SESSION_SECRET: "test-session-secret-with-at-least-32-chars" } }));
vi.mock("@/lib/db", () => ({ db: { participant: { findUnique: mocks.findUnique } } }));

import { getSessionParticipant, sessionInvalidResponse } from "@/lib/auth";
import { setParticipantSession } from "@/lib/session";

describe("sessão de participante", () => {
  beforeEach(() => {
    mocks.cookieValue = null;
    mocks.get.mockImplementation(() => mocks.cookieValue ? { value: mocks.cookieValue } : undefined);
    mocks.set.mockImplementation((_name: string, value: string) => { mocks.cookieValue = value || null; });
    mocks.findUnique.mockReset();
  });

  it("aceita cookie assinado quando o participante ainda existe", async () => {
    await setParticipantSession("p1");
    const participant = { id: "p1", name: "Ana", avatar: "panda" };
    mocks.findUnique.mockResolvedValue(participant);

    await expect(getSessionParticipant()).resolves.toEqual(participant);
    expect(mocks.set).toHaveBeenCalledWith("amigo-oculto-session", expect.any(String), expect.objectContaining({ httpOnly: true, path: "/", sameSite: "lax", secure: false }));
  });

  it("retorna null para cookie vÃ¡lido apontando para participante inexistente", async () => {
    await setParticipantSession("removed-participant");
    mocks.findUnique.mockResolvedValue(null);

    await expect(getSessionParticipant()).resolves.toBeNull();
  });

  it("retorna null sem cookie", async () => {
    await expect(getSessionParticipant()).resolves.toBeNull();
    expect(mocks.findUnique).not.toHaveBeenCalled();
  });

  it("responde SESSION_INVALID e expira o cookie", async () => {
    const response = sessionInvalidResponse();

    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ code: "SESSION_INVALID" });
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
    expect(response.headers.get("set-cookie")).toContain("Path=/");
  });
});
