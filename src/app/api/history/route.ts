import { HISTORY_RANGES, WATCHLIST } from "@/lib/domain";
import { getHistory } from "@/lib/server/equities";

export async function GET(request: Request) {
  const params = new URL(request.url).searchParams;
  const symbol = WATCHLIST.find((item) => item.symbol === params.get("symbol")?.toUpperCase())?.symbol;
  const range = HISTORY_RANGES.find((item) => item === (params.get("range")?.toUpperCase() ?? "3M"));

  if (!symbol || !range) {
    return Response.json({ error: "Choose a watchlist symbol and a range of 1M, 3M, 6M, or 1Y." }, { status: 400 });
  }

  return Response.json(await getHistory(symbol, range), { headers: { "Cache-Control": "no-store" } });
}
