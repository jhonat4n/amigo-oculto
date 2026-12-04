import { Candy } from "lucide-react";

export const CHOCOLATE_BRANDS = [
  { key: "garoto", label: "Garoto", icon: Candy },
  { key: "cacau-show", label: "Cacau Show", icon: Candy },
  { key: "neugebauer", label: "Neugebauer", icon: Candy },
  { key: "harald", label: "Harald", icon: Candy },
  { key: "mavalerio", label: "Mavalério", icon: Candy },
  { key: "peccin", label: "Peccin", icon: Candy },
  { key: "dori", label: "Dori", icon: Candy },
  { key: "outras-marcas", label: "Outras marcas", icon: Candy },
] as const;

export const CHOCOLATE_BRAND_KEYS = CHOCOLATE_BRANDS.map(brand => brand.key) as [typeof CHOCOLATE_BRANDS[number]["key"], ...typeof CHOCOLATE_BRANDS[number]["key"][]];

export function knownChocolateBrands(keys: readonly string[]) {
  return CHOCOLATE_BRANDS.filter(brand => keys.includes(brand.key));
}

export function chocolateBrandLabels(keys: readonly string[]) {
  return knownChocolateBrands(keys).map(brand => brand.label).join(" · ");
}
