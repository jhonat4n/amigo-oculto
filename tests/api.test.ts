import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

Object.assign(process.env, {
  DATABASE_URL: "postgresql://user:password@localhost:5432/test",
  DIRECT_URL: "postgresql://user:password@localhost:5432/test",
  SESSION_SECRET: "test-session-secret-with-at-least-32-chars",
  ASSIGNMENT_KEY: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  ADMIN_PASSWORD: "test-admin-password",
  ACCESS_CODE: "test-company-code",
});

const mockedDb = {
  participant: {
    findUnique: vi.fn(),
    create: vi.fn(),
    findMany: vi.fn(),
    count: vi.fn(),
    update: vi.fn(),
  },
  event: { update: vi.fn(), updateMany: vi.fn() },
  loginAttempt: {
    count: vi.fn(),
    create: vi.fn(),
    deleteMany: vi.fn(),
  },
  $transaction: vi.fn(),
};

const getEvent = vi.fn();
const getSessionParticipant = vi.fn();
const requireParticipant = getSessionParticipant;
const sessionInvalidResponse = vi.fn(() => Response.json({ code: "SESSION_INVALID" }, { status: 401, headers: { "Cache-Control": "no-store", "Set-Cookie": "amigo-oculto-session=; Max-Age=0; Path=/" } }));
const isAdmin = vi.fn();
const setParticipantSession = vi.fn();
const clearParticipantSession = vi.fn();
const clearAdminSession = vi.fn();
const expireParticipantCookie = vi.fn((response: Response) => { response.headers.set("Set-Cookie", "amigo-oculto-session=; Max-Age=0; Path=/"); return response; });

const sameOriginRequest = (url: string, init: RequestInit = {}) => new Request(`http://localhost${url}`, {
  ...init,
  headers: { Origin: "http://localhost", ...(init.headers ?? {}) },
});

vi.mock("@/lib/db", () => ({ db: mockedDb, getEvent }));
vi.mock("@/lib/auth", () => ({ getSessionParticipant, requireParticipant, sessionInvalidResponse, isAdmin }));
vi.mock("@/lib/session", () => ({ setParticipantSession, clearParticipantSession, clearAdminSession, expireParticipantCookie }));

describe("regras das APIs", () => {
  afterEach(() => vi.useRealTimers());
  beforeEach(() => {
    vi.clearAllMocks();
    vi.useFakeTimers({ toFake: ["Date"] });
    vi.setSystemTime(new Date("2026-12-04T12:00:00-03:00"));
    mockedDb.event.updateMany.mockResolvedValue({ count: 1 });
    mockedDb.$transaction.mockImplementation(async (callback) => callback(mockedDb));
  });

  it.each(["2026-12-08T18:00:00-03:00", "2026-12-09T18:00:00-03:00"])("bloqueia cadastro e edicao no prazo e depois: %s", async instant => {
    vi.setSystemTime(new Date(instant));
    getEvent.mockResolvedValue({ status: "REGISTRATION" });
    requireParticipant.mockResolvedValue({ id: "p1" });
    const { POST } = await import("@/app/api/participants/route");
    const { PATCH } = await import("@/app/api/participants/me/route");
    for (const response of [await POST(sameOriginRequest("/api/participants", { method: "POST" })), await PATCH(sameOriginRequest("/api/participants/me", { method: "PATCH" }))]) {
      expect(response.status).toBe(403);
      expect(await response.json()).toEqual({ code: "REGISTRATION_CLOSED" });
    }
    expect(mockedDb.participant.create).not.toHaveBeenCalled();
    expect(mockedDb.participant.update).not.toHaveBeenCalled();
  });

  it("não revela antes de DRAWN", async () => {
    requireParticipant.mockResolvedValue({ id: "p1" });
    getEvent.mockResolvedValue({ status: "REGISTRATION", minGiftValue: 10 });
    const { POST } = await import("@/app/api/draw/reveal/route");
    const response = await POST(sameOriginRequest("/api/draw/reveal"));
    expect(response.status).toBe(409);
    expect(mockedDb.participant.findUnique).not.toHaveBeenCalled();
  });

  it("retorna 401 sem sessão de participante", async () => {
    requireParticipant.mockResolvedValue(null);
    const { POST } = await import("@/app/api/draw/reveal/route");
    const response = await POST(sameOriginRequest("/api/draw/reveal"));
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ code: "SESSION_INVALID" });
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("encerra somente a sessao de participante", async () => {
    const { POST } = await import("@/app/api/auth/logout/route");
    const response = await POST(sameOriginRequest("/api/auth/logout", { method: "POST" }));
    expect(response.status).toBe(200);
    expect(expireParticipantCookie).toHaveBeenCalledOnce();
    expect(clearAdminSession).not.toHaveBeenCalled();
  });

  it("encerra somente a sessao de admin", async () => {
    const { POST } = await import("@/app/api/admin/logout/route");
    const response = await POST(sameOriginRequest("/api/admin/logout", { method: "POST" }));
    expect(response.status).toBe(200);
    expect(clearAdminSession).toHaveBeenCalledOnce();
    expect(clearParticipantSession).not.toHaveBeenCalled();
  });

  it("retorna 401 ao consultar meu resultado sem sessão", async () => {
    requireParticipant.mockResolvedValue(null);
    const { GET } = await import("@/app/api/draw/me/route");
    const response = await GET();
    expect(response.status).toBe(401);
    expect(response.headers.get("cache-control")).toBe("no-store");
    expect(await response.json()).toEqual({ code: "SESSION_INVALID" });
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("retorna status público sem sessão", async () => {
    getEvent.mockResolvedValue({ status: "REGISTRATION", minGiftValue: 10 });
    mockedDb.participant.count.mockResolvedValue(4);
    const { GET } = await import("@/app/api/status/route");
    const response = await GET();
    expect(response.status).toBe(200);
    expect(await response.json()).toEqual({ status: "REGISTRATION", participantCount: 4, minGiftValue: 10, deadline: "2026-12-08T18:00:00-03:00", serverNow: Date.now() });
  });

  it("retorna erro genérico sem vazar detalhes em falha do status", async () => {
    getEvent.mockRejectedValue(Object.assign(new Error("detalhes privados do Prisma"), { code: "P2025" }));
    const { GET } = await import("@/app/api/status/route");
    const response = await GET();
    const body = await response.json();
    expect(response.status).toBe(500);
    expect(body).toEqual({ error: "Não foi possível consultar o status agora." });
    expect(JSON.stringify(body)).not.toContain("Prisma");
  });

  it("retorna 401 no encerramento administrativo sem sessão", async () => {
    isAdmin.mockResolvedValue(false);
    const { POST } = await import("@/app/api/admin/close-registration/route");
    expect((await POST(sameOriginRequest("/api/admin/close-registration"))).status).toBe(401);
  });

  it("não inclui ids de atribuição nem hashes na revelação", async () => {
    process.env.ASSIGNMENT_KEY = "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=";
    const { encryptAssignment } = await import("@/lib/assignment-crypto");
    requireParticipant.mockResolvedValue({ id: "participant-a" });
    getEvent.mockResolvedValue({ status: "DRAWN", minGiftValue: 10 });
    mockedDb.participant.findUnique
      .mockResolvedValueOnce({ id: "participant-a", giftToCiphertext: encryptAssignment("participant-b"), revealedAt: null })
      .mockResolvedValueOnce({ id: "participant-b", name: "Bruno", avatar: "panda", categories: "[\"Games\"]", likes: "Jogos", dislikes: null, pinHash: "secret" });
    const { POST } = await import("@/app/api/draw/reveal/route");
    const body = await (await POST(sameOriginRequest("/api/draw/reveal"))).json();
    const { revealResponseSchema } = await import("@/lib/reveal-schema");
    expect(revealResponseSchema.safeParse(body).success).toBe(true);
    expect(body.recipient).toEqual({ name: "Bruno", avatar: "panda", categories: ["Games"], chocolateTypes: [], likes: "Jogos", dislikes: null });
    expect(Object.keys(body.recipient).sort()).toEqual(["avatar", "categories", "chocolateTypes", "dislikes", "likes", "name"]);
    expect(JSON.stringify(body)).not.toContain("giftToId");
    expect(JSON.stringify(body)).not.toContain("pinHash");
  });

  it("bloqueia login administrativo após cinco erros persistidos", async () => {
    mockedDb.loginAttempt.count.mockResolvedValue(5);
    const { POST } = await import("@/app/api/admin/login/route");
    const response = await POST(sameOriginRequest("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ password: "senha-incorreta" }),
    }));
    expect(response.status).toBe(401);
    expect(mockedDb.loginAttempt.create).not.toHaveBeenCalled();
  });

  it("rejeita mutações sem Origin válido", async () => {
    const { POST } = await import("@/app/api/participants/route");
    const response = await POST(new Request("http://localhost/api/participants", { method: "POST" }));
    expect(response.status).toBe(403);
  });

  it("valida Origin com host direto, rejeita origem diferente e aceita host do proxy", async () => {
    const { getClientIp, isSameOrigin } = await import("@/lib/http");
    expect(isSameOrigin(new Request("https://app.example.com/api/test", { headers: { Origin: "https://app.example.com", Host: "app.example.com" } }))).toBe(true);
    expect(isSameOrigin(new Request("https://app.example.com/api/test", { headers: { Origin: "https://evil.example.com", Host: "app.example.com" } }))).toBe(false);
    expect(isSameOrigin(new Request("https://app.example.com/api/test", { headers: { Host: "app.example.com" } }))).toBe(false);
    expect(isSameOrigin(new Request("http://internal:3000/api/test", { headers: { Origin: "https://preview.example.com", Host: "internal:3000", "x-forwarded-host": "preview.example.com", "x-forwarded-proto": "https" } }))).toBe(true);
    expect(getClientIp(new Request("https://app.example.com/api/test", { headers: { "x-forwarded-for": "203.0.113.10, 10.0.0.1" } }))).toBe("203.0.113.10");
  });

  it("aceita a origem pública configurada", async () => {
    process.env.NEXT_PUBLIC_APP_URL = "https://configured.example.com/";
    const { isSameOrigin } = await import("@/lib/http");
    expect(isSameOrigin(new Request("http://internal/api/test", { headers: { Origin: "https://configured.example.com", Host: "internal" } }))).toBe(true);
    delete process.env.NEXT_PUBLIC_APP_URL;
  });

  it("bloqueia novos cadastros depois de DRAWN", async () => {
    getEvent.mockResolvedValue({ status: "DRAWN" });
    const { POST } = await import("@/app/api/participants/route");
    const request = sameOriginRequest("/api/participants", { method: "POST", body: JSON.stringify({ name: "Ana Souza", categories: ["garoto"], likes: "", dislikes: "", pin: "123456", accessCode: "empresa" }) });
    const response = await POST(request);
    expect(response.status).toBe(403);
    expect(mockedDb.participant.create).not.toHaveBeenCalled();
  });

  it("bloqueia edição depois de DRAWN", async () => {
    requireParticipant.mockResolvedValue({ id: "participant-a" });
    getEvent.mockResolvedValue({ status: "DRAWN" });
    const { PATCH } = await import("@/app/api/participants/me/route");
    const request = sameOriginRequest("/api/participants/me", {
      method: "PATCH",
      body: JSON.stringify({ name: "Ana Souza", categories: ["garoto"], likes: "Romances", dislikes: "" }),
    });
    const response = await PATCH(request);
    expect(response.status).toBe(403);
    expect(mockedDb.participant.update).not.toHaveBeenCalled();
  });

  it("bloqueia gravacoes quando outro encerramento vence o lock", async () => {
    getEvent.mockResolvedValue({ id: 1, status: "REGISTRATION" });
    requireParticipant.mockResolvedValue({ id: "participant-a" });
    mockedDb.event.updateMany.mockResolvedValue({ count: 0 });
    const data = { name: "Ana Souza", avatar: "panda", categories: ["garoto"], likes: "", dislikes: "", pin: "123456", accessCode: "test-company-code" };
    const { POST } = await import("@/app/api/participants/route");
    const { PATCH } = await import("@/app/api/participants/me/route");
    const created = await POST(sameOriginRequest("/api/participants", { method: "POST", body: JSON.stringify(data) }));
    const updated = await PATCH(sameOriginRequest("/api/participants/me", { method: "PATCH", body: JSON.stringify(data) }));
    expect(created.status).toBe(403);
    expect(updated.status).toBe(403);
    expect(mockedDb.participant.create).not.toHaveBeenCalled();
    expect(mockedDb.participant.update).not.toHaveBeenCalled();
  });

  it("conclui cadastro sem criar sessão automaticamente", async () => {
    getEvent.mockResolvedValue({ status: "REGISTRATION" });
    mockedDb.participant.create.mockResolvedValue({ name: "Ana Souza" });
    const { POST } = await import("@/app/api/participants/route");
    const request = sameOriginRequest("/api/participants", { method: "POST", body: JSON.stringify({ name: "Ana Souza", avatar: "panda", categories: ["garoto", "qualquer-um"], chocolateTypes: ["amargo"], likes: "Romances", dislikes: "", pin: "123456", accessCode: "test-company-code" }) });
    const response = await POST(request);
    expect(response.status).toBe(201);
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    expect(setParticipantSession).not.toHaveBeenCalled();
    expect(mockedDb.participant.create).toHaveBeenCalledWith(expect.objectContaining({ data: expect.objectContaining({ avatar: "panda", categories: '["qualquer-um"]', chocolateTypes: '["amargo"]' }) }));
  });

  it("não expõe avatares no painel administrativo", async () => {
    isAdmin.mockResolvedValue(true);
    mockedDb.participant.findMany.mockResolvedValue([{ id: "p1", name: "Ana", avatar: "panda", chocolateTypes: '["amargo"]', revealedAt: null }]);
    const { GET } = await import("@/app/api/admin/participants/route");
    const body = await (await GET()).json();
    expect(body.participants).toEqual([{ id: "p1", name: "Ana", revealed: false }]);
    expect(JSON.stringify(body)).not.toContain("panda");
    expect(JSON.stringify(body)).not.toContain("chocolateTypes");
  });

  it("usa a identidade da sessão e ignora participantId enviado pelo cliente", async () => {
    requireParticipant.mockResolvedValue({ id: "participant-a" });
    getEvent.mockResolvedValue({ status: "REGISTRATION" });
    mockedDb.participant.update.mockResolvedValue({ name: "Ana Souza" });
    const { PATCH } = await import("@/app/api/participants/me/route");
    const request = sameOriginRequest("/api/participants/me", {
      method: "PATCH",
      body: JSON.stringify({ participantId: "participant-b", name: "Ana Souza", categories: ["garoto"], chocolateTypes: ["ao-leite"], likes: "Romances", dislikes: "" }),
    });
    const response = await PATCH(request);
    expect(response.status).toBe(200);
    expect(mockedDb.participant.update).toHaveBeenCalledWith(expect.objectContaining({ where: { id: "participant-a" }, data: expect.objectContaining({ chocolateTypes: '["ao-leite"]' }) }));
  });

  it("retorna 401 nas rotas de participante sem sessão", async () => {
    requireParticipant.mockResolvedValue(null);
    const { GET } = await import("@/app/api/participants/me/route");
    const response = await GET();
    expect(response.status).toBe(401);
    expect(await response.json()).toEqual({ code: "SESSION_INVALID" });
    expect(response.headers.get("set-cookie")).toContain("Max-Age=0");
  });

  it("exige três participantes para encerrar", async () => {
    isAdmin.mockResolvedValue(true);
    getEvent.mockResolvedValue({ id: 1, status: "REGISTRATION" });
    mockedDb.participant.findMany.mockResolvedValue([{ id: "p1" }, { id: "p2" }]);
    const { POST } = await import("@/app/api/admin/close-registration/route");
    const response = await POST(sameOriginRequest("/api/admin/close-registration"));
    expect(response.status).toBe(409);
    expect(mockedDb.participant.update).not.toHaveBeenCalled();
  });

  it("bloqueia após cinco erros persistidos", async () => {
    mockedDb.loginAttempt.count.mockResolvedValue(5);
    const { isLoginBlocked } = await import("@/lib/rate-limit");
    await expect(isLoginBlocked({ nameKey: "ana", ip: "127.0.0.1" })).resolves.toBe(true);
  });

  it("usa limites diferentes para conta e IP", async () => {
    const { isLoginBlocked } = await import("@/lib/rate-limit");
    mockedDb.loginAttempt.count.mockReset().mockResolvedValueOnce(4).mockResolvedValueOnce(29);
    await expect(isLoginBlocked({ nameKey: "ana", ip: "127.0.0.1" })).resolves.toBe(false);
    mockedDb.loginAttempt.count.mockReset().mockResolvedValueOnce(4).mockResolvedValueOnce(30);
    await expect(isLoginBlocked({ nameKey: "ana", ip: "127.0.0.1" })).resolves.toBe(true);
  });

  it("retorna 200 para sessÃ£o vÃ¡lida em participants/me", async () => {
    requireParticipant.mockResolvedValue({ name: "Ana", avatar: "panda", categories: "[\"garoto\"]", likes: "Romances", dislikes: null });
    const { GET } = await import("@/app/api/participants/me/route");
    const response = await GET();
    expect(response.status).toBe(200);
    expect((await response.json()).participant.name).toBe("Ana");
  });
  it.each([undefined, '["ao-leite","amargo"]'])("DTO proprio inclui apenas seus tipos: %s", async types => {
    requireParticipant.mockResolvedValue({ name: "Ana", avatar: "panda", categories: "[]", chocolateTypes: types, likes: "", dislikes: null, pinHash: "secret" });
    const { GET } = await import("@/app/api/participants/me/route");
    const response = await GET();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const body = await response.json();
    expect(body.participant.chocolateTypes).toEqual(types ? ["ao-leite", "amargo"] : []);
    expect(body.participant).not.toHaveProperty("pinHash");
  });

  it.each(["reveal", "me"])("retorna tipos somente do sorteado em %s", async endpoint => {
    const { encryptAssignment } = await import("@/lib/assignment-crypto");
    requireParticipant.mockResolvedValue({ id: "participant-a", chocolateTypes: '["amargo"]' });
    getEvent.mockResolvedValue({ status: "DRAWN", minGiftValue: 10 });
    mockedDb.participant.findUnique.mockResolvedValueOnce({ id: "participant-a", giftToCiphertext: encryptAssignment("participant-b"), revealedAt: new Date() }).mockResolvedValueOnce({ name: "Bruno", avatar: "panda", categories: "[]", chocolateTypes: '["ao-leite"]', likes: "Trufado", dislikes: null });
    const response = endpoint === "reveal" ? await (await import("@/app/api/draw/reveal/route")).POST(sameOriginRequest("/api/draw/reveal")) : await (await import("@/app/api/draw/me/route")).GET();
    expect(response.headers.get("Cache-Control")).toBe("no-store");
    const body = await response.json();
    expect(body.recipient.chocolateTypes).toEqual(["ao-leite"]);
    expect(JSON.stringify(body)).not.toContain('"amargo"');
    expect(mockedDb.participant.findUnique).toHaveBeenLastCalledWith(expect.objectContaining({ where: { id: "participant-b" }, select: expect.objectContaining({ chocolateTypes: true }) }));
  });

});
