"use client";
import { CalendarDays, Clock3, MapPin, Candy, TriangleAlert } from "lucide-react";
import { CHOCOLATE_EXCHANGE, EVENT_LOCATION, formatEventDate, formatEventTime, formatEventDateTime } from "@/lib/event-config";
import { GIFT_VALUE_RANGE_LABEL } from "@/lib/constants";
import { useEventTiming } from "./EventTimer";

export function EventInformation({ compact = false, home = false }: { compact?: boolean; home?: boolean }) {
  const { deadline } = useEventTiming();
  if (home) {
    const lines = [
      { icon: CalendarDays, label: "Inscrições", value: `Até ${formatEventDateTime(deadline)}.` },
      { icon: Clock3, label: "Sorteio", value: "Liberado logo após o encerramento das inscrições." },
      { icon: MapPin, label: "Troca de chocolates", value: `${formatEventDateTime(CHOCOLATE_EXCHANGE)}, no ${EVENT_LOCATION}. Eventuais alterações serão comunicadas.` },
      { icon: Candy, label: "Valor do chocolate", value: `De ${GIFT_VALUE_RANGE_LABEL}.` },
      { icon: TriangleAlert, label: "Restrições alimentares", value: "Informe, por exemplo, intolerância à lactose no campo “Prefiro evitar”." },
    ];
    return <section className="event-information home-event-information" aria-label="Informações importantes"><h2>Informações importantes</h2><ul>{lines.map(({ icon: Icon, label, value }) => <li key={label}><Icon size={18} aria-hidden="true" /><div><strong>{label}</strong><p>{value}</p></div></li>)}</ul></section>;
  }
  return <section className={`event-information ${compact ? "event-information-compact" : ""}`} aria-label="Informações importantes">
    <h2><CalendarDays size={20} aria-hidden="true" /> Informações importantes</h2>
    <ul>
      <li><strong>Inscrições:</strong> até {formatEventDateTime(deadline)}.</li>
      <li><strong>Sorteio:</strong> será disponibilizado em {formatEventDate(deadline)}, logo após o encerramento das inscrições ({formatEventTime(deadline)}). A partir desse horário, cada participante poderá realizar o seu sorteio.</li>
      <li><strong>Troca de chocolates:</strong> prevista para {formatEventDateTime(CHOCOLATE_EXCHANGE)}, no {EVENT_LOCATION}. Eventuais alterações serão comunicadas previamente.</li>
      <li><strong>Valor do chocolate:</strong> de {GIFT_VALUE_RANGE_LABEL}.</li>
      <li><strong>Restrições alimentares:</strong> caso possua alguma restrição (por exemplo, intolerância à lactose ou alergias), informe-a no campo “Prefiro evitar”, na etapa de preferências.</li>
    </ul>
  </section>;
}
