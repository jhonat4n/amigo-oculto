"use client";
import { CHOCOLATE_TYPES } from "@/lib/chocolate-types";
import { Chip } from "@/components/ui/Chip";

export function ChocolateTypeChips({ value, onChange, id, describedBy, invalid }: { value: string[]; onChange: (keys: string[]) => void; id?: string; describedBy?: string; invalid?: boolean }) {
  return <fieldset id={id} tabIndex={-1} aria-describedby={describedBy} aria-invalid={invalid}>
    <legend>Gosto de</legend>
    <div className="chocolate-type-chips">{CHOCOLATE_TYPES.map(type => <Chip key={type.key} selected={value.includes(type.key)} onClick={() => onChange(value.includes(type.key) ? value.filter(key => key !== type.key) : [...value, type.key])}>{type.label}</Chip>)}</div>
  </fieldset>;
}
