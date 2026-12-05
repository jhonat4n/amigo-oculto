import { describe, expect, it } from "vitest";
import { registerSchema, updateParticipantSchema, toParticipantInput } from "@/lib/validators";
import { CHOCOLATE_TYPES, chocolateTypeLabels } from "@/lib/chocolate-types";
import { CHOCOLATE_BRANDS, chocolateBrandLabels, editableChocolateBrands, toggleChocolateBrand } from "@/lib/chocolate-brands";
import { revealResponseSchema } from "@/lib/reveal-schema";
import { registrationPayload, validateStep, fieldStep, type WizardData } from "@/components/forms/wizard/steps";

const base = { name: "Ana Souza", avatar: "raposa" as const, categories: [] as string[], chocolateTypes: [] as string[], likes: "", dislikes: "", pin: "123456", confirmPin: "123456", accessCode: "empresa" };
describe("preferencias de chocolate", () => {
  it("substitui Peccin na mesma posicao e mantem chaves unicas", () => {
    expect(CHOCOLATE_BRANDS[5].key).toBe("qualquer-um");
    expect(CHOCOLATE_BRANDS.some(brand => String(brand.key) === "peccin")).toBe(false);
    expect(new Set(CHOCOLATE_BRANDS.map(brand => brand.key)).size).toBe(CHOCOLATE_BRANDS.length);
  });
  it("Qualquer um e exclusivo no helper usado pelos dois formularios", () => {
    expect(toggleChocolateBrand(["garoto", "nestle"], "qualquer-um")).toEqual(["qualquer-um"]);
    expect(toggleChocolateBrand(["qualquer-um"], "garoto")).toEqual(["garoto"]);
    expect(toggleChocolateBrand(["qualquer-um"], "qualquer-um")).toEqual([]);
    expect(chocolateBrandLabels(["qualquer-um", "garoto"])).toBe("Aceita qualquer marca");
  });
  it("normaliza exclusividade no cadastro e edicao do servidor", () => {
    const data = { ...base, categories: ["garoto", "qualquer-um"] };
    expect(registerSchema.parse(data).categories).toEqual(["qualquer-um"]);
    expect(updateParticipantSchema.parse(data).categories).toEqual(["qualquer-um"]);
  });
  it.each(CHOCOLATE_TYPES)("aceita $label sem marca nem texto", type => {
    const data = { ...base, chocolateTypes: [type.key] };
    expect(registerSchema.safeParse(data).success).toBe(true);
    expect(updateParticipantSchema.safeParse(data).success).toBe(true);
    expect(validateStep(1, data)).toEqual({});
  });
  it("aceita todas as combinacoes sem duplicatas", () => {
    for (let mask = 1; mask < 8; mask++) {
      const chocolateTypes = CHOCOLATE_TYPES.filter((_, i) => mask & (1 << i)).map(type => type.key);
      expect(registerSchema.safeParse({ ...base, chocolateTypes }).success).toBe(true);
    }
    expect(chocolateTypeLabels(["ao-leite", "meio-amargo"])).toBe("Ao leite, Meio amargo");
  });
  it.each([["inexistente"], ["amargo", "amargo"]])("rejeita tipos desconhecidos/duplicados: %s", (...chocolateTypes) => {
    // it.each expands each row into arguments.
    const data = { ...base, categories: ["garoto"], chocolateTypes };
    expect(registerSchema.safeParse(data).success).toBe(false);
    expect(updateParticipantSchema.safeParse(data).success).toBe(false);
    expect(validateStep(1, data).chocolateTypes).toBeTruthy();
  });
  it("marca OU tipo OU texto, incluindo sanitizacao", () => {
    for (const choice of [{ categories: ["garoto"] }, { chocolateTypes: ["amargo"] }, { likes: "Trufado" }]) {
      expect(registerSchema.safeParse({ ...base, ...choice }).success).toBe(true);
    }
    const empty = registerSchema.safeParse({ ...base, likes: "   " });
    expect(empty.success).toBe(false);
    if (!empty.success) expect(empty.error.issues[0].message).toBe("Informe ao menos uma marca, um tipo de chocolate ou uma preferência.");
    expect(fieldStep("chocolateTypes")).toBe(1);
  });
  it("descarta marcas removidas antes de validar o perfil antigo", () => {
    expect(chocolateBrandLabels(["peccin"])).toBe("");
    const categories = editableChocolateBrands(["peccin", "harald", "garoto"]);
    expect(categories).toEqual(["garoto"]);
    expect(updateParticipantSchema.safeParse({ ...base, categories }).success).toBe(true);
    expect(updateParticipantSchema.safeParse({ ...base, categories: editableChocolateBrands(["peccin"]), likes: "Ao leite" }).success).toBe(true);
  });
  it("preserva payload, serializacao JSON e compatibilidade com participante sem tipos", () => {
    const data: WizardData = { ...base, chocolateTypes: ["amargo"] };
    expect(registrationPayload(data).chocolateTypes).toEqual(["amargo"]);
    expect(toParticipantInput(registerSchema.parse(data)).chocolateTypes).toBe('["amargo"]');
    const old = { revealed: true, recipient: { name: "Bruno", avatar: "panda", categories: ["peccin"], likes: "", dislikes: null }, minGiftValue: 10 };
    const parsed = revealResponseSchema.parse(old);
    expect(parsed.recipient.chocolateTypes).toEqual([]);
    expect(chocolateTypeLabels(parsed.recipient.chocolateTypes)).toBe("");
    expect(chocolateBrandLabels(parsed.recipient.categories)).toBe("");
    expect(revealResponseSchema.parse({ ...old, recipient: { ...old.recipient, chocolateTypes: ["ao-leite"] } }).recipient.chocolateTypes).toEqual(["ao-leite"]);
    expect(revealResponseSchema.safeParse({ ...old, recipient: { ...old.recipient, pinHash: "secret" } }).success).toBe(false);
  });
});
