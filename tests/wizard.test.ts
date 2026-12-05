import { readFileSync } from "node:fs";
import { describe, expect, it } from "vitest";
import ts from "typescript";
import { STEP_LABELS, errorDestination, fieldStep, nextStep, previousStep, registrationPayload, validateStep, type Step, type WizardData } from "@/components/forms/wizard/steps";
import { PIN_LENGTH } from "@/lib/constants";
import { registerSchema } from "@/lib/validators";

const valid: WizardData = { name: "Ana Souza", avatar: "raposa", categories: ["garoto"], chocolateTypes: [], likes: "Romances", dislikes: "", accessCode: "empresa", pin: "1".repeat(PIN_LENGTH), confirmPin: "1".repeat(PIN_LENGTH) };

describe("wizard de cadastro", () => {
  it("combina nome e avatar no Perfil e preserva as quatro etapas", () => {
    expect(STEP_LABELS).toEqual(["Perfil", "Gostos", "Acesso", "Revisão"]);
    const invalid = { ...valid, name: "", avatar: "dragao" as WizardData["avatar"] };
    expect(Object.keys(validateStep(0, invalid))).toEqual(["name", "avatar"]);
    expect(nextStep(0, { ...valid, avatar: invalid.avatar })).toBe(0);
    expect(validateStep(3, invalid).avatar).toBeTruthy();
  });
  it.each([0, 1, 2, 3] as Step[])("aceita o passo válido %i", step => {
    expect(validateStep(step, valid)).toEqual({});
    expect(nextStep(step, valid)).toBe(Math.min(3, step + 1));
  });
  it("não exige os campos de etapas futuras", () => {
    expect(nextStep(0, { ...valid, categories: [], likes: "", accessCode: "", pin: "", confirmPin: "" })).toBe(1);
  });
  it("bloqueia nome vazio e muito longo com as regras compartilhadas", () => {
    for (const name of ["", "a", "a".repeat(61)]) {
      const data = { ...valid, name };
      expect(nextStep(0, data)).toBe(0);
      const parsed = registerSchema.safeParse(data);
      expect(parsed.success).toBe(false);
      if (!parsed.success) expect(validateStep(0, data).name).toBe(parsed.error.issues[0].message);
    }
  });
  it("mantém a regra marca OU texto, inclusive sanitização de texto", () => {
    expect(validateStep(1, { ...valid, categories: [], likes: "" }).categories).toBeTruthy();
    expect(nextStep(1, { ...valid, categories: [], likes: "   " })).toBe(1);
    expect(validateStep(1, { ...valid, categories: [], likes: "Café" })).toEqual({});
    expect(validateStep(1, { ...valid, likes: "" })).toEqual({});
    expect(validateStep(1, { ...valid, categories: [], likes: "", dislikes: "Chocolate" }).categories).toBeTruthy();
  });
  it("limita textos e mantém os erros junto ao campo", () => {
    expect(validateStep(1, { ...valid, likes: "a".repeat(301), dislikes: "a".repeat(301) })).toEqual({ likes: "Use no máximo 300 caracteres.", dislikes: "Use no máximo 300 caracteres." });
  });
  it("bloqueia código vazio, PIN inválido e confirmação divergente", () => {
    const data = { ...valid, accessCode: "", pin: "12ab", confirmPin: "654321" };
    expect(nextStep(2, data)).toBe(2);
    expect(Object.keys(validateStep(2, data))).toEqual(["pin", "accessCode", "confirmPin"]);
    expect(validateStep(2, { ...valid, confirmPin: "000000" }).confirmPin).toMatch(/não coincidem/);
    expect(validateStep(3, { ...valid, confirmPin: "" }).confirmPin).toBeTruthy();
  });
  it("voltar e avançar não modificam nem descartam dados", () => {
    const data = Object.freeze({ ...valid, categories: Object.freeze([...valid.categories]) as unknown as string[] });
    const before = structuredClone(data);
    for (const step of [1, 2, 3] as Step[]) {
      expect(nextStep(previousStep(step), data)).toBe(step);
      expect(data).toEqual(before);
    }
    expect(previousStep(0)).toBe(0);
  });
  it.each([
    ["Este nome já está cadastrado.", 0, "name"],
    ["Código da empresa inválido.", 2, "accessCode"],
    ["Código de acesso inválido.", 2, "accessCode"],
    [`O PIN deve ter ${PIN_LENGTH} dígitos.`, 2, "pin"],
    ["As inscrições já foram encerradas.", 3, undefined],
    ["Não foi possível conectar ao servidor.", 3, undefined],
  ])("mapeia %s", (message, step, field) => {
    expect(errorDestination(message as string)).toEqual(field ? { step, field } : { step });
  });
  it("identifica a etapa de todos os campos na revisão", () => {
    expect(fieldStep("name")).toBe(0);
    expect(fieldStep("avatar")).toBe(0);
    expect(fieldStep("dislikes")).toBe(1);
    expect(fieldStep("confirmPin")).toBe(2);
  });
  it("envia apenas o contrato original, sem confirmação de PIN", () => {
    const payload = registrationPayload(valid);
    expect(Object.keys(payload).sort()).toEqual(["name", "avatar", "categories", "chocolateTypes", "likes", "dislikes", "pin", "accessCode"].sort());
    expect(payload).not.toHaveProperty("confirmPin");
    expect(registerSchema.safeParse(payload).success).toBe(true);
  });
});

describe("auditoria de handlers e privacidade", () => {
  const paths = ["src/components/forms/wizard/RegistrationWizard.tsx", "src/components/forms/ParticipantForm.tsx", "src/components/HomeClient.tsx", "src/components/EntrarClient.tsx", "src/components/draw/DrawClient.tsx"];
  it.each(paths)("handlers de %s chamam as funções", path => {
    const source = ts.createSourceFile(path, readFileSync(path, "utf8"), ts.ScriptTarget.Latest, true, ts.ScriptKind.TSX);
    let checked = 0;
    function visit(node: ts.Node) {
      if (ts.isJsxAttribute(node) && ["onClick", "onSubmit", "onChange"].includes(node.name.getText(source))) {
        checked++;
        expect(node.initializer && ts.isJsxExpression(node.initializer)).toBeTruthy();
        if (node.initializer && ts.isJsxExpression(node.initializer)) {
          const expression = node.initializer.expression;
          // Direct callback references are invoked by React; arrow bodies must invoke work.
          if (expression && ts.isArrowFunction(expression)) {
            let calls = 0;
            function count(child: ts.Node) { if (ts.isCallExpression(child)) calls++; ts.forEachChild(child, count); }
            count(expression.body);
            expect(calls).toBeGreaterThan(0);
          }
        }
      }
      ts.forEachChild(node, visit);
    }
    visit(source);
    if (path.includes("Wizard") || path.includes("ParticipantForm")) expect(checked).toBeGreaterThan(0);
  });
  it("não persiste dados sensíveis nem acrescenta scripts externos", () => {
    for (const path of [paths[0], "src/components/forms/wizard/steps.ts"]) {
      const source = readFileSync(path, "utf8");
      expect(source).not.toMatch(/localStorage|sessionStorage|document\.cookie|URLSearchParams|history\.(pushState|replaceState)/);
      expect(source).not.toMatch(/<script|dangerouslySetInnerHTML|https?:\/\//);
    }
  });
});
