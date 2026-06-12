# MSFT Variance Analysis Dashboard

A budget vs. actual variance analysis dashboard built on Microsoft's last 8 quarters of financials (FY24 Q1 – FY25 Q4). Built as an FP&A portfolio project to demonstrate the core monthly/quarterly close analysis a financial analyst delivers: plan-vs-actual variances, driver decomposition, and management commentary.

**Live demo:** deploy to Vercel in one click (see below).

## What it does

- **P&L variance table** — Actual vs. Budget vs. Prior Year for Revenue, Gross Profit, OpEx (R&D, SG&A, Other), EBITDA, and Net Income, with $ and % variance columns
- **Directional favorability color coding** — over-plan revenue is favorable (green); over-plan spend is unfavorable (red). Variance direction is interpreted per line item, not just by sign
- **EBITDA bridge (waterfall)** — exact decomposition of EBITDA variance vs. plan into drivers: Revenue, COGS, R&D, SG&A, Other OpEx, and the D&A add-back. The bridge ties out: Budget EBITDA + drivers = Actual EBITDA
- **Quarter selector** — toggle across FY25 Q1–Q4; prior-year comparison automatically pairs with the same quarter of FY24
- **Auto-generated commentary** — plain-English variance narrative (revenue vs. plan and PY, gross margin in points vs. budget, largest OpEx driver call-out, EBITDA and net income summary) regenerated for whichever quarter is selected

## FP&A concepts demonstrated

- **Plan vs. actual variance analysis** with favorable/unfavorable convention
- **Bridge / waterfall analysis** — explaining the walk from plan to actual at the driver level
- **EBITDA construction** — operating income plus D&A add-back
- **Margin analysis** — gross margin in percentage points vs. budget, not just dollars
- **Variance commentary** — the "so what" narrative that accompanies any variance package

## Data

`data/microsoft_financials.json` contains actuals approximated from Microsoft's 10-Q/10-K filings (USD millions). The **budget layer is simulated**: a deterministic, seeded variance of roughly ±3–12% is applied per line item (tighter on revenue, wider on discretionary cost lines) so the dashboard has a realistic plan-vs-actual story. Regenerate with:

```bash
npm run generate-data
```

The data is committed as static JSON, so the app has **zero runtime API dependencies** — it builds to a fully static site.

## Tech stack

- Next.js 14 (App Router) + TypeScript
- Tailwind CSS
- Recharts (waterfall via floating stacked bars)
- No backend, no database — fully static

## Project structure

```
/data          → microsoft_financials.json (actuals + simulated budget)
/scripts       → generate-data.js (rebuilds the JSON from cleaned actuals)
/components    → WaterfallChart, VarianceTable, Commentary, QuarterSelector
/lib           → variance.ts (calc engine + commentary), format.ts, types.ts
/app           → Next.js app router pages
```

## Run locally

```bash
npm install
npm run dev
```

Open http://localhost:3000.

## Deploy to Vercel

Push to GitHub, then import the repo at [vercel.com/new](https://vercel.com/new). No environment variables or configuration needed — Vercel auto-detects Next.js and the site is fully static.

---

## Resume bullet points

- Built and deployed a financial variance analysis web app (Next.js, TypeScript, Recharts) analyzing 8 quarters of Microsoft P&L data, automating budget-vs-actual reporting with favorable/unfavorable variance flagging across revenue, OpEx, EBITDA, and net income
- Designed an EBITDA bridge (waterfall) that decomposes plan-to-actual variance into revenue, cost, and D&A drivers, with the bridge tying exactly to reported figures
- Engineered a rules-based commentary generator producing audit-ready variance narratives ($ and % vs. plan and prior year, margin point analysis, largest-driver call-outs) for each fiscal quarter
- Modeled a realistic budget baseline by applying seeded, line-item-specific variance bands to reported actuals, simulating an FP&A plan-vs-actual close package
