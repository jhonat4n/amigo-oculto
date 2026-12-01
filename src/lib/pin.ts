import { randomInt } from "node:crypto";
import { PIN_LENGTH } from "./constants";

export function generatePin() {
  return randomInt(0, 10 ** PIN_LENGTH).toString().padStart(PIN_LENGTH, "0");
}
