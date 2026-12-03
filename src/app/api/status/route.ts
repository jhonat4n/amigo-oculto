import { db, getEvent } from "@/lib/db";
import { logRouteError, noStoreError } from "@/lib/http";

export async function GET() {
  try {
    const [event, participantCount] = await Promise.all([getEvent(), db.participant.count()]);
    return Response.json({ status: event.status, participantCount, minGiftValue: event.minGiftValue }, { headers: { "Cache-Control": "no-store" } });
  } catch (error) {
    logRouteError("/api/status", error);
    return noStoreError("Não foi possível consultar o status agora.", 500);
  }
}
