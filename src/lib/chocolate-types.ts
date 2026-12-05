export const CHOCOLATE_TYPES = [
  { key: "ao-leite", label: "Ao leite", value: "Ao leite" },
  { key: "meio-amargo", label: "Meio amargo", value: "Meio amargo" },
  { key: "amargo", label: "Amargo", value: "Amargo" },
] as const;

export const CHOCOLATE_TYPE_KEYS = CHOCOLATE_TYPES.map(type => type.key) as [typeof CHOCOLATE_TYPES[number]["key"], ...typeof CHOCOLATE_TYPES[number]["key"][]];

export function chocolateTypeLabels(keys: readonly string[] = []) {
  return CHOCOLATE_TYPES.filter(type => keys.includes(type.key)).map(type => type.value).join(", ");
}
