/**
 * Generates data/microsoft_financials.json.
 *
 * Actuals are Microsoft's reported quarterly results (FY24 Q1 – FY25 Q4),
 * lightly cleaned and stated in $M. The "budget" layer is simulated by
 * applying a deterministic, seeded variance of roughly ±3–12% per line item
 * so the dashboard has a realistic plan-vs-actual story to tell.
 *
 * Run: npm run generate-data
 */
const fs = require("fs");
const path = require("path");

// Approximate reported actuals, $M (source: Microsoft 10-Q / 10-K filings).
// otherOpex = restructuring / other operating items (illustrative split).
const actuals = [
  { quarter: "FY24 Q1", calendar: "Jul–Sep 2023", revenue: 56517, cogs: 16302, rd: 6659, sgna: 6262, otherOpex: 400, da: 5443, netIncome: 22291 },
  { quarter: "FY24 Q2", calendar: "Oct–Dec 2023", revenue: 62020, cogs: 19623, rd: 7142, sgna: 7282, otherOpex: 480, da: 5926, netIncome: 21870 },
  { quarter: "FY24 Q3", calendar: "Jan–Mar 2024", revenue: 61858, cogs: 18505, rd: 7653, sgna: 7155, otherOpex: 440, da: 6380, netIncome: 21939 },
  { quarter: "FY24 Q4", calendar: "Apr–Jun 2024", revenue: 64727, cogs: 19684, rd: 8056, sgna: 8996, otherOpex: 460, da: 7080, netIncome: 22036 },
  { quarter: "FY25 Q1", calendar: "Jul–Sep 2024", revenue: 65585, cogs: 20116, rd: 7544, sgna: 6987, otherOpex: 400, da: 7430, netIncome: 24667 },
  { quarter: "FY25 Q2", calendar: "Oct–Dec 2024", revenue: 69632, cogs: 21799, rd: 7917, sgna: 7864, otherOpex: 460, da: 7920, netIncome: 24108 },
  { quarter: "FY25 Q3", calendar: "Jan–Mar 2025", revenue: 70066, cogs: 21503, rd: 8198, sgna: 7905, otherOpex: 440, da: 8320, netIncome: 25824 },
  { quarter: "FY25 Q4", calendar: "Apr–Jun 2025", revenue: 76441, cogs: 23967, rd: 8821, sgna: 9118, otherOpex: 480, da: 8710, netIncome: 27233 },
];

// Simple seeded PRNG so the budget is stable across runs.
function mulberry32(seed) {
  return function () {
    seed |= 0;
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const rand = mulberry32(42);

// Variance band per line: budgets miss revenue by up to ~6%,
// cost lines by up to ~10%, in either direction.
function budgetize(value, band) {
  const sign = rand() < 0.5 ? -1 : 1;
  const pct = (0.03 + rand() * band) * sign;
  return Math.round(value * (1 + pct));
}

const quarters = actuals.map((a) => {
  const budget = {
    revenue: budgetize(a.revenue, 0.03),
    cogs: budgetize(a.cogs, 0.07),
    rd: budgetize(a.rd, 0.07),
    sgna: budgetize(a.sgna, 0.09),
    otherOpex: budgetize(a.otherOpex, 0.12),
    da: budgetize(a.da, 0.05),
    netIncome: 0,
  };
  // Keep budget net income internally consistent with the budget P&L,
  // using the actual quarter's effective tax+below-the-line ratio.
  const actualPretaxProxy = a.revenue - a.cogs - a.rd - a.sgna - a.otherOpex;
  const ratio = a.netIncome / actualPretaxProxy;
  budget.netIncome = Math.round(
    (budget.revenue - budget.cogs - budget.rd - budget.sgna - budget.otherOpex) * ratio
  );
  return { quarter: a.quarter, calendar: a.calendar, actual: a, budget };
});

const out = {
  company: "Microsoft Corporation",
  ticker: "MSFT",
  units: "USD millions",
  note: "Actuals approximated from Microsoft 10-Q/10-K filings; budget layer is simulated (seeded ±3–12% variance) for FP&A demonstration purposes.",
  quarters,
};

fs.writeFileSync(
  path.join(__dirname, "..", "data", "microsoft_financials.json"),
  JSON.stringify(out, null, 2)
);
console.log("Wrote data/microsoft_financials.json");
