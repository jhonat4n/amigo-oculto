import { revealResponseSchema, type RevealResponse } from "@/lib/reveal-schema";

export type RevealErrorKind = "not-ready" | "server" | "http" | "parse" | "network";

export type RevealDecision =
  | { kind: "success"; data: RevealResponse }
  | { kind: "redirect" }
  | { kind: "error"; errorKind: RevealErrorKind; message: string };

const GENERIC_ERROR = "Não foi possível exibir seu amigo chocolate. Tente novamente.";

export function payloadKeys(payload: unknown): string[] {
  return payload !== null && typeof payload === "object" ? Object.keys(payload) : [];
}

export function resolveRevealResponse(status: number, payload: unknown): RevealDecision {
  if (status === 401) return { kind: "redirect" };
  if (status === 409 || status === 403) return { kind: "error", errorKind: "not-ready", message: "O sorteio ainda não foi liberado." };
  if (status >= 500) return { kind: "error", errorKind: "server", message: "O serviço está temporariamente indisponível. Tente novamente." };
  if (status < 200 || status >= 300) {
    const message = typeof payload === "object" && payload !== null && "error" in payload && typeof payload.error === "string" ? payload.error : "Não foi possível revelar agora.";
    return { kind: "error", errorKind: "http", message };
  }

  const parsed = revealResponseSchema.safeParse(payload);
  if (!parsed.success) return { kind: "error", errorKind: "parse", message: GENERIC_ERROR };
  return { kind: "success", data: parsed.data };
}

export type RevealScreenState = "pronto" | "carregando" | "resultado" | "erro";

export function getRevealScreenState(input: { loading: boolean; hasResult: boolean; errorKind?: RevealErrorKind }): RevealScreenState {
  if (input.hasResult) return "resultado";
  if (input.loading) return "carregando";
  if (input.errorKind) return "erro";
  return "pronto";
}
