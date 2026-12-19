import React, { useEffect, useState, useCallback } from "react";
import { useSearchParams } from "react-router-dom";
import {
  AlertTriangle,
  Download,
  Search,
  SlidersHorizontal,
  Boxes,
  CheckCircle2,
  XCircle,
  X,
} from "lucide-react";
import api, { getApiErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import ProductThumb from "../components/ProductThumb";
import { StockStatusBadge } from "../components/StatusBadge";

const FILTER_TABS = ["All", "Alerts", "In Stock", "Low Stock", "Out of Stock"];

export default function InventoryPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [summary, setSummary] = useState(null);
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState(searchParams.get("status") || "All");
  const [loading, setLoading] = useState(true);

  // Stock edit modal
  const [editing, setEditing] = useState(null);
  const [stockForm, setStockForm] = useState({
    stock_quantity: 0,
    reserved_quantity: 0,
    min_stock_threshold: 10,
  });
  const [saving, setSaving] = useState(false);

  const loadInventory = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (search.trim()) params.search = search.trim();
      if (activeFilter !== "All") params.stock_status = activeFilter;
      const res = await api.get("/api/inventory", { params });
      setSummary(res.data);

      const restockId = searchParams.get("restock");
      if (restockId) {
        const match = (res.data.items || []).find(
          (i) => String(i.product_id) === String(restockId)
        );
        if (match) {
          openEditModal(match);
          searchParams.delete("restock");
          setSearchParams(searchParams, { replace: true });
        }
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to load inventory."), "error");
    } finally {
      setLoading(false);
    }
  }, [search, activeFilter, showToast]);

  useEffect(() => {
    const t = setTimeout(loadInventory, 180);
    return () => clearTimeout(t);
  }, [loadInventory]);

  const openEditModal = (item) => {
    setEditing(item);
    setStockForm({
      stock_quantity: item.stock_quantity,
      reserved_quantity: item.reserved_quantity,
      min_stock_threshold: item.min_stock_threshold,
    });
  };

  const handleSaveStock = async (e) => {
    e.preventDefault();
    if (!editing) return;
    if (Number(stockForm.reserved_quantity) > Number(stockForm.stock_quantity)) {
      showToast("Reserved quantity cannot exceed total stock.", "error");
      return;
    }
    setSaving(true);
    try {
      await api.patch(`/api/inventory/${editing.product_id}`, {
        stock_quantity: Number(stockForm.stock_quantity),
        reserved_quantity: Number(stockForm.reserved_quantity),
        min_stock_threshold: Number(stockForm.min_stock_threshold),
      });
      showToast(`Updated stock for "${editing.product_name}".`, "success");
      setEditing(null);
      window.dispatchEvent(new Event("storepro:data-changed"));
      loadInventory();
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to update stock."), "error");
    } finally {
      setSaving(false);
    }
  };

  const handleExportCsv = async () => {
    try {
      const res = await api.get("/api/inventory/export-csv", { responseType: "blob" });
      const url = window.URL.createObjectURL(new Blob([res.data], { type: "text/csv" }));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", "storepro_inventory.csv");
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
      showToast("Inventory exported to CSV.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "CSV export failed."), "error");
    }
  };

  const alertCount =
    (summary?.low_stock_count || 0) + (summary?.out_of_stock_count || 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Inventory</h1>
          <p className="text-sm text-slate-500">
            Monitor stock levels, available quantities, configurable thresholds, and low-stock alerts.
          </p>
        </div>
        <button onClick={handleExportCsv} className="btn-primary">
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      {/* Summary KPI Cards */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div className="card p-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-primary-light text-primary">
            <Boxes className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Total Stock Units</div>
            <div className="text-xl font-extrabold text-navy">
              {summary?.total_stock_units ?? "—"}
            </div>
            <div className="text-[11px] text-slate-400">
              {summary?.total_available_units ?? 0} available
            </div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-emerald-50 text-emerald-600">
            <CheckCircle2 className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">In Stock SKUs</div>
            <div className="text-xl font-extrabold text-navy">
              {summary?.in_stock_count ?? "—"}
            </div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-accent-soft text-accent-dark">
            <AlertTriangle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Low Stock SKUs</div>
            <div className="text-xl font-extrabold text-navy">
              {summary?.low_stock_count ?? "—"}
            </div>
          </div>
        </div>
        <div className="card p-4 flex items-center gap-3.5">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-red-50 text-red-600">
            <XCircle className="h-5 w-5" />
          </div>
          <div>
            <div className="text-xs font-semibold text-slate-500">Out of Stock SKUs</div>
            <div className="text-xl font-extrabold text-navy">
              {summary?.out_of_stock_count ?? "—"}
            </div>
          </div>
        </div>
      </div>

      {/* Prominent Yellow Low Stock Alert Banner */}
      {alertCount > 0 && (
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between rounded-2xl border border-amber-300 bg-accent-soft px-5 py-4 shadow-soft">
          <div className="flex items-start gap-3">
            <div className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-accent text-navy">
              <AlertTriangle className="h-5 w-5" />
            </div>
            <div>
              <h2 className="text-sm font-bold text-navy">
                Low Stock Alert — {alertCount} product{alertCount > 1 ? "s" : ""} need attention
              </h2>
              <p className="text-xs text-amber-900 mt-0.5">
                {summary.low_stock_count} product(s) are at or below their minimum stock threshold
                and {summary.out_of_stock_count} product(s) are out of stock.
              </p>
            </div>
          </div>
          <button
            onClick={() => setActiveFilter("Alerts")}
            className="btn-primary text-xs shrink-0 py-2"
          >
            View Details
          </button>
        </div>
      )}

      {/* Table Card */}
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center lg:justify-between">
          <div className="flex flex-wrap gap-1.5">
            {FILTER_TABS.map((tab) => (
              <button
                key={tab}
                onClick={() => setActiveFilter(tab)}
                className={`rounded-lg px-3 py-1.5 text-xs font-semibold transition ${
                  activeFilter === tab
                    ? "bg-primary text-white shadow-sm"
                    : "bg-surface text-slate-600 hover:bg-slate-200/70"
                }`}
              >
                {tab}
              </button>
            ))}
          </div>

          <div className="relative w-full lg:w-72">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search product or SKU..."
              className="input-field pl-10 py-2"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-surface/70 border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Total Stock</th>
                <th className="px-5 py-3.5">Reserved</th>
                <th className="px-5 py-3.5">Available</th>
                <th className="px-5 py-3.5">Min Threshold</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3].map((i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-5 py-4">
                      <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : (summary?.items || []).length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-10 text-center text-slate-500">
                    No inventory items match the selected filter.
                  </td>
                </tr>
              ) : (
                summary.items.map((item) => (
                  <tr key={item.product_id} className="hover:bg-surface/50 transition">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProductThumb
                          name={item.product_name}
                          category={item.category_name}
                          imageUrl={item.image_url}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-navy truncate max-w-[220px]">
                            {item.product_name}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">{item.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{item.category_name}</td>
                    <td className="px-5 py-3.5 font-semibold text-navy">{item.stock_quantity}</td>
                    <td className="px-5 py-3.5 text-slate-500">{item.reserved_quantity}</td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`font-extrabold ${
                          item.stock_status === "Out of Stock"
                            ? "text-red-600"
                            : item.stock_status === "Low Stock"
                            ? "text-amber-600"
                            : "text-emerald-700"
                        }`}
                      >
                        {item.available_stock}
                      </span>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{item.min_stock_threshold}</td>
                    <td className="px-5 py-3.5">
                      <StockStatusBadge status={item.stock_status} />
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <button
                        onClick={() => openEditModal(item)}
                        className="inline-flex items-center gap-1.5 rounded-lg border border-primary/20 bg-primary-light px-3 py-1.5 text-xs font-semibold text-primary transition hover:bg-primary hover:text-white"
                      >
                        <SlidersHorizontal className="h-3.5 w-3.5" />
                        Update Stock
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Update Stock Modal */}
      {editing && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/45 backdrop-blur-[2px] p-4">
          <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-100">
            <div className="flex items-start justify-between gap-3 mb-4">
              <div>
                <h3 className="text-lg font-bold text-navy">Update Stock</h3>
                <p className="text-xs text-slate-500">
                  {editing.product_name} ({editing.sku})
                </p>
              </div>
              <button
                onClick={() => setEditing(null)}
                className="rounded-lg p-1 text-slate-400 hover:bg-slate-100"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <form onSubmit={handleSaveStock} className="space-y-4">
              <div>
                <label className="label-text">Total Stock Quantity</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={stockForm.stock_quantity}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, stock_quantity: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Reserved Quantity</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={stockForm.reserved_quantity}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, reserved_quantity: e.target.value })
                  }
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Minimum Stock Threshold (Alert Rule)</label>
                <input
                  type="number"
                  min="0"
                  required
                  value={stockForm.min_stock_threshold}
                  onChange={(e) =>
                    setStockForm({ ...stockForm, min_stock_threshold: e.target.value })
                  }
                  className="input-field"
                />
              </div>

              <div className="rounded-xl bg-surface p-3 text-xs flex items-center justify-between">
                <span className="text-slate-500">Calculated Available Stock:</span>
                <span className="text-base font-extrabold text-primary">
                  {Math.max(
                    0,
                    Number(stockForm.stock_quantity || 0) -
                      Number(stockForm.reserved_quantity || 0)
                  )}{" "}
                  units
                </span>
              </div>

              <div className="flex justify-end gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setEditing(null)}
                  className="btn-secondary"
                >
                  Cancel
                </button>
                <button type="submit" disabled={saving} className="btn-primary">
                  {saving ? "Updating..." : "Save Stock"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
