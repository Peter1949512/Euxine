import { PageHeading } from "@/components/portal/page-heading";
import { QuantCalculators } from "@/components/quant/calculators";
import { CareerGuides } from "@/components/quant/career-guides";

export const metadata = { title: "Quant & Careers" };

export default function QuantPage() {
  return (
    <>
      <PageHeading title="Quant & Careers" description="Model program cash flows, measure backlog coverage, and prepare for aerospace finance interviews." />
      <QuantCalculators />
      <CareerGuides />
    </>
  );
}
