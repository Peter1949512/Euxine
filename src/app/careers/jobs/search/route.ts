import { NextRequest, NextResponse } from "next/server";
import { searchEngineeringJobs } from "../../job-search";

export async function GET(request: NextRequest) {
  const results = await searchEngineeringJobs(request.nextUrl.searchParams);
  return NextResponse.json(results, { headers: { "Cache-Control": "no-store" } });
}
