import type { ReactNode } from "react";

export function Badge({ children, icon, className = "" }: { children: ReactNode; icon?: ReactNode; className?: string }) {
  return <div className={`ui-badge ${className}`} role="note">{icon}{children}</div>;
}
