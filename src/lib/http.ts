export function jsonError(message: string, status = 400) {
  return Response.json({ error: message }, { status });
}

export function noStoreJson<T>(body: T, status = 200) {
  return Response.json(body, { status, headers: { "Cache-Control": "no-store" } });
}

export function noStoreError(message: string, status = 400) {
  return noStoreJson({ error: message }, status);
}

export function logRouteError(route: string, error: unknown) {
  const name = error instanceof Error ? error.name : "UnknownError";
  const code = typeof error === "object" && error !== null && "code" in error && typeof error.code === "string" ? error.code : undefined;
  console.error("[api error]", { route, name, ...(code ? { code } : {}) });
}

export async function readJson(request: Request) {
  try {
    return await request.json();
  } catch {
    return null;
  }
}

export function getClientIp(request: Request) {
  return request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() || "local";
}

export function isSameOrigin(request: Request) {
  const origin = request.headers.get("origin");
  if (!origin) return false;
  const requestUrl = new URL(request.url);
  const forwardedProtocol = request.headers.get("x-forwarded-proto")?.split(",")[0]?.trim();
  const forwardedHost = request.headers.get("x-forwarded-host")?.split(",")[0]?.trim();
  const expectedOrigin = `${forwardedProtocol || requestUrl.protocol.replace(":", "")}://${forwardedHost || request.headers.get("host") || requestUrl.host}`;
  if (origin === expectedOrigin) return true;
  const configuredOrigin = process.env.NEXT_PUBLIC_APP_URL;
  if (!configuredOrigin) return false;
  try {
    return origin === new URL(configuredOrigin).origin;
  } catch {
    return false;
  }
}
