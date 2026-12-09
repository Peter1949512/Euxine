import { getLaunches } from "@/lib/server/intelligence";

export async function GET() {
  return Response.json(await getLaunches(), { headers: { "Cache-Control": "no-store" } });
}
