import Link from "next/link";
import { PageHeading } from "@/components/portal/page-heading";
import { QuantCalculators } from "@/components/quant/calculators";

export const metadata = { title: "Quant" };

export default function QuantPage() {
  return (
    <>
      <PageHeading
        title="Quant"
        description="Model program cash flows and measure backlog coverage."
        action={<Link className="text-sm text-accent underline underline-offset-4" href="/careers#interview-prep">Aerospace finance interview prep</Link>}
      />
      <QuantCalculators />
    </>
  );
}
