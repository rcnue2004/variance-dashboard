/** Formatting helpers. All financial figures are stored in $M. */

export function fmtMoney(valueM: number): string {
  const abs = Math.abs(valueM);
  const sign = valueM < 0 ? "-" : "";
  if (abs >= 1000) return `${sign}$${(abs / 1000).toFixed(1)}B`;
  return `${sign}$${abs.toLocaleString("en-US", { maximumFractionDigits: 0 })}M`;
}

/** Signed variance dollars, e.g. "+$1.2B" / "-$340M". */
export function fmtVarMoney(valueM: number): string {
  const prefix = valueM >= 0 ? "+" : "";
  return prefix + fmtMoney(valueM);
}

export function fmtPct(ratio: number): string {
  const prefix = ratio >= 0 ? "+" : "";
  return `${prefix}${(ratio * 100).toFixed(1)}%`;
}
