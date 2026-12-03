"use client";

import type { ButtonHTMLAttributes, ReactNode } from "react";

export function Chip({ selected = false, icon, children, className = "", ...props }: ButtonHTMLAttributes<HTMLButtonElement> & { selected?: boolean; icon?: ReactNode; children: ReactNode }) {
  return <button {...props} type={props.type ?? "button"} className={`ui-chip ${selected ? "ui-chip-selected" : ""} ${className}`} aria-pressed={selected}>{icon}{children}</button>;
}
