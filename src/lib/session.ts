import { cookies } from "next/headers";
import { SignJWT, jwtVerify } from "jose";
import { ADMIN_SESSION_COOKIE, SESSION_COOKIE } from "./constants";
import { env } from "./env";

export type ParticipantSession = { kind: "participant"; participantId: string };
export type AdminSession = { kind: "admin" };
export type SessionPayload = ParticipantSession | AdminSession;

function getSecret() {
  return new TextEncoder().encode(env.SESSION_SECRET);
}

async function createToken(payload: SessionPayload, expiration: "7d" | "8h") {
  return new SignJWT(payload)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(expiration)
    .sign(getSecret());
}

async function readToken(name: string): Promise<SessionPayload | null> {
  const value = (await cookies()).get(name)?.value;
  if (!value) return null;
  try {
    const { payload } = await jwtVerify(value, getSecret());
    if (payload.kind === "admin") return { kind: "admin" };
    if (payload.kind === "participant" && typeof payload.participantId === "string") {
      return { kind: "participant", participantId: payload.participantId };
    }
  } catch {
    return null;
  }
  return null;
}

const participantCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: 60 * 60 * 24 * 7,
};

const adminCookieOptions = { ...participantCookieOptions, maxAge: 60 * 60 * 8 };

export async function setParticipantSession(participantId: string) {
  (await cookies()).set(SESSION_COOKIE, await createToken({ kind: "participant", participantId }, "7d"), participantCookieOptions);
}

export async function setAdminSession() {
  (await cookies()).set(ADMIN_SESSION_COOKIE, await createToken({ kind: "admin" }, "8h"), adminCookieOptions);
}

export async function getParticipantSession() {
  const session = await readToken(SESSION_COOKIE);
  return session?.kind === "participant" ? session : null;
}

export async function getAdminSession() {
  const session = await readToken(ADMIN_SESSION_COOKIE);
  return session?.kind === "admin" ? session : null;
}

export async function clearSessions() {
  const store = await cookies();
  store.delete(SESSION_COOKIE);
  store.delete(ADMIN_SESSION_COOKIE);
}
