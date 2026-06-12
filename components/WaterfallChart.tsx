"use client";

import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  LabelList,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import type { WaterfallStep } from "@/lib/types";
import { fmtMoney, fmtVarMoney } from "@/lib/format";

const COLORS = {
  anchor: "#388bfd",
  up: "#3fb950",
  down: "#f85149",
};

interface WaterfallDatum {
  name: string;
  base: number; // invisible spacer
  delta: number; // visible bar height
  signed: number; // value to display
  type: WaterfallStep["type"];
}

export default function WaterfallChart({ steps }: { steps: WaterfallStep[] }) {
  // Track running total relative to budget EBITDA so driver bars float
  // at the right height between the two anchors.
  const budget = steps[0].value;
  let running = budget;
  const data: WaterfallDatum[] = steps.map((s) => {
    if (s.type !== "driver") {
      return { name: s.name, base: 0, delta: s.value, signed: s.value, type: s.type };
    }
    const start = running;
    running += s.value;
    return {
      name: s.name,
      base: Math.min(start, running),
      delta: Math.abs(s.value),
      signed: s.value,
      type: s.type,
    };
  });

  const minBase = Math.min(...data.filter((d) => d.type === "driver").map((d) => d.base));
  const domainMin = Math.floor((minBase * 0.96) / 1000) * 1000;

  return (
    <ResponsiveContainer width="100%" height={340}>
      <BarChart data={data} margin={{ top: 24, right: 8, left: 8, bottom: 0 }}>
        <CartesianGrid strokeDasharray="3 3" stroke="#21262d" vertical={false} />
        <XAxis
          dataKey="name"
          tick={{ fill: "#8b949e", fontSize: 11 }}
          interval={0}
          axisLine={{ stroke: "#21262d" }}
          tickLine={false}
        />
        <YAxis
          tick={{ fill: "#8b949e", fontSize: 11 }}
          tickFormatter={(v) => fmtMoney(v)}
          domain={[domainMin, "auto"]}
          axisLine={false}
          tickLine={false}
          width={70}
        />
        <Tooltip
          cursor={{ fill: "rgba(255,255,255,0.04)" }}
          contentStyle={{
            background: "#161b22",
            border: "1px solid #21262d",
            borderRadius: 8,
            color: "#e6edf3",
            fontSize: 12,
          }}
          formatter={(value, name, props) => {
            const d = props.payload as WaterfallDatum;
            return [
              d.type === "driver" ? fmtVarMoney(d.signed) : fmtMoney(d.signed),
              d.type === "driver" ? "EBITDA impact" : "EBITDA",
            ];
          }}
        />
        <Bar dataKey="base" stackId="wf" fill="transparent" isAnimationActive={false} />
        <Bar dataKey="delta" stackId="wf" radius={[3, 3, 0, 0]}>
          <LabelList
            dataKey="signed"
            position="top"
            formatter={(v: number) => fmtVarMoney(v).replace("+$", "+$").replace(/^\$/, "$")}
            style={{ fill: "#8b949e", fontSize: 10, fontFamily: "monospace" }}
          />
          {data.map((d) => (
            <Cell
              key={d.name}
              fill={
                d.type !== "driver"
                  ? COLORS.anchor
                  : d.signed >= 0
                    ? COLORS.up
                    : COLORS.down
              }
            />
          ))}
        </Bar>
      </BarChart>
    </ResponsiveContainer>
  );
}
