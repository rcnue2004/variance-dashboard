export interface LineItems {
  revenue: number;
  cogs: number;
  rd: number;
  sgna: number;
  otherOpex: number;
  da: number;
  netIncome: number;
  quarter?: string;
  calendar?: string;
}

export interface QuarterData {
  quarter: string;
  calendar: string;
  actual: LineItems;
  budget: LineItems;
}

export interface FinancialsFile {
  company: string;
  ticker: string;
  units: string;
  note: string;
  quarters: QuarterData[];
}

/** A fully derived P&L for one scenario (actual or budget). */
export interface DerivedPnl {
  revenue: number;
  grossProfit: number;
  rd: number;
  sgna: number;
  otherOpex: number;
  totalOpex: number;
  ebitda: number;
  netIncome: number;
}

export type MetricKey = keyof DerivedPnl;

export interface VarianceRow {
  label: string;
  key: MetricKey;
  /** true when a higher actual is good (revenue), false for cost lines */
  higherIsBetter: boolean;
  indent?: boolean;
  actual: number;
  budget: number;
  priorYear: number | null;
  varDollar: number; // actual - budget
  varPct: number; // varDollar / budget
  favorable: boolean;
  pyVarDollar: number | null;
  pyVarPct: number | null;
  pyFavorable: boolean | null;
}

export interface WaterfallStep {
  name: string;
  /** signed EBITDA impact, or absolute value for start/end anchors */
  value: number;
  type: "start" | "end" | "driver";
}
