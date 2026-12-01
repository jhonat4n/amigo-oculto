import { db, getEvent } from "@/lib/db";

export async function GET() {
  const [event, participantCount] = await Promise.all([
    getEvent(),
    db.participant.count(),
  ]);
  return Response.json({ status: event.status, name: event.name, participantCount, minGiftValue: event.minGiftValue }, { headers: { "Cache-Control": "no-store" } });
}
