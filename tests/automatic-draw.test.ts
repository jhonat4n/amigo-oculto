import { beforeEach, describe, expect, it, vi } from "vitest";

const state = vi.hoisted(() => ({ status: "REGISTRATION", participants: ["a", "b", "c"], queue: Promise.resolve(), updates: vi.fn(), claims: vi.fn() }));
vi.mock("@/lib/db", () => ({
  getEvent: async () => ({ id: 1, status: state.status }),
  db: { $transaction: async (callback: (tx: unknown) => Promise<unknown>) => {
    // Modela a exclusao entre transacoes que disputam a mesma linha PostgreSQL.
    const prior = state.queue;
    let release!: () => void;
    state.queue = new Promise<void>(resolve => { release = resolve; });
    await prior;
    const initial = state.status;
    try {
      return await callback({
        event: {
          updateMany: async () => { state.claims(); if (state.status !== "REGISTRATION") return { count: 0 }; state.status = "DRAWN"; return { count: 1 }; },
          update: async ({ data }: { data: { status: string } }) => { state.status = data.status; },
        },
        participant: { findMany: async () => state.participants.map(id => ({ id })), update: state.updates },
      });
    } catch (error) { state.status = initial; throw error; }
    finally { release(); }
  } },
}));
vi.mock("@/lib/server-event-config", () => ({ registrationDeadline: () => "2026-12-08T18:00:00-03:00" }));
vi.mock("@/lib/assignment-crypto", () => ({ encryptAssignment: (value: string) => `encrypted:${value}` }));

import { ensureDrawIfDue } from "@/lib/close-registration";
const due = Date.parse("2026-12-08T18:00:00-03:00");
describe("sorteio automatico", () => {
  beforeEach(() => { state.status = "REGISTRATION"; state.participants = ["a", "b", "c"]; state.queue = Promise.resolve(); vi.clearAllMocks(); state.updates.mockResolvedValue({}); });
  it("nao executa antes do prazo", async () => { await ensureDrawIfDue(() => due - 1); expect(state.claims).not.toHaveBeenCalled(); });
  it.each([due, due + 1])("sorteia no prazo ou depois: %s", async time => { await ensureDrawIfDue(() => time); expect(state.status).toBe("DRAWN"); expect(state.updates).toHaveBeenCalledTimes(3); });
  it("nao sorteia com menos de tres", async () => { state.participants = ["a", "b"]; await ensureDrawIfDue(() => due); expect(state.status).toBe("REGISTRATION"); expect(state.updates).not.toHaveBeenCalled(); });
  it("concorrencia e repeticao geram um unico conjunto de atribuicoes", async () => {
    await Promise.all(Array.from({ length: 10 }, () => ensureDrawIfDue(() => due)));
    await ensureDrawIfDue(() => due + 1000);
    expect(state.updates).toHaveBeenCalledTimes(3);
    expect(state.status).toBe("DRAWN");
  });
  it("falha na gravacao reverte o status e permite nova tentativa", async () => {
    state.updates.mockRejectedValueOnce(new Error("falha"));
    await expect(ensureDrawIfDue(() => due)).rejects.toThrow("falha");
    expect(state.status).toBe("REGISTRATION");
    await ensureDrawIfDue(() => due);
    expect(state.status).toBe("DRAWN");
  });
});
