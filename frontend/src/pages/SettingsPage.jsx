import React, { useEffect, useState } from "react";
import { User, Database, SlidersHorizontal, Save, CheckCircle2, Shield } from "lucide-react";
import api, { getApiErrorMessage } from "../api/client";
import { useAuth } from "../context/AuthContext";
import { useToast } from "../context/ToastContext";
import { PhaseBadge } from "../components/StatusBadge";

export default function SettingsPage() {
  const { admin } = useAuth();
  const { showToast } = useToast();

  const [health, setHealth] = useState(null);
  const [threshold, setThreshold] = useState(10);
  const [savingThreshold, setSavingThreshold] = useState(false);

  useEffect(() => {
    api.get("/health").then((res) => setHealth(res.data)).catch(() => {});
    api
      .get("/api/inventory")
      .then((res) => {
        if (typeof res.data?.default_threshold === "number") {
          setThreshold(res.data.default_threshold);
        }
      })
      .catch(() => {});
  }, []);

  const handleApplyThreshold = async (e) => {
    e.preventDefault();
    setSavingThreshold(true);
    try {
      const res = await api.patch("/api/inventory/settings/threshold", {
        min_stock_threshold: Number(threshold),
        apply_to_existing: true,
      });
      showToast(res.data.message || "Minimum stock threshold updated.", "success");
      window.dispatchEvent(new Event("storepro:data-changed"));
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update threshold."), "error");
    } finally {
      setSavingThreshold(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl">
      <div>
        <h1 className="text-2xl font-extrabold text-navy tracking-tight">Settings</h1>
        <p className="text-sm text-slate-500">
          Administrator profile, live database connection status, and configurable inventory alert rules.
        </p>
      </div>

      {/* Admin Profile Card */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <User className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-navy">Administrator Profile</h2>
        </div>
        <div className="grid gap-4 sm:grid-cols-2 text-sm">
          <div className="rounded-xl bg-surface p-3.5">
            <div className="text-xs font-semibold text-slate-400 uppercase">Full Name</div>
            <div className="mt-1 font-semibold text-navy">{admin?.full_name}</div>
          </div>
          <div className="rounded-xl bg-surface p-3.5">
            <div className="text-xs font-semibold text-slate-400 uppercase">Email Address</div>
            <div className="mt-1 font-semibold text-navy">{admin?.email}</div>
          </div>
          <div className="rounded-xl bg-surface p-3.5">
            <div className="text-xs font-semibold text-slate-400 uppercase">Role</div>
            <div className="mt-1 inline-flex items-center gap-1.5 font-semibold text-primary capitalize">
              <Shield className="h-3.5 w-3.5" /> {admin?.role || "admin"}
            </div>
          </div>
          <div className="rounded-xl bg-surface p-3.5">
            <div className="text-xs font-semibold text-slate-400 uppercase">Last Login</div>
            <div className="mt-1 font-semibold text-navy">
              {admin?.last_login_at
                ? new Date(admin.last_login_at).toLocaleString()
                : "Current session"}
            </div>
          </div>
        </div>
      </div>

      {/* Configurable Low Stock Threshold */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <SlidersHorizontal className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-navy">Inventory Alert Configuration</h2>
        </div>
        <p className="text-sm text-slate-500">
          Set a configurable minimum stock threshold and apply it across all existing inventory records.
          Products with available stock at or below this value will trigger Low Stock Alerts.
        </p>
        <form
          onSubmit={handleApplyThreshold}
          className="flex flex-col gap-3 sm:flex-row sm:items-end max-w-md"
        >
          <div className="flex-1">
            <label className="label-text">Minimum Stock Threshold (Units)</label>
            <input
              type="number"
              min="0"
              max="100000"
              required
              value={threshold}
              onChange={(e) => setThreshold(e.target.value)}
              className="input-field"
            />
          </div>
          <button type="submit" disabled={savingThreshold} className="btn-primary shrink-0">
            <Save className="h-4 w-4" />
            {savingThreshold ? "Applying..." : "Apply to All"}
          </button>
        </form>
      </div>

      {/* Live System & Database Status */}
      <div className="card p-6 space-y-4">
        <div className="flex items-center gap-2.5 border-b border-slate-100 pb-3">
          <Database className="h-5 w-5 text-primary" />
          <h2 className="text-base font-bold text-navy">System &amp; Database Status</h2>
        </div>

        {health ? (
          <div className="grid gap-4 sm:grid-cols-3 text-sm">
            <div className="rounded-xl bg-surface p-3.5">
              <div className="text-xs font-semibold text-slate-400 uppercase">API Status</div>
              <div className="mt-1 flex items-center gap-1.5 font-bold text-emerald-700">
                <CheckCircle2 className="h-4 w-4" />
                {health.status === "ok" ? "Connected" : "Degraded"}
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3.5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Database Engine</div>
              <div className="mt-1 font-bold text-navy uppercase">
                {health.database_engine}
                {health.using_sqlite_fallback && (
                  <span className="ml-2 text-[10px] font-semibold text-amber-700 normal-case">
                    (Fallback)
                  </span>
                )}
              </div>
            </div>
            <div className="rounded-xl bg-surface p-3.5">
              <div className="text-xs font-semibold text-slate-400 uppercase">Milestone</div>
              <div className="mt-1 font-bold text-primary">{health.milestone}</div>
            </div>
          </div>
        ) : (
          <p className="text-sm text-slate-500">Checking backend health...</p>
        )}

        {health?.using_sqlite_fallback && (
          <div className="rounded-xl border border-amber-200 bg-accent-soft p-3.5 text-xs text-amber-900">
            Running on local SQLite fallback because <code>DATABASE_URL</code> is blank in{" "}
            <code>backend/.env</code>. Import <code>database/schema.sql</code> and set your MySQL
            connection string in <code>backend/.env</code> to switch directly to MySQL 8.0.
          </div>
        )}
      </div>

      {/* Phase 2 Settings Placeholder */}
      <div className="card p-6 border-dashed border-2 border-slate-200 flex items-center justify-between gap-4">
        <div>
          <h3 className="text-sm font-bold text-navy">AI Agent &amp; Store Policy Settings</h3>
          <p className="text-xs text-slate-500 mt-1">
            LLM API keys, approval thresholds, notification webhooks, and store metadata.
          </p>
        </div>
        <PhaseBadge label="Phase 2" />
      </div>
    </div>
  );
}
