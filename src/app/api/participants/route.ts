import bcrypt from "bcryptjs";
import { timingSafeEqual } from "node:crypto";
import { db, getEvent } from "@/lib/db";
import { jsonError, readJson } from "@/lib/http";
import { registerSchema, toParticipantInput } from "@/lib/validators";
import { setParticipantSession } from "@/lib/session";
import { MIN_GIFT_VALUE } from "@/lib/constants";
import { env } from "@/lib/env";
import { isSameOrigin } from "@/lib/http";

export async function POST(request: Request) {
  if (!isSameOrigin(request)) return jsonError("Origem da requisição inválida.", 403);
  const event = await getEvent();
  if (event.status !== "REGISTRATION") return jsonError("As inscrições já foram encerradas.", 409);

  const parsed = registerSchema.safeParse(await readJson(request));
  if (!parsed.success) return jsonError(parsed.error.issues[0]?.message || "Dados inválidos.");
  const configuredCode = env.ACCESS_CODE;
  const submittedCode = Buffer.from(parsed.data.accessCode);
  const expectedCode = Buffer.from(configuredCode);
  if (!configuredCode || submittedCode.length !== expectedCode.length || !timingSafeEqual(submittedCode, expectedCode)) {
    return jsonError("Código da empresa inválido.", 403);
  }

  try {
    const participant = await db.participant.create({
      data: { ...toParticipantInput(parsed.data), pinHash: await bcrypt.hash(parsed.data.pin, 12) },
    });
    await setParticipantSession(participant.id);
    return Response.json({ participant: { name: participant.name }, minGiftValue: MIN_GIFT_VALUE }, { status: 201 });
  } catch (error) {
    if (error instanceof Error && "code" in error && error.code === "P2002") {
      return jsonError("Este nome já está cadastrado.", 409);
    }
    return jsonError("Não foi possível concluir o cadastro.", 500);
  }
}
