import { db } from "./db";
import { ACCOUNT_LOGIN_MAX_ATTEMPTS, IP_LOGIN_MAX_ATTEMPTS, LOGIN_WINDOW_MS } from "./constants";

type LoginKeys = { nameKey: string; ip: string };

export async function isLoginBlocked({ nameKey, ip }: LoginKeys) {
  const since = new Date(Date.now() - LOGIN_WINDOW_MS);
  const [accountAttempts, ipAttempts] = await Promise.all([
    db.loginAttempt.count({ where: { nameKey, createdAt: { gte: since } } }),
    db.loginAttempt.count({ where: { ip, createdAt: { gte: since } } }),
  ]);
  return accountAttempts >= ACCOUNT_LOGIN_MAX_ATTEMPTS || ipAttempts >= IP_LOGIN_MAX_ATTEMPTS;
}

export async function recordFailedLogin({ nameKey, ip }: LoginKeys) {
  await db.loginAttempt.create({ data: { nameKey, ip } });
}

export async function clearLoginAttempts({ nameKey, ip }: LoginKeys) {
  await db.loginAttempt.deleteMany({ where: { OR: [{ nameKey }, { ip }] } });
}
