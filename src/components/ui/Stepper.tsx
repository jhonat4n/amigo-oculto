import type { ReactNode } from "react";

export function Stepper({ steps }: { steps: Array<{ title: string; description: string; icon: ReactNode }> }) {
  return <ol className="stepper" aria-label="Como funciona o sorteio">{steps.map((step, index) => <li className="stepper-item" key={step.title}><span className="stepper-icon">{step.icon}</span><span><strong>{index + 1}. {step.title}</strong><small>{step.description}</small></span></li>)}</ol>;
}
