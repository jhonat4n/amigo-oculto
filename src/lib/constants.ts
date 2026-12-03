export const MIN_GIFT_VALUE = 20;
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
export const CATEGORIES = [
  "Livros",
  "Café e chás",
  "Doces e chocolates",
  "Games",
  "Tecnologia",
  "Decoração",
  "Beleza e cuidados",
  "Papelaria",
  "Plantas",
  "Moda e acessórios",
  "Esportes",
  "Casa e cozinha",
  "Outros",
] as const;

export type Category = (typeof CATEGORIES)[number];
