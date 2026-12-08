"use client";
import { CalendarDays, Clock3, MapPin, Candy, TriangleAlert } from "lucide-react";
import { GIFT_VALUE_RANGE_LABEL } from "@/lib/constants";

export function EventInformation({ compact = false, home = false }: { compact?: boolean; home?: boolean }) {
  if (home) {
    const lines = [
      { icon: CalendarDays, label: "Inscrições", value: "Abertas. O prazo de encerramento será comunicado pelo organizador." },
      { icon: Clock3, label: "Sorteio", value: "A data será comunicada pelo organizador." },
      { icon: MapPin, label: "Troca de chocolates", value: "Data, horário e local serão comunicados pelo organizador." },
      { icon: Candy, label: "Valor do chocolate", value: `De ${GIFT_VALUE_RANGE_LABEL}.` },
      { icon: TriangleAlert, label: "Restrições alimentares", value: "Informe, por exemplo, intolerância à lactose no campo “Prefiro evitar”." },
    ];
    return <section className="event-information home-event-information" aria-label="Informações importantes"><h2>Informações importantes</h2><ul>{lines.map(({ icon: Icon, label, value }) => <li key={label}><Icon size={18} aria-hidden="true" /><div><strong>{label}</strong><p>{value}</p></div></li>)}</ul></section>;
  }
  return <section className={`event-information ${compact ? "event-information-compact" : ""}`} aria-label="Informações importantes">
    <h2><CalendarDays size={20} aria-hidden="true" /> Informações importantes</h2>
    <ul>
      <li><strong>Inscrições:</strong> abertas. O prazo de encerramento será comunicado pelo organizador.</li>
      <li><strong>Sorteio:</strong> a data de liberação será comunicada pelo organizador. Quando disponível, cada participante poderá realizar o seu sorteio no site.</li>
      <li><strong>Troca de chocolates:</strong> data, horário e local serão comunicados pelo organizador.</li>
      <li><strong>Valor do chocolate:</strong> de {GIFT_VALUE_RANGE_LABEL}.</li>
      <li><strong>Restrições alimentares:</strong> caso possua alguma restrição (por exemplo, intolerância à lactose ou alergias), informe-a no campo “Prefiro evitar”, na etapa de preferências.</li>
    </ul>
  </section>;
}
