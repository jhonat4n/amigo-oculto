"use client";

import { createContext, useContext, type ReactNode } from "react";
import { DEFAULT_REGISTRATION_DEADLINE } from "@/lib/event-config";

// Timer DESATIVADO: o prazo de inscrição e o sorteio automático foram removidos.
// O módulo é mantido apenas por compatibilidade (contexto neutro, sem contagem regressiva,
// sem consulta periódica ao servidor e sem nenhum elemento visual).
const EventContext = createContext({ deadline: DEFAULT_REGISTRATION_DEADLINE, closed: false, drawn: false });
export const useEventTiming = () => useContext(EventContext);

export function EventTimer({ children }: { deadline?: string; serverNow?: number; children?: ReactNode }) {
  return <>{children}</>;
}
