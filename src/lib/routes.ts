export function resolveRoute(path: string, hasParticipantSession: boolean, hasAdminSession: boolean) {
  if (path === "/sorteio" && !hasParticipantSession) return "/entrar";
  if (path === "/admin" && !hasAdminSession) return "/admin/login";
  if (path === "/admin/login" && hasAdminSession) return "/admin";
  return null;
}

export function resolveParticipantSessionRedirect(hasCookie: boolean, hasParticipant: boolean) {
  return hasCookie && !hasParticipant ? "/api/auth/logout" : null;
}
