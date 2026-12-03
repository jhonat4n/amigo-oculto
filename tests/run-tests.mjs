import assert from "node:assert/strict";
import { createJiti } from "jiti";

const jiti = createJiti(import.meta.url);
Object.assign(process.env, {
  DATABASE_URL: "postgresql://user:password@localhost:5432/test",
  DIRECT_URL: "postgresql://user:password@localhost:5432/test",
  SESSION_SECRET: "test-session-secret-with-at-least-32-chars",
  ASSIGNMENT_KEY: "AAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAAA=",
  ADMIN_PASSWORD: "test-admin-password",
  ACCESS_CODE: "test-company-code",
});
const { createAssignments } = jiti("../src/lib/draw/sattolo.ts");
const { registerSchema, loginSchema } = jiti("../src/lib/validators.ts");
const { normalizeName } = jiti("../src/lib/sanitize.ts");
const { encryptAssignment, decryptAssignment } = jiti("../src/lib/assignment-crypto.ts");
const { PIN_LENGTH } = jiti("../src/lib/constants.ts");
const { resolveParticipantSessionRedirect, resolveRoute } = jiti("../src/lib/routes.ts");
const { generatePin } = jiti("../src/lib/pin.ts");
const { validateEnv } = jiti("../src/lib/env.ts");

for (const size of [3, 4, 5, 10, 25, 50]) {
  for (let run = 0; run < 100; run += 1) {
    const ids = Array.from({ length: size }, (_, index) => index);
    const assignments = createAssignments(ids);
    const recipients = new Map(assignments.map(({ giver, recipient }) => [giver, recipient]));
    assert.equal(new Set(assignments.map(({ giver }) => giver)).size, size);
    assert.equal(new Set(assignments.map(({ recipient }) => recipient)).size, size);
    for (const [giver, recipient] of recipients) assert.notEqual(giver, recipient);
    const visited = new Set(); let current = 0;
    for (let step = 0; step < size; step += 1) { visited.add(current); current = recipients.get(current); }
    assert.equal(visited.size, size); assert.equal(current, 0);
  }
}

const valid = { name: "Ana Souza", categories: ["Livros"], likes: "Romances", dislikes: "", pin: "123456", accessCode: "empresa" };
assert.equal(PIN_LENGTH, 6);
assert.equal(validateEnv().ADMIN_PASSWORD, "test-admin-password");
assert.throws(() => validateEnv({ ...process.env, ADMIN_PASSWORD: "short" }), /ADMIN_PASSWORD/);
assert.equal(registerSchema.safeParse(valid).success, true);
assert.equal(registerSchema.safeParse({ ...valid, avatar: "dragao" }).success, false);
assert.equal(registerSchema.safeParse({ ...valid, categories: [], likes: "Café" }).success, true);
assert.equal(registerSchema.safeParse({ ...valid, categories: [], likes: "" }).success, false);
assert.equal(registerSchema.safeParse({ ...valid, pin: "12ab" }).success, false);
for (const pin of ["1234", "12345", "1234567", "12ab56"]) {
  assert.equal(registerSchema.safeParse({ ...valid, pin }).success, false);
  assert.equal(loginSchema.safeParse({ name: valid.name, pin }).success, false);
}
assert.equal(loginSchema.safeParse({ name: valid.name, pin: valid.pin }).success, true);
for (let run = 0; run < 100; run += 1) {
  const pin = generatePin();
  assert.match(pin, /^\d{6}$/);
  assert.equal(loginSchema.safeParse({ name: valid.name, pin }).success, true);
}
assert.equal(normalizeName(" ÁNA SOUZA "), normalizeName("ana souza"));
assert.equal(registerSchema.safeParse({ ...valid, name: "a".repeat(61) }).success, false);
assert.equal(registerSchema.safeParse({ ...valid, likes: "a".repeat(301) }).success, false);
assert.equal(decryptAssignment(encryptAssignment("participant-b")), "participant-b");
assert.equal(resolveRoute("/sorteio", false, false), "/entrar");
assert.equal(resolveRoute("/admin", false, false), "/admin/login");
assert.equal(resolveRoute("/admin", true, false), "/admin/login");
assert.equal(resolveRoute("/", true, false), null);
assert.equal(resolveRoute("/admin/login", true, true), "/admin");
assert.equal(resolveRoute("/admin/login", true, false), null);
assert.equal(resolveParticipantSessionRedirect(true, false), "/api/auth/logout");
assert.equal(resolveParticipantSessionRedirect(false, false), null);
console.log("All tests passed");
