export function displayName(value: string) {
  return value
    .trim()
    .split(/\s+/)
    .map((part) => part ? `${part.charAt(0).toLocaleUpperCase("pt-BR")}${part.slice(1).toLocaleLowerCase("pt-BR")}` : part)
    .join(" ");
}
