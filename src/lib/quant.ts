export interface ProgramValuationInputs {
  initialOutlay: number;
  yearOneCashFlow: number;
  growthPercent: number;
  discountPercent: number;
  years: number;
}

export interface BacklogInputs {
  backlog: number;
  annualRevenue: number;
}

interface CashFlow {
  year: number;
  cashFlow: number;
  presentValue: number;
}

interface ProgramValuation {
  flows: CashFlow[];
  operatingPresentValue: number;
  netPresentValue: number;
}

type Calculation<Result, Field> =
  | { ok: true; value: Result }
  | { ok: false; error: string; field?: Field };

export const MAX_FORECAST_YEARS = 50;

export function calculateProgramValuation(
  { initialOutlay, yearOneCashFlow, growthPercent, discountPercent, years }: ProgramValuationInputs,
): Calculation<ProgramValuation, keyof ProgramValuationInputs> {
  if (!Number.isFinite(initialOutlay) || initialOutlay < 0) {
    return { ok: false, field: "initialOutlay", error: "Enter an outlay of zero or more." };
  }
  if (!Number.isFinite(yearOneCashFlow)) {
    return { ok: false, field: "yearOneCashFlow", error: "Enter a valid year-one cash flow." };
  }
  if (!Number.isFinite(growthPercent) || growthPercent < -100) {
    return { ok: false, field: "growthPercent", error: "Enter a growth rate of −100% or more." };
  }
  if (!Number.isFinite(discountPercent) || discountPercent < 0) {
    return { ok: false, field: "discountPercent", error: "Enter a discount rate of 0% or more." };
  }
  if (!Number.isInteger(years) || years < 1 || years > MAX_FORECAST_YEARS) {
    return { ok: false, field: "years", error: `Enter a whole number from 1 to ${MAX_FORECAST_YEARS}.` };
  }

  const growthFactor = 1 + growthPercent / 100;
  const discountFactor = 1 + discountPercent / 100;
  const flows: CashFlow[] = [];
  let operatingPresentValue = 0;
  let cashFlow = yearOneCashFlow;
  let presentValueFactor = 1;

  for (let year = 1; year <= years; year++) {
    presentValueFactor /= discountFactor;
    const presentValue = cashFlow * presentValueFactor;
    operatingPresentValue += presentValue;

    if (!Number.isFinite(cashFlow) || !Number.isFinite(operatingPresentValue)) {
      return { ok: false, error: "The forecast is too large to calculate. Reduce cash flow, growth, or the forecast period." };
    }

    flows.push({ year, cashFlow, presentValue });
    cashFlow *= growthFactor;
  }

  const netPresentValue = operatingPresentValue - initialOutlay;
  if (!Number.isFinite(netPresentValue)) {
    return { ok: false, error: "The program value is too large to calculate. Reduce the cash flow or outlay." };
  }

  return { ok: true, value: { flows, operatingPresentValue, netPresentValue } };
}

export function calculateBacklogCoverage(
  { backlog, annualRevenue }: BacklogInputs,
): Calculation<number, keyof BacklogInputs> {
  if (!Number.isFinite(backlog) || backlog < 0) {
    return { ok: false, field: "backlog", error: "Enter a backlog of zero or more." };
  }
  if (!Number.isFinite(annualRevenue) || annualRevenue <= 0) {
    return { ok: false, field: "annualRevenue", error: "Enter annual revenue greater than zero." };
  }

  const coverage = backlog / annualRevenue;
  if (!Number.isFinite(coverage)) {
    return { ok: false, error: "The coverage ratio is too large to calculate. Check the values and units." };
  }

  return { ok: true, value: coverage };
}
