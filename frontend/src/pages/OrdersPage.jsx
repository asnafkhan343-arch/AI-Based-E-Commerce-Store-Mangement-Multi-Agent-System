import React from "react";
import { ShoppingCart, Lock, CheckCircle2, Layers } from "lucide-react";
import { PhaseBadge } from "../components/StatusBadge";

const PLANNED_FEATURES = [
  "View and filter Pending, Shipped, Delivered, and Cancelled orders",
  "Create orders linked directly to live inventory deduction",
  "Admin confirmation modal before status transitions",
  "Order line-item breakdown and printable invoice view",
];

export default function OrdersPage() {
  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <div className="flex items-center gap-2.5">
            <h1 className="text-2xl font-extrabold text-navy tracking-tight">Orders</h1>
            <PhaseBadge label="Phase 2 — Upcoming" />
          </div>
          <p className="text-sm text-slate-500">
            Order Management UI layout prepared for the next FYP development milestone.
          </p>
        </div>
      </div>

      <div className="card p-6 border-dashed border-2 border-primary/20 bg-gradient-to-br from-white to-surface">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <ShoppingCart className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy">
                Not Active in Mid-Term Milestone (First 25%)
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                This screen represents the planned Order Management module. No mock orders
                are displayed as real data. Database tables (<code>orders</code> &amp;{" "}
                <code>order_items</code>) will be enabled in Phase 2.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-500 shrink-0">
            <Lock className="h-3.5 w-3.5" /> Read-only Preview
          </span>
        </div>
      </div>

      {/* Planned Table Structure Preview */}
      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-navy">Order Table Layout (Planned Schema)</h3>
          <span className="text-xs text-slate-400">0 real orders recorded</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-surface/70 border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">Order ID</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Customer</th>
                <th className="px-5 py-3">Amount</th>
                <th className="px-5 py-3">Status</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={6} className="px-5 py-12 text-center text-slate-400">
                  <Layers className="mx-auto h-9 w-9 text-slate-300 mb-2" />
                  <p className="text-sm font-semibold text-slate-600">
                    Order records will populate here in Phase 2
                  </p>
                  <p className="text-xs mt-1">
                    Mid-term scope focuses on Authentication, Products, and Inventory.
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      {/* Scope List */}
      <div className="card p-6">
        <h3 className="text-sm font-bold text-navy mb-3">Planned Phase 2 Capabilities</h3>
        <div className="grid gap-3 sm:grid-cols-2">
          {PLANNED_FEATURES.map((feat) => (
            <div
              key={feat}
              className="flex items-start gap-2.5 rounded-xl bg-surface p-3.5 text-sm text-slate-700"
            >
              <CheckCircle2 className="h-4 w-4 text-primary/70 mt-0.5 shrink-0" />
              <span>{feat}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
