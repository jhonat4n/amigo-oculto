import { describe, expect, it, vi } from "vitest";
vi.hoisted(() => Object.assign(process.env, {
  DATABASE_URL: "postgresql://user:password@localhost:5432/test",
  DIRECT_URL: "postgresql://user:password@localhost:5432/test",
  SESSION_SECRET: "test-session-secret-with-at-least-32-chars",
  ASSIGNMENT_KEY: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  ADMIN_PASSWORD: "test-admin-password", ACCESS_CODE: "test-company-code",
}));
import { countdown, DEFAULT_REGISTRATION_DEADLINE as deadline, formatEventDateTime, registrationClosed, serverClockOffset } from "@/lib/event-config";
import { registrationDeadline } from "@/lib/server-event-config";
import { env, validateEnv } from "@/lib/env";

describe("relogio do evento", () => {
  const end = Date.parse(deadline);
  it("fecha exatamente no prazo", () => {
    expect(registrationClosed(deadline, () => end - 1)).toBe(false);
    expect(registrationClosed(deadline, () => end)).toBe(true);
    expect(registrationClosed(deadline, () => end + 1)).toBe(true);
  });
  it("formata no fuso de Sao Paulo independentemente do fuso do host", () => {
    expect(formatEventDateTime(deadline)).toBe("08/12/2026, às 18h00");
    expect(formatEventDateTime("2026-12-08T21:00:00+00:00")).toBe("08/12/2026, às 18h00");
  });
  it("decompoe dias, horas, minutos e segundos e limita a zero", () => {
    expect(countdown(deadline, () => end - 93784000)).toEqual({ days: 1, hours: 2, minutes: 3, seconds: 4 });
    expect(countdown(deadline, () => end + 1000)).toEqual({ days: 0, hours: 0, minutes: 0, seconds: 0 });
  });
  it("corrige relogios adiantados e atrasados", () => {
    for (const skew of [-600000, 600000]) {
      const server = end - 60000;
      const client = server + skew;
      expect(countdown(deadline, () => client, serverClockOffset(server, client)).minutes).toBe(1);
    }
  });
  it("valida override com offset e rejeita data sem offset ou invalida", () => {
    expect(validateEnv({ ...process.env, REGISTRATION_DEADLINE: "2026-12-09T18:00:00-03:00" }).REGISTRATION_DEADLINE).toBe("2026-12-09T18:00:00-03:00");
    const previous = env.REGISTRATION_DEADLINE;
    env.REGISTRATION_DEADLINE = "2026-12-09T18:00:00-03:00";
    try { expect(registrationDeadline()).toBe(env.REGISTRATION_DEADLINE); } finally { env.REGISTRATION_DEADLINE = previous; }
    for (const value of ["invalida", "2026-12-09T18:00:00", "2026-02-30T18:00:00-03:00", "2026-12-08T18:00:00+99:99"]) {
      expect(() => validateEnv({ ...process.env, REGISTRATION_DEADLINE: value })).toThrow(/REGISTRATION_DEADLINE/);
    }
  });
});
