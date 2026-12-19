import React from "react";
import { BarChart3, TrendingUp, Lock, Info } from "lucide-react";
import { PhaseBadge } from "../components/StatusBadge";

export default function SalesReportsPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Sales Reports</h1>
          <PhaseBadge label="Phase 2 — Upcoming" />
        </div>
        <p className="text-sm text-slate-500">
          Historical analytics and Sales Forecasting Agent dashboard layout.
        </p>
      </div>

      <div className="rounded-2xl border border-amber-300 bg-accent-soft px-5 py-4 flex items-start gap-3">
        <Info className="h-5 w-5 text-amber-700 shrink-0 mt-0.5" />
        <div className="text-sm text-amber-900">
          <span className="font-bold">Honest Mid-Term Reporting:</span> No dummy sales curves or
          fake revenue forecasts are rendered here. Sales Trend and Forecasting models will connect
          once Order history is collected in Phase 2.
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <div className="card p-6 border-dashed border-2 border-slate-200 flex flex-col items-center justify-center text-center min-h-[280px]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary">
            <BarChart3 className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-navy">Sales Trend Chart</h2>
          <p className="mt-1.5 max-w-xs text-xs text-slate-500 leading-relaxed">
            Monthly and weekly sales totals aggregated directly from the MySQL{" "}
            <code>orders</code> table.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-slate-500">
            <Lock className="h-3 w-3" /> Awaiting Order Module
          </span>
        </div>

        <div className="card p-6 border-dashed border-2 border-slate-200 flex flex-col items-center justify-center text-center min-h-[280px]">
          <div className="mb-3 flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600">
            <TrendingUp className="h-6 w-6" />
          </div>
          <h2 className="text-base font-bold text-navy">Sales Forecast (ML Estimate)</h2>
          <p className="mt-1.5 max-w-xs text-xs text-slate-500 leading-relaxed">
            Future demand predictions powered by the Sales Forecasting Agent using validated
            historical sales series.
          </p>
          <span className="mt-4 inline-flex items-center gap-1.5 rounded-full bg-surface px-3 py-1 text-[11px] font-semibold text-slate-500">
            <Lock className="h-3 w-3" /> Awaiting Phase 2 ML Pipeline
          </span>
        </div>
      </div>
    </div>
  );
}
