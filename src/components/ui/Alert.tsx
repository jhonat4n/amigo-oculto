import type { ReactNode } from "react";

export function Alert({ children, tone = "error", className = "" }: { children: ReactNode; tone?: "error" | "success" | "info"; className?: string }) {
  return <div className={`ui-alert ui-alert-${tone} ${className}`} role={tone === "error" ? "alert" : "status"}>{children}</div>;
}
