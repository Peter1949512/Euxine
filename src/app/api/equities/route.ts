import { getEquities } from "@/lib/server/equities";

export async function GET() {
  return Response.json(await getEquities(), { headers: { "Cache-Control": "no-store" } });
}
