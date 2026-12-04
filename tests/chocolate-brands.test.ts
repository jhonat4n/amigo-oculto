import { describe, expect, it } from "vitest";
import { renderToStaticMarkup } from "react-dom/server";
import { CHOCOLATE_BRANDS, chocolateBrandLabels, knownChocolateBrands } from "@/lib/chocolate-brands";
import { registerSchema, updateParticipantSchema } from "@/lib/validators";
import { revealRecipientSchema } from "@/lib/reveal-schema";

const profile = { name: "Ana Souza", avatar: "panda", categories: ["garoto"], likes: "", dislikes: "" };

describe("marcas de chocolate", () => {
  it("mantem oito chaves unicas", () => {
    expect(CHOCOLATE_BRANDS).toHaveLength(8);
    expect(new Set(CHOCOLATE_BRANDS.map(brand => brand.key)).size).toBe(8);
  });

  it.each(CHOCOLATE_BRANDS)("aceita $label no cadastro e na edicao", ({ key }) => {
    const data = { ...profile, categories: [key] };
    expect(registerSchema.safeParse({ ...data, pin: "123456", accessCode: "empresa" }).success).toBe(true);
    expect(updateParticipantSchema.safeParse(data).success).toBe(true);
  });

  it("rejeita chave desconhecida mesmo com gostos preenchidos", () => {
    const data = { ...profile, categories: ["Livros"], likes: "Ao leite" };
    expect(registerSchema.safeParse({ ...data, pin: "123456", accessCode: "empresa" }).success).toBe(false);
    expect(updateParticipantSchema.safeParse(data).success).toBe(false);
  });

  it("aceita dados antigos na revelacao e os ignora na exibicao", () => {
    expect(revealRecipientSchema.safeParse({ ...profile, categories: ["Livros", "garoto"] }).success).toBe(true);
    expect(chocolateBrandLabels(["Livros", "garoto"])).toBe("Garoto");
    expect(chocolateBrandLabels(["Games"])).toBe("");
    expect(knownChocolateBrands(["Games", "garoto"]).map(brand => brand.key)).toEqual(["garoto"]);
    expect(renderToStaticMarkup(chocolateBrandLabels(["Games", "garoto"]))).toBe("Garoto");
  });
});
