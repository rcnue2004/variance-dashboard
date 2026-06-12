import type {
  DerivedPnl,
  LineItems,
  QuarterData,
  VarianceRow,
  WaterfallStep,
} from "./types";
import { fmtVarMoney, fmtPct } from "./format";

/** Derive the full P&L from raw line items. */
export function derive(x: LineItems): DerivedPnl {
  const grossProfit = x.revenue - x.cogs;
  const totalOpex = x.rd + x.sgna + x.otherOpex;
  const operatingIncome = grossProfit - totalOpex;
  return {
    revenue: x.revenue,
    grossProfit,
    rd: x.rd,
    sgna: x.sgna,
    otherOpex: x.otherOpex,
    totalOpex,
    ebitda: operatingIncome + x.da,
    netIncome: x.netIncome,
  };
}

interface RowDef {
  label: string;
  key: keyof DerivedPnl;
  higherIsBetter: boolean;
  indent?: boolean;
}

const ROWS: RowDef[] = [
  { label: "Revenue", key: "revenue", higherIsBetter: true },
  { label: "Gross Profit", key: "grossProfit", higherIsBetter: true },
  { label: "Operating Expenses", key: "totalOpex", higherIsBetter: false },
  { label: "R&D", key: "rd", higherIsBetter: false, indent: true },
  { label: "SG&A", key: "sgna", higherIsBetter: false, indent: true },
  { label: "Other OpEx", key: "otherOpex", higherIsBetter: false, indent: true },
  { label: "EBITDA", key: "ebitda", higherIsBetter: true },
  { label: "Net Income", key: "netIncome", higherIsBetter: true },
];

/**
 * Build the variance table for one quarter.
 * Favorability is directional: over-plan revenue is favorable,
 * over-plan spend is unfavorable.
 */
export function buildVarianceRows(
  current: QuarterData,
  priorYear: QuarterData | null
): VarianceRow[] {
  const a = derive(current.actual);
  const b = derive(current.budget);
  const py = priorYear ? derive(priorYear.actual) : null;

  return ROWS.map((def) => {
    const actual = a[def.key];
    const budget = b[def.key];
    const varDollar = actual - budget;
    const pyVal = py ? py[def.key] : null;
    const pyVarDollar = pyVal !== null ? actual - pyVal : null;
    return {
      ...def,
      actual,
      budget,
      priorYear: pyVal,
      varDollar,
      varPct: budget !== 0 ? varDollar / budget : 0,
      favorable: def.higherIsBetter ? varDollar >= 0 : varDollar <= 0,
      pyVarDollar,
      pyVarPct: pyVal ? (pyVarDollar as number) / pyVal : null,
      pyFavorable:
        pyVarDollar === null
          ? null
          : def.higherIsBetter
            ? pyVarDollar >= 0
            : pyVarDollar <= 0,
    };
  });
}

/**
 * Decompose EBITDA variance vs. budget into its exact drivers:
 * Budget EBITDA + ΔRevenue − ΔCOGS − ΔR&D − ΔSG&A − ΔOther + ΔD&A = Actual EBITDA.
 */
export function buildEbitdaWaterfall(q: QuarterData): WaterfallStep[] {
  const a = q.actual;
  const b = q.budget;
  const budgetEbitda = derive(b).ebitda;
  const actualEbitda = derive(a).ebitda;
  return [
    { name: "Budget EBITDA", value: budgetEbitda, type: "start" },
    { name: "Revenue", value: a.revenue - b.revenue, type: "driver" },
    { name: "COGS", value: -(a.cogs - b.cogs), type: "driver" },
    { name: "R&D", value: -(a.rd - b.rd), type: "driver" },
    { name: "SG&A", value: -(a.sgna - b.sgna), type: "driver" },
    { name: "Other OpEx", value: -(a.otherOpex - b.otherOpex), type: "driver" },
    { name: "D&A add-back", value: a.da - b.da, type: "driver" },
    { name: "Actual EBITDA", value: actualEbitda, type: "end" },
  ];
}

/** Auto-generated FP&A commentary for a quarter. */
export function buildCommentary(
  current: QuarterData,
  priorYear: QuarterData | null
): string[] {
  const rows = buildVarianceRows(current, priorYear);
  const get = (key: string) => rows.find((r) => r.key === key)!;
  const rev = get("revenue");
  const gp = get("grossProfit");
  const opex = get("totalOpex");
  const ebitda = get("ebitda");
  const ni = get("netIncome");

  const dir = (r: VarianceRow) => (r.favorable ? "favorable" : "unfavorable");
  const lines: string[] = [];

  // Revenue
  lines.push(
    `Revenue ${dir(rev)} ${fmtVarMoney(rev.varDollar)} (${fmtPct(rev.varPct)}) vs. plan` +
      (rev.pyVarPct !== null ? `, ${fmtPct(rev.pyVarPct)} vs. prior year` : "") +
      "."
  );

  // Gross margin
  const aGmPct = gp.actual / rev.actual;
  const bGmPct = gp.budget / rev.budget;
  const gmDelta = (aGmPct - bGmPct) * 100;
  lines.push(
    `Gross profit ${dir(gp)} ${fmtVarMoney(gp.varDollar)} vs. plan; gross margin of ${(aGmPct * 100).toFixed(1)}% is ${Math.abs(gmDelta).toFixed(1)}pts ${gmDelta >= 0 ? "above" : "below"} budget.`
  );

  // OpEx — call out the biggest driver
  const opexDrivers = (["rd", "sgna", "otherOpex"] as const).map((k) => get(k));
  const biggest = opexDrivers.reduce((m, r) =>
    Math.abs(r.varDollar) > Math.abs(m.varDollar) ? r : m
  );
  lines.push(
    `Operating expenses ${opex.varDollar > 0 ? "over" : "under"} plan by ${fmtVarMoney(Math.abs(opex.varDollar)).replace("+", "")} (${fmtPct(opex.varPct)}), driven primarily by ${biggest.label} (${fmtVarMoney(biggest.varDollar)} vs. plan).`
  );

  // EBITDA
  lines.push(
    `EBITDA ${dir(ebitda)} ${fmtVarMoney(ebitda.varDollar)} (${fmtPct(ebitda.varPct)}) vs. plan — see waterfall for driver decomposition.`
  );

  // Net income
  lines.push(
    `Net income of ${fmtVarMoney(ni.actual).replace("+", "")} came in ${fmtVarMoney(ni.varDollar)} (${fmtPct(ni.varPct)}) vs. plan` +
      (ni.pyVarPct !== null ? ` and ${fmtPct(ni.pyVarPct)} year-over-year` : "") +
      "."
  );

  return lines;
}
