"use client";

import type { VarianceRow } from "@/lib/types";
import { fmtMoney, fmtVarMoney, fmtPct } from "@/lib/format";

function VarCell({ favorable, children }: { favorable: boolean | null; children: React.ReactNode }) {
  const color =
    favorable === null ? "text-gray-500" : favorable ? "text-fav" : "text-unfav";
  return <td className={`px-3 py-2 text-right font-mono text-sm ${color}`}>{children}</td>;
}

export default function VarianceTable({ rows }: { rows: VarianceRow[] }) {
  return (
    <div className="overflow-x-auto rounded-lg border border-surface-border">
      <table className="w-full text-sm">
        <thead>
          <tr className="border-b border-surface-border bg-surface-raised text-xs uppercase tracking-wider text-gray-400">
            <th className="px-3 py-2.5 text-left font-medium">Line Item</th>
            <th className="px-3 py-2.5 text-right font-medium">Actual</th>
            <th className="px-3 py-2.5 text-right font-medium">Budget</th>
            <th className="px-3 py-2.5 text-right font-medium">Var $</th>
            <th className="px-3 py-2.5 text-right font-medium">Var %</th>
            <th className="px-3 py-2.5 text-right font-medium">Prior Yr</th>
            <th className="px-3 py-2.5 text-right font-medium">YoY $</th>
            <th className="px-3 py-2.5 text-right font-medium">YoY %</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => {
            const subtotal = !r.indent;
            return (
              <tr
                key={r.key}
                className={`border-b border-surface-border last:border-0 ${
                  subtotal ? "bg-surface-raised/50" : ""
                }`}
              >
                <td
                  className={`px-3 py-2 ${r.indent ? "pl-8 text-gray-400" : "font-medium text-gray-100"}`}
                >
                  {r.label}
                </td>
                <td className="px-3 py-2 text-right font-mono">{fmtMoney(r.actual)}</td>
                <td className="px-3 py-2 text-right font-mono text-gray-400">
                  {fmtMoney(r.budget)}
                </td>
                <VarCell favorable={r.favorable}>{fmtVarMoney(r.varDollar)}</VarCell>
                <VarCell favorable={r.favorable}>{fmtPct(r.varPct)}</VarCell>
                <td className="px-3 py-2 text-right font-mono text-gray-400">
                  {r.priorYear !== null ? fmtMoney(r.priorYear) : "—"}
                </td>
                <VarCell favorable={r.pyFavorable}>
                  {r.pyVarDollar !== null ? fmtVarMoney(r.pyVarDollar) : "—"}
                </VarCell>
                <VarCell favorable={r.pyFavorable}>
                  {r.pyVarPct !== null ? fmtPct(r.pyVarPct) : "—"}
                </VarCell>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
