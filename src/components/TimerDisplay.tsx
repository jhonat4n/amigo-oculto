"use client";
import { Clock3 } from "lucide-react";
import { formatEventDateTime, type countdown } from "@/lib/event-config";

export function TimerDisplay({ deadline, parts, closed, drawn }: { deadline: string; parts: ReturnType<typeof countdown> | null; closed: boolean; drawn: boolean }) {
  const compact = parts ? `${parts.days}d ${String(parts.hours).padStart(2, "0")}h ${String(parts.minutes).padStart(2, "0")}m` : "--d --h --m";
  const full = `${compact} ${parts ? String(parts.seconds).padStart(2, "0") : "--"}s`;
  const label = drawn ? "Sorteio disponível" : closed ? "Inscrições encerradas" : "Inscrições encerram em";
  const accessible = closed || drawn ? label : `${full}. Prazo: ${formatEventDateTime(deadline)}.`;
  return <aside className="timer-display" aria-label="Prazo de inscrição">
    <button type="button" className="timer-pill-target" popoverTarget="event-timer-details" aria-label={`Ver prazo completo. ${accessible}`}><span className="timer-pill" role="timer" aria-live="off" aria-label={accessible}><Clock3 size={16} aria-hidden="true" />{closed || drawn ? label : compact}</span></button>
    <div id="event-timer-details" className="timer-popover" popover="auto"><strong>{label}</strong><div role="timer" aria-live="off" aria-label={accessible}>{!closed && !drawn && full}</div><p>Prazo: {formatEventDateTime(deadline)}</p></div>
  </aside>;
}
