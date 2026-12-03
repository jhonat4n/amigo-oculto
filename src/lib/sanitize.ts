export function normalizeName(value: string): string {
  return value
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLocaleLowerCase("pt-BR");
}

export function cleanText(value: string): string {
  return value.replace(/[<>]/g, "").replace(/\s+/g, " ").trim();
}
