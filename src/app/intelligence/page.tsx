import { connection } from "next/server";
import { ContractAwards } from "@/components/intelligence/contract-awards";
import { LaunchManifest } from "@/components/intelligence/launch-manifest";
import { PageHeading } from "@/components/portal/page-heading";
import { getAwards, getLaunches } from "@/lib/server/intelligence";

export const metadata = { title: "Contract & Launch" };

export default async function IntelligencePage() {
  await connection();
  const [awards, launches] = await Promise.all([getAwards(), getLaunches()]);

  return (
    <>
      <PageHeading title="Contract & Launch" description="Federal contract awards and upcoming orbital launches." />
      <div className="grid gap-5">
        <ContractAwards {...awards} />
        <LaunchManifest feed={launches} />
      </div>
    </>
  );
}
