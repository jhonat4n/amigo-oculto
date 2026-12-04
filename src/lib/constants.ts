export const APP_NAME = "Amigo chocolate";
export const MIN_GIFT_VALUE = 10;
export const MAX_GIFT_VALUE = 30;
export const GIFT_VALUE_RANGE_LABEL = `R$ ${MIN_GIFT_VALUE} a R$ ${MAX_GIFT_VALUE}`;
export const PIN_LENGTH = 6;
export const EVENT_ID = 1;
export const SESSION_COOKIE = "amigo-oculto-session";
export const ADMIN_SESSION_COOKIE = "amigo-oculto-admin";
export const LOGIN_WINDOW_MS = 15 * 60 * 1000;
export const ACCOUNT_LOGIN_MAX_ATTEMPTS = 5;
export const IP_LOGIN_MAX_ATTEMPTS = 30;
export const AVATAR_KEYS = [
  "raposa",
  "panda",
  "coruja",
  "gato",
  "cachorro",
  "coelho",
  "pinguim",
  "leao",
  "coala",
  "sapo",
  "urso",
  "tigre",
] as const;

export type AvatarKey = (typeof AVATAR_KEYS)[number];
export { CHOCOLATE_BRAND_KEYS as CATEGORIES } from "./chocolate-brands";

export type Category = (typeof import("./chocolate-brands").CHOCOLATE_BRANDS)[number]["key"];
