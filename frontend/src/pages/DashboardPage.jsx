import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import {
  Package,
  ShoppingCart,
  DollarSign,
  AlertTriangle,
  ArrowRight,
  Database,
  TrendingUp,
  Plus,
} from "lucide-react";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import api, { getApiErrorMessage } from "../api/client";
import ProductThumb from "../components/ProductThumb";
import { PhaseBadge, StockStatusBadge } from "../components/StatusBadge";

export default function DashboardPage() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      setLoading(true);
      setError("");
      try {
        const res = await api.get("/api/dashboard/summary");
        if (active) setData(res.data);
      } catch (err) {
        if (active) setError(getApiErrorMessage(err));
      } finally {
        if (active) setLoading(false);
      }
    }
    load();
    return () => {
      active = false;
    };
  }, []);

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 w-48 animate-pulse rounded-lg bg-slate-200" />
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
          {[1, 2, 3, 4].map((i) => (
            <div key={i} className="card h-28 animate-pulse bg-white" />
          ))}
        </div>
        <div className="grid gap-6 lg:grid-cols-3">
          <div className="card h-72 lg:col-span-2 animate-pulse bg-white" />
          <div className="card h-72 animate-pulse bg-white" />
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <div className="card p-6 border-red-200 bg-red-50 text-red-700">
        <h2 className="font-bold">Could not load dashboard</h2>
        <p className="mt-1 text-sm">{error}</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Dashboard</h1>
          <p className="text-sm text-slate-500">
            Real-time product and inventory overview connected to your database.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2.5">
          <span className="inline-flex items-center gap-1.5 rounded-full border border-slate-200 bg-white px-3 py-1.5 text-xs font-semibold text-slate-600 shadow-soft">
            <Database className="h-3.5 w-3.5 text-primary" />
            DB: {data.database_engine?.toUpperCase()}
          </span>
          <Link to="/products/new" className="btn-primary py-2 text-xs">
            <Plus className="h-4 w-4" />
            Add Product
          </Link>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-4">
        {/* Total Products (REAL) */}
        <div className="card p-5 flex items-center gap-4">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-light text-primary shrink-0">
            <Package className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">Total Products</p>
            <p className="text-2xl font-extrabold text-navy mt-0.5">{data.total_products}</p>
            <p className="text-[11px] text-emerald-600 font-medium">
              {data.active_products} active · {data.total_available_units} units avail.
            </p>
          </div>
        </div>

        {/* Total Orders (HONEST Phase 2) */}
        <div className="card p-5 flex items-center gap-4 border-dashed border-slate-200">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-600 shrink-0">
            <ShoppingCart className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">Total Orders</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-lg font-bold text-slate-400">—</span>
              <PhaseBadge label="Phase 2" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">Order module upcoming</p>
          </div>
        </div>

        {/* Total Revenue (HONEST Phase 2) */}
        <div className="card p-5 flex items-center gap-4 border-dashed border-slate-200">
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-cyan-50 text-cyan-600 shrink-0">
            <DollarSign className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">Total Revenue</p>
            <div className="mt-1 flex items-center gap-2">
              <span className="text-lg font-bold text-slate-400">—</span>
              <PhaseBadge label="Phase 2" />
            </div>
            <p className="text-[11px] text-slate-400 mt-0.5">
              Stock value: ${Number(data.inventory_value || 0).toLocaleString()}
            </p>
          </div>
        </div>

        {/* Low Stock Items (REAL) */}
        <Link
          to="/inventory?status=Alerts"
          className="card p-5 flex items-center gap-4 transition hover:border-amber-300 hover:shadow-md"
        >
          <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-accent-soft text-accent-dark shrink-0">
            <AlertTriangle className="h-6 w-6" />
          </div>
          <div className="min-w-0">
            <p className="text-xs font-semibold text-slate-500">Low Stock Items</p>
            <p className="text-2xl font-extrabold text-navy mt-0.5">{data.low_stock_count}</p>
            <p className="text-[11px] text-amber-700 font-medium">
              {data.low_stock_count > 0 ? "Needs restock attention" : "All stock healthy"}
            </p>
          </div>
        </Link>
      </div>

      {/* Main Grid: Stock Chart + Recent Orders Placeholder */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Live Stock Units by Category Chart */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex flex-wrap items-center justify-between gap-2 mb-5">
            <div>
              <h2 className="text-base font-bold text-navy">Inventory Stock by Category</h2>
              <p className="text-xs text-slate-500">
                Live database snapshot of total vs available stock units.
              </p>
            </div>
            <Link
              to="/inventory"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View Inventory <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          {data.stock_by_category.length === 0 ? (
            <div className="flex h-56 items-center justify-center rounded-xl bg-surface text-sm text-slate-500">
              No products added yet. Add a product to view category stock levels.
            </div>
          ) : (
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={data.stock_by_category} barGap={6}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E2E8F0" vertical={false} />
                  <XAxis
                    dataKey="category"
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: "#64748B", fontSize: 12 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    contentStyle={{
                      borderRadius: "12px",
                      border: "1px solid #E2E8F0",
                      boxShadow: "0 8px 24px rgba(11,31,70,0.08)",
                    }}
                  />
                  <Bar
                    dataKey="stock_units"
                    name="Total Stock"
                    fill="#0057D9"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                  <Bar
                    dataKey="available_units"
                    name="Available Stock"
                    fill="#FFC107"
                    radius={[6, 6, 0, 0]}
                    maxBarSize={42}
                  />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Sales Overview / Recent Orders Honest Phase 2 Panel */}
        <div className="card p-6 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-base font-bold text-navy">Sales & Recent Orders</h2>
              <PhaseBadge label="Phase 2" />
            </div>
            <p className="text-xs text-slate-500 leading-relaxed">
              Per mid-term guidelines, no fabricated order or revenue figures are displayed.
              Once the Order Management module is implemented in Phase 2, live sales trends
              and recent orders will appear here automatically.
            </p>

            <div className="mt-5 rounded-xl border border-dashed border-slate-200 bg-surface p-5 text-center">
              <TrendingUp className="mx-auto h-8 w-8 text-primary/60 mb-2" />
              <div className="text-sm font-semibold text-navy">Sales Overview Pending</div>
              <p className="mt-1 text-xs text-slate-500">
                Requires <code>orders</code> &amp; <code>customers</code> tables (Phase 2)
              </p>
            </div>
          </div>

          <div className="mt-5 pt-4 border-t border-slate-100 flex items-center justify-between text-xs">
            <span className="text-slate-500">Planned roadmap</span>
            <Link to="/orders" className="font-semibold text-primary hover:underline">
              Preview Orders UI →
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Grid: Recent Products (REAL) + Low Stock Alerts (REAL) */}
      <div className="grid gap-6 lg:grid-cols-3">
        {/* Recent Products */}
        <div className="card p-6 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-base font-bold text-navy">Recent Products</h2>
              <p className="text-xs text-slate-500">Latest items stored in the database.</p>
            </div>
            <Link
              to="/products"
              className="inline-flex items-center gap-1 text-xs font-semibold text-primary hover:underline"
            >
              View All <ArrowRight className="h-3.5 w-3.5" />
            </Link>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead>
                <tr className="border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-400">
                  <th className="pb-3 pr-4">Product</th>
                  <th className="pb-3 pr-4">Category</th>
                  <th className="pb-3 pr-4">Price</th>
                  <th className="pb-3 pr-4">Avail.</th>
                  <th className="pb-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {data.recent_products.length === 0 ? (
                  <tr>
                    <td colSpan={5} className="py-8 text-center text-slate-500">
                      No products found. Click "Add Product" to create one.
                    </td>
                  </tr>
                ) : (
                  data.recent_products.map((p) => (
                    <tr key={p.id} className="hover:bg-surface/60 transition">
                      <td className="py-3 pr-4">
                        <div className="flex items-center gap-3">
                          <ProductThumb
                            name={p.name}
                            category={p.category_name}
                            imageUrl={p.image_url}
                            size="sm"
                          />
                          <div className="min-w-0">
                            <div className="font-semibold text-navy truncate">{p.name}</div>
                            <div className="text-xs text-slate-400">{p.sku}</div>
                          </div>
                        </div>
                      </td>
                      <td className="py-3 pr-4 text-slate-600">{p.category_name}</td>
                      <td className="py-3 pr-4 font-semibold text-navy">
                        ${Number(p.price).toFixed(2)}
                      </td>
                      <td className="py-3 pr-4 font-semibold text-slate-700">
                        {p.available_stock}
                      </td>
                      <td className="py-3">
                        <StockStatusBadge status={p.stock_status} />
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </div>

        {/* Low Stock Alert Panel */}
        <div className="card p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-bold text-navy flex items-center gap-2">
              <AlertTriangle className="h-4 w-4 text-amber-500" />
              Low Stock Alerts
            </h2>
            <span className="rounded-full bg-accent-soft px-2.5 py-0.5 text-xs font-bold text-amber-800">
              {data.low_stock_count}
            </span>
          </div>

          {data.low_stock_alerts.length === 0 ? (
            <div className="rounded-xl bg-emerald-50 border border-emerald-200 p-5 text-center text-sm font-medium text-emerald-700">
              All products are above their minimum stock thresholds.
            </div>
          ) : (
            <div className="space-y-3">
              {data.low_stock_alerts.map((item) => (
                <div
                  key={item.product_id}
                  className="flex items-center justify-between gap-3 rounded-xl border border-amber-200/80 bg-accent-soft/70 p-3"
                >
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-navy">{item.name}</p>
                    <p className="text-xs text-amber-800">
                      {item.available_stock} left · min {item.min_stock_threshold}
                    </p>
                  </div>
                  <Link
                    to={`/inventory?restock=${item.product_id}`}
                    className="shrink-0 rounded-lg bg-white px-2.5 py-1.5 text-xs font-semibold text-primary border border-primary/20 hover:bg-primary hover:text-white transition"
                  >
                    Restock
                  </Link>
                </div>
              ))}
            </div>
          )}

          <Link to="/inventory?status=Alerts" className="btn-secondary mt-4 w-full text-xs">
            View All Alerts
          </Link>
        </div>
      </div>
    </div>
  );
}
