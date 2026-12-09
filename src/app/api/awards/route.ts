import { getAwards } from "@/lib/server/intelligence";

export async function GET() {
  return Response.json(await getAwards(), { headers: { "Cache-Control": "no-store" } });
}
