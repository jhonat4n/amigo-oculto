import { createCipheriv, createDecipheriv, randomBytes } from "node:crypto";
import { env } from "./env";

function getKey() {
  return Buffer.from(env.ASSIGNMENT_KEY, "base64");
}

export function encryptAssignment(participantId: string) {
  const iv = randomBytes(12);
  const cipher = createCipheriv("aes-256-gcm", getKey(), iv);
  const ciphertext = Buffer.concat([cipher.update(participantId, "utf8"), cipher.final()]);
  return [iv, cipher.getAuthTag(), ciphertext].map((value) => value.toString("base64")).join(".");
}

export function decryptAssignment(value: string) {
  const [ivEncoded, tagEncoded, ciphertextEncoded] = value.split(".");
  if (!ivEncoded || !tagEncoded || !ciphertextEncoded) throw new Error("Atribuição inválida.");
  const decipher = createDecipheriv("aes-256-gcm", getKey(), Buffer.from(ivEncoded, "base64"));
  decipher.setAuthTag(Buffer.from(tagEncoded, "base64"));
  return Buffer.concat([decipher.update(Buffer.from(ciphertextEncoded, "base64")), decipher.final()]).toString("utf8");
}
