"use client";

import { useMemo, useState } from "react";
import financials from "@/data/microsoft_financials.json";
import type { FinancialsFile, QuarterData } from "@/lib/types";
import {
  buildCommentary,
  buildEbitdaWaterfall,
  buildVarianceRows,
  derive,
} from "@/lib/variance";
import { fmtMoney, fmtVarMoney, fmtPct } from "@/lib/format";
import QuarterSelector from "@/components/QuarterSelector";
import VarianceTable from "@/components/VarianceTable";
import WaterfallChart from "@/components/WaterfallChart";
import Commentary from "@/components/Commentary";

const data = financials as FinancialsFile;

// The selector covers the most recent fiscal year; the matching quarter
// one year earlier provides the prior-year comparison.
const currentYearQuarters = data.quarters.slice(4);
const priorYearQuarters = data.quarters.slice(0, 4);

function KpiCard({
  label,
  actual,
  varDollar,
  varPct,
  favorable,
}: {
  label: string;
  actual: number;
  varDollar: number;
  varPct: number;
  favorable: boolean;
}) {
  return (
    <div className="rounded-lg border border-surface-border bg-surface-raised p-4">
      <div className="text-xs uppercase tracking-wider text-gray-400">{label}</div>
      <div className="mt-1 font-mono text-2xl font-semibold">{fmtMoney(actual)}</div>
      <div className={`mt-1 font-mono text-sm ${favorable ? "text-fav" : "text-unfav"}`}>
        {fmtVarMoney(varDollar)} ({fmtPct(varPct)}) vs. plan
      </div>
    </div>
  );
}

export default function Home() {
  const [selected, setSelected] = useState(
    currentYearQuarters[currentYearQuarters.length - 1].quarter
  );

  const { current, priorYear } = useMemo(() => {
    const idx = currentYearQuarters.findIndex((q) => q.quarter === selected);
    return {
      current: currentYearQuarters[idx] as QuarterData,
      priorYear: (priorYearQuarters[idx] ?? null) as QuarterData | null,
    };
  }, [selected]);

  const rows = useMemo(
    () => buildVarianceRows(current, priorYear),
    [current, priorYear]
  );
  const waterfall = useMemo(() => buildEbitdaWaterfall(current), [current]);
  const commentary = useMemo(
    () => buildCommentary(current, priorYear),
    [current, priorYear]
  );

  const kpis = rows.filter((r) =>
    ["revenue", "grossProfit", "ebitda", "netIncome"].includes(r.key)
  );

  return (
    <main className="mx-auto max-w-6xl px-6 py-8">
      <header className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <div className="text-xs uppercase tracking-widest text-blue-400">
            FP&amp;A · Variance Analysis
          </div>
          <h1 className="mt-1 text-2xl font-semibold">
            {data.company} ({data.ticker})
          </h1>
          <p className="mt-1 text-sm text-gray-400">
            {current.quarter} ({current.calendar}) · Budget vs. Actual vs. Prior Year ·{" "}
            {data.units}
          </p>
        </div>
        <QuarterSelector
          quarters={currentYearQuarters}
          selected={selected}
          onSelect={setSelected}
        />
      </header>

      <section className="mb-6 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {kpis.map((k) => (
          <KpiCard
            key={k.key}
            label={k.label}
            actual={k.actual}
            varDollar={k.varDollar}
            varPct={k.varPct}
            favorable={k.favorable}
          />
        ))}
      </section>

      <section className="mb-6">
        <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
          P&amp;L Variance Detail
        </h2>
        <VarianceTable rows={rows} />
      </section>

      <div className="grid gap-6 lg:grid-cols-5">
        <section className="rounded-lg border border-surface-border bg-surface-raised p-4 lg:col-span-3">
          <h2 className="mb-1 text-sm font-semibold uppercase tracking-wider text-gray-400">
            EBITDA Bridge — Plan to Actual
          </h2>
          <p className="mb-3 text-xs text-gray-500">
            Driver-level decomposition of EBITDA variance vs. budget
          </p>
          <WaterfallChart steps={waterfall} />
        </section>

        <section className="rounded-lg border border-surface-border bg-surface-raised p-4 lg:col-span-2">
          <h2 className="mb-3 text-sm font-semibold uppercase tracking-wider text-gray-400">
            Variance Commentary
          </h2>
          <Commentary lines={commentary} />
        </section>
      </div>

      <footer className="mt-8 border-t border-surface-border pt-4 text-xs text-gray-500">
        {data.note}
      </footer>
    </main>
  );
}
