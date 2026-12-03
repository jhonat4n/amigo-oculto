import { NextResponse } from "next/server";
import { expireParticipantCookie } from "@/lib/session";
import { isSameOrigin, jsonError } from "@/lib/http";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  const response = NextResponse.json({ ok: true }, { headers: { "Cache-Control": "no-store" } });
  return expireParticipantCookie(response);
}

export async function GET(request: Request) {
  const response = NextResponse.redirect(new URL("/entrar?erro=sessao-expirada", request.url));
  return expireParticipantCookie(response);
}
