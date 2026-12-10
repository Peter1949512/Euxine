import { connection } from "next/server";
import { EquityDashboard } from "@/components/equities/equity-dashboard";
import { PageHeading } from "@/components/portal/page-heading";
import { getEquities, getHistory } from "@/lib/server/equities";

export const metadata = { title: "Stocks" };

export default async function EquityPage() {
  await connection();
  const [quotes, history] = await Promise.all([getEquities(), getHistory("LMT", "3M")]);
  return (
    <>
      <PageHeading title="Equity Dashboard" description="Public aerospace and defense equities, performance, and valuation." />
      <EquityDashboard quotes={quotes} initialHistory={history} />
    </>
  );
}
