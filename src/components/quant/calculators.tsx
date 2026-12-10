"use client";

import { useState } from "react";

import {
  calculateBacklogCoverage,
  calculateProgramValuation,
  MAX_FORECAST_YEARS,
} from "@/lib/quant";
import type { BacklogInputs, ProgramValuationInputs } from "@/lib/quant";

type NumberFields<T> = Record<keyof T, string>;

const programDefaults: NumberFields<ProgramValuationInputs> = {
  initialOutlay: "80",
  yearOneCashFlow: "32",
  growthPercent: "5",
  discountPercent: "10",
  years: "8",
};

const backlogDefaults: NumberFields<BacklogInputs> = {
  backlog: "6400",
  annualRevenue: "2100",
};

const numberFormat = new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 });
const scientificFormat = new Intl.NumberFormat("en-US", { notation: "scientific", maximumFractionDigits: 2 });

function format(value: number): string {
  const magnitude = Math.abs(value);
  return magnitude >= 1e9 || (magnitude > 0 && magnitude < 0.01)
    ? scientificFormat.format(value)
    : numberFormat.format(value);
}

function moneyInMillions(value: number): string {
  const sign = value < 0 ? "−" : "";
  return `${sign}$${format(Math.abs(value))}M`;
}

function numberFromInput(value: string, blankValue = Number.NaN): number {
  return value.trim() ? Number(value) : blankValue;
}

interface NumberFieldProps {
  id: string;
  label: string;
  value: string;
  onChange: (value: string) => void;
  error?: string;
  min?: number;
  max?: number;
  whole?: boolean;
}

function NumberField({ id, label, value, onChange, error, min, max, whole }: NumberFieldProps) {
  const errorId = `${id}-error`;
  return (
    <div className="grid min-w-0 content-start gap-1.5">
      <label className="text-sm font-medium text-foreground" htmlFor={id}>{label}</label>
      <input
        id={id}
        type="number"
        inputMode={whole ? "numeric" : "decimal"}
        step={whole ? 1 : "any"}
        min={min}
        max={max}
        value={value}
        onChange={(event) => onChange(event.target.value)}
        aria-invalid={error ? true : undefined}
        aria-describedby={error ? errorId : undefined}
        className="min-h-10 w-full rounded-md border border-border bg-sidebar px-3 py-2 font-mono text-sm text-foreground aria-invalid:border-negative"
      />
      {error && <p id={errorId} className="text-sm text-negative">{error}</p>}
    </div>
  );
}

const programFields = [
  { key: "initialOutlay", label: "Upfront development outlay (USD M)", min: 0 },
  { key: "yearOneCashFlow", label: "Year 1 free cash flow (USD M)" },
  { key: "growthPercent", label: "Annual cash flow growth (%)", min: -100 },
  { key: "discountPercent", label: "Annual discount rate (%)", min: 0 },
  { key: "years", label: "Forecast horizon (years)", min: 1, max: MAX_FORECAST_YEARS, whole: true },
] as const;

function ProgramValuationCalculator() {
  const [inputs, setInputs] = useState(programDefaults);
  const result = calculateProgramValuation({
    initialOutlay: numberFromInput(inputs.initialOutlay, 0),
    yearOneCashFlow: numberFromInput(inputs.yearOneCashFlow),
    growthPercent: numberFromInput(inputs.growthPercent, 0),
    discountPercent: numberFromInput(inputs.discountPercent),
    years: numberFromInput(inputs.years),
  });

  return (
    <section className="panel" aria-labelledby="valuation-heading">
      <div className="panel-heading">
        <div>
          <h2 id="valuation-heading">Program valuation</h2>
          <p>Discount projected free cash flow over a finite program life.</p>
        </div>
        <div className="segment">
          <button type="button" onClick={() => setInputs(programDefaults)}>Use valuation example</button>
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 sm:px-5">
        <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
          <legend className="sr-only">Program valuation assumptions</legend>
          {programFields.map(({ key, ...field }) => (
            <NumberField
              {...field}
              key={key}
              id={`valuation-${key}`}
              value={inputs[key]}
              error={!result.ok && result.field === key ? result.error : undefined}
              onChange={(value) => setInputs((current) => ({ ...current, [key]: value }))}
            />
          ))}
        </fieldset>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Blank outlay and growth inputs default to zero. The outlay occurs today and cash flows arrive at year-end.
          Growth begins in year 2 and terminal value is zero. Use the same nominal or real basis for cash flows and the discount rate.
        </p>
      </div>
      <div className="border-t border-border bg-sidebar/55 px-4 py-4 sm:px-5">
        <div role="status" aria-atomic="true">
          <p className="text-sm font-medium text-muted">Net present value</p>
          {result.ok ? (
            <p className={`mt-1 wrap-anywhere text-3xl font-semibold tracking-tight tabular-nums ${result.value.netPresentValue < 0 ? "text-negative" : "text-accent"}`}>
              {moneyInMillions(result.value.netPresentValue)}
            </p>
          ) : (
            <p className="mt-1 text-sm text-negative">{result.error}</p>
          )}
        </div>
        {result.ok && (
          <>
            <p className="mt-2 text-sm text-muted">
              Present value of operating cash flows <span className="font-medium text-foreground">{moneyInMillions(result.value.operatingPresentValue)}</span>
            </p>
            <details className="mt-4 border-t border-border pt-3">
              <summary className="cursor-pointer py-1 text-sm font-medium text-accent underline-offset-3 hover:underline">Annual cash flow schedule</summary>
              <div className="table-scroll mt-3 max-h-80" data-sticky-header tabIndex={0} role="region" aria-label="Annual cash flow table">
                <table className="data-table">
                  <caption className="sr-only">Projected cash flow and present value in millions of US dollars</caption>
                  <thead>
                    <tr><th scope="col">Year</th><th scope="col" className="numeric">Cash flow (USD M)</th><th scope="col" className="numeric">Present value (USD M)</th></tr>
                  </thead>
                  <tbody>
                    {result.value.flows.map(({ year, cashFlow, presentValue }) => (
                      <tr key={year}>
                        <th scope="row">{year}</th>
                        <td className="numeric">{format(cashFlow)}</td>
                        <td className="numeric">{format(presentValue)}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </details>
          </>
        )}
      </div>
    </section>
  );
}

function BacklogCalculator() {
  const [inputs, setInputs] = useState(backlogDefaults);
  const result = calculateBacklogCoverage({
    backlog: numberFromInput(inputs.backlog),
    annualRevenue: numberFromInput(inputs.annualRevenue),
  });

  return (
    <section className="panel" aria-labelledby="backlog-heading">
      <div className="panel-heading">
        <div>
          <h2 id="backlog-heading">Backlog coverage</h2>
          <p>Compare reported backlog with the trailing 12 months of revenue.</p>
        </div>
        <div className="segment">
          <button type="button" onClick={() => setInputs(backlogDefaults)}>Use backlog example</button>
        </div>
      </div>
      <div className="border-t border-border px-4 py-4 sm:px-5">
        <fieldset className="grid min-w-0 gap-4 sm:grid-cols-2">
          <legend className="sr-only">Backlog coverage inputs</legend>
          <NumberField
            id="reported-backlog"
            label="Reported backlog (USD M)"
            min={0}
            value={inputs.backlog}
            error={!result.ok && result.field === "backlog" ? result.error : undefined}
            onChange={(backlog) => setInputs((current) => ({ ...current, backlog }))}
          />
          <NumberField
            id="annual-revenue"
            label="Trailing annual revenue (USD M)"
            min={0}
            value={inputs.annualRevenue}
            error={!result.ok && result.field === "annualRevenue" ? result.error : undefined}
            onChange={(annualRevenue) => setInputs((current) => ({ ...current, annualRevenue }))}
          />
        </fieldset>
        <p className="mt-4 text-sm leading-relaxed text-muted">
          Use the same company or segment for both inputs. Check the issuer’s backlog definition for funded amounts,
          options, and cancellations before comparing peers.
        </p>
      </div>
      <div className="border-t border-border bg-sidebar/55 px-4 py-4 sm:px-5">
        <div role="status" aria-atomic="true">
          <p className="text-sm font-medium text-muted">Backlog / trailing annual revenue</p>
          {result.ok ? (
            <p className="mt-1 wrap-anywhere text-3xl font-semibold tracking-tight text-accent tabular-nums">{format(result.value)}×</p>
          ) : (
            <p className="mt-1 text-sm text-negative">{result.error}</p>
          )}
        </div>
        {result.ok && (
          <p className="mt-2 text-sm leading-relaxed text-muted">
            Use contract delivery schedules to estimate when backlog will convert to revenue.
          </p>
        )}
      </div>
    </section>
  );
}

export function QuantCalculators() {
  return (
    <div className="grid items-start gap-5 min-[1080px]:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
      <ProgramValuationCalculator />
      <BacklogCalculator />
    </div>
  );
}
