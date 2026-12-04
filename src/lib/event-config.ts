export type Clock = () => number;
export const now: Clock = () => Date.now();
export const EVENT_TIME_ZONE = "America/Sao_Paulo";
export const DEFAULT_REGISTRATION_DEADLINE = "2026-12-08T18:00:00-03:00";
export const CHOCOLATE_EXCHANGE = "2026-12-10T15:00:00-03:00";
export const EVENT_LOCATION = "7º andar";

export function formatEventDate(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: EVENT_TIME_ZONE, day: "2-digit", month: "2-digit", year: "numeric" }).format(new Date(iso));
}
export function formatEventTime(iso: string) {
  return new Intl.DateTimeFormat("pt-BR", { timeZone: EVENT_TIME_ZONE, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)).replace(":", "h");
}
export function formatEventDateTime(iso: string) { return `${formatEventDate(iso)}, às ${formatEventTime(iso)}`; }
export function registrationClosed(deadline: string, clock: Clock = now) { return clock() >= Date.parse(deadline); }
export function registrationClosedMessage(deadline: string) { return `As inscrições foram encerradas em ${formatEventDateTime(deadline)}.`; }
export function serverClockOffset(serverNow: number, clientNow: number) { return serverNow - clientNow; }
export function countdown(deadline: string, clock: Clock = now, offset = 0) {
  const total = Math.max(0, Math.ceil((Date.parse(deadline) - clock() - offset) / 1000));
  return { days: Math.floor(total / 86400), hours: Math.floor(total / 3600) % 24, minutes: Math.floor(total / 60) % 60, seconds: total % 60 };
}
