import { Candy, Shuffle } from "lucide-react";

export const CHOCOLATE_BRANDS = [
  { key: "garoto", label: "Garoto", icon: Candy },
  { key: "cacau-show", label: "Cacau Show", icon: Candy },
  { key: "neugebauer", label: "Neugebauer", icon: Candy },
  { key: "ferrero-rocher", label: "Ferrero Rocher", icon: Candy },
  { key: "kinder", label: "Kinder", icon: Candy },
  { key: "qualquer-um", label: "Qualquer um", icon: Shuffle },
  { key: "nestle", label: "Nestlé", icon: Candy },
  { key: "outras-marcas", label: "Outras marcas", icon: Candy },
] as const;

export const CHOCOLATE_BRAND_KEYS = CHOCOLATE_BRANDS.map(brand => brand.key) as [typeof CHOCOLATE_BRANDS[number]["key"], ...typeof CHOCOLATE_BRANDS[number]["key"][]];

export function knownChocolateBrands(keys: readonly string[]) {
  return CHOCOLATE_BRANDS.filter(brand => keys.includes(brand.key));
}

export function chocolateBrandLabels(keys: readonly string[]) {
  if (keys.includes("qualquer-um")) return "Aceita qualquer marca";
  return knownChocolateBrands(keys).map(brand => brand.label).join(" · ");
}

export function normalizeChocolateBrands(keys: readonly string[]) {
  return keys.includes("qualquer-um") ? ["qualquer-um"] : [...keys];
}

export function editableChocolateBrands(keys: readonly string[]) {
  return normalizeChocolateBrands(knownChocolateBrands(keys).map(brand => brand.key));
}

export function toggleChocolateBrand(keys: readonly string[], key: string) {
  if (keys.includes(key)) return keys.filter(item => item !== key);
  return key === "qualquer-um" ? [key] : [...keys.filter(item => item !== "qualquer-um"), key];
}
