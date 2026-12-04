"use client";

import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { TimerDisplay } from "./TimerDisplay";
import { useRouter } from "next/navigation";
import { countdown, DEFAULT_REGISTRATION_DEADLINE, now, registrationClosed, serverClockOffset } from "@/lib/event-config";

const EventContext = createContext({ deadline: DEFAULT_REGISTRATION_DEADLINE, closed: false, drawn: false });
export const useEventTiming = () => useContext(EventContext);

export function EventTimer({ deadline: initialDeadline = DEFAULT_REGISTRATION_DEADLINE, serverNow, children }: { deadline?: string; serverNow?: number; children?: ReactNode }) {
  const router = useRouter();
  const [deadline, setDeadline] = useState(initialDeadline);
  const [time, setTime] = useState<number | null>(serverNow ?? null);
  const [drawn, setDrawn] = useState(false);
  const offset = useRef(0);
  const closed = time !== null && registrationClosed(deadline, () => time);
  useEffect(() => {
    offset.current = serverNow === undefined ? 0 : serverClockOffset(serverNow, now());
    const tick = () => setTime(now() + offset.current);
    tick();
    const interval = setInterval(tick, 1000);
    return () => clearInterval(interval);
  }, [serverNow]);
  useEffect(() => {
    let cancelled = false;
    const controller = new AbortController();
    let timeout: ReturnType<typeof setTimeout>;
    const started = now();
    if (closed) router.refresh();
    async function poll() {
      try {
        const response = await fetch("/api/status", { cache: "no-store", signal: controller.signal });
        if (response.ok) {
          const data = await response.json();
          if (cancelled) return;
          if (typeof data.deadline === "string") setDeadline(data.deadline);
          if (serverNow === undefined && typeof data.serverNow === "number") {
            offset.current = serverClockOffset(data.serverNow, now());
            setTime(data.serverNow);
          }
          setDrawn(data.status === "DRAWN");
          if (data.status === "DRAWN" && closed) { router.refresh(); return; }
        }
      } catch { /* Mantém o aviso visível mesmo sem conexão. */ }
      if (!cancelled && (!closed || now() - started < 30000)) timeout = setTimeout(() => void poll(), closed ? 2000 : 10000);
    }
    void poll();
    const stop = closed ? setTimeout(() => controller.abort(), 30000) : undefined;
    return () => { cancelled = true; controller.abort(); clearTimeout(timeout); clearTimeout(stop); };
  }, [closed, router, serverNow]);
  const parts = time === null ? null : countdown(deadline, () => time);
  return <EventContext.Provider value={{ deadline, closed: closed || drawn, drawn }}>
    <TimerDisplay deadline={deadline} parts={parts} closed={closed} drawn={drawn} />
    {children}
  </EventContext.Provider>;
}
