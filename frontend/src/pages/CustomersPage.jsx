import React from "react";
import { Users, Lock, CheckCircle2, UserRoundSearch } from "lucide-react";
import { PhaseBadge } from "../components/StatusBadge";

const PLANNED_FEATURES = [
  "Customer directory with live search and segmentation",
  "Customer purchase history linked to the orders table",
  "Support inquiry log connected to the Customer Support Agent",
  "Privacy-compliant contact management with validation",
];

export default function CustomersPage() {
  return (
    <div className="space-y-6">
      <div>
        <div className="flex items-center gap-2.5">
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Customers</h1>
          <PhaseBadge label="Phase 2 — Upcoming" />
        </div>
        <p className="text-sm text-slate-500">
          Customer Management layout planned for the second development phase.
        </p>
      </div>

      <div className="card p-6 border-dashed border-2 border-primary/20 bg-gradient-to-br from-white to-surface">
        <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
          <div className="flex items-start gap-4">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-primary-light text-primary">
              <Users className="h-6 w-6" />
            </div>
            <div>
              <h2 className="text-base font-bold text-navy">
                Customer Module Scheduled for Phase 2
              </h2>
              <p className="mt-1 text-sm text-slate-600 max-w-2xl">
                No fabricated customer profiles are shown here. Once the{" "}
                <code>customers</code> table and Order Management APIs are introduced in Phase 2,
                this page will display live customer analytics.
              </p>
            </div>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-xl bg-white border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-500 shrink-0">
            <Lock className="h-3.5 w-3.5" /> Read-only Preview
          </span>
        </div>
      </div>

      <div className="card overflow-hidden">
        <div className="border-b border-slate-100 px-5 py-4 flex items-center justify-between">
          <h3 className="text-sm font-bold text-navy">Customer Directory Layout</h3>
          <span className="text-xs text-slate-400">0 real customers recorded</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-surface/70 border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                <th className="px-5 py-3">#</th>
                <th className="px-5 py-3">Name</th>
                <th className="px-5 py-3">Email</th>
                <th className="px-5 py-3">Total Orders</th>
                <th className="px-5 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <td colSpan={5} className="px-5 py-12 text-center text-slate-400">
                  <UserRoundSearch className="mx-auto h-9 w-9 text-slate-300 mb-2" />
                  <p className="text-sm font-semibold text-slate-600">
                    Customer records will appear in Phase 2
                  </p>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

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
