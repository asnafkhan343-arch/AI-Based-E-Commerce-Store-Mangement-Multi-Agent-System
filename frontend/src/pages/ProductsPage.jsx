import React, { useEffect, useState, useCallback } from "react";
import { Link, useSearchParams } from "react-router-dom";
import {
  Plus,
  Search,
  Pencil,
  Trash2,
  ChevronLeft,
  ChevronRight,
  PackageOpen,
} from "lucide-react";
import api, { getApiErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import ProductThumb from "../components/ProductThumb";
import { ProductStatusBadge, StockStatusBadge } from "../components/StatusBadge";
import ConfirmModal from "../components/ConfirmModal";

export default function ProductsPage() {
  const { showToast } = useToast();
  const [searchParams, setSearchParams] = useSearchParams();

  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [total, setTotal] = useState(0);
  const [totalPages, setTotalPages] = useState(1);
  const [page, setPage] = useState(1);
  const pageSize = 8;

  const [search, setSearch] = useState(searchParams.get("search") || "");
  const [categoryId, setCategoryId] = useState("All");
  const [statusFilter, setStatusFilter] = useState("All");
  const [stockFilter, setStockFilter] = useState("All");

  const [loading, setLoading] = useState(true);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    const q = searchParams.get("search");
    if (q !== null && q !== search) {
      setSearch(q);
      setPage(1);
    }
  }, [searchParams]);

  useEffect(() => {
    api
      .get("/api/categories")
      .then((res) => setCategories(res.data || []))
      .catch(() => {});
  }, []);

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = { page, page_size: pageSize };
      if (search.trim()) params.search = search.trim();
      if (categoryId !== "All") params.category_id = Number(categoryId);
      if (statusFilter !== "All") params.status = statusFilter;
      if (stockFilter !== "All") params.stock_filter = stockFilter;

      const res = await api.get("/api/products", { params });
      setProducts(res.data.items || []);
      setTotal(res.data.total || 0);
      setTotalPages(res.data.total_pages || 1);
    } catch (err) {
      showToast(getApiErrorMessage(err, "Failed to load products."), "error");
    } finally {
      setLoading(false);
    }
  }, [page, search, categoryId, statusFilter, stockFilter, showToast]);

  useEffect(() => {
    const timer = setTimeout(fetchProducts, 200);
    return () => clearTimeout(timer);
  }, [fetchProducts]);

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await api.delete(`/api/products/${deleteTarget.id}`);
      showToast(`Deleted "${deleteTarget.name}".`, "success");
      setDeleteTarget(null);
      window.dispatchEvent(new Event("storepro:data-changed"));
      if (products.length === 1 && page > 1) {
        setPage((p) => p - 1);
      } else {
        fetchProducts();
      }
    } catch (err) {
      showToast(getApiErrorMessage(err, "Could not delete product."), "error");
    } finally {
      setDeleting(false);
    }
  };

  const handleResetFilters = () => {
    setSearch("");
    setCategoryId("All");
    setStatusFilter("All");
    setStockFilter("All");
    setPage(1);
    setSearchParams({});
  };

  const startIdx = total === 0 ? 0 : (page - 1) * pageSize + 1;
  const endIdx = Math.min(total, page * pageSize);

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">Products</h1>
          <p className="text-sm text-slate-500">
            Manage store products, categories, pricing, images, and stock linkage.
          </p>
        </div>
        <Link to="/products/new" className="btn-primary">
          <Plus className="h-4 w-4" />
          Add Product
        </Link>
      </div>

      {/* Filters & Table Card */}
      <div className="card overflow-hidden">
        <div className="flex flex-col gap-3 border-b border-slate-100 p-4 sm:p-5 lg:flex-row lg:items-center">
          <div className="relative flex-1">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              type="text"
              value={search}
              onChange={(e) => {
                setSearch(e.target.value);
                setPage(1);
              }}
              placeholder="Search products by name, SKU, or description..."
              className="input-field pl-10"
            />
          </div>

          <div className="flex flex-wrap gap-2.5">
            <select
              value={categoryId}
              onChange={(e) => {
                setCategoryId(e.target.value);
                setPage(1);
              }}
              className="input-field w-auto min-w-[150px]"
            >
              <option value="All">All Categories</option>
              {categories.map((cat) => (
                <option key={cat.id} value={cat.id}>
                  {cat.name}
                </option>
              ))}
            </select>

            <select
              value={statusFilter}
              onChange={(e) => {
                setStatusFilter(e.target.value);
                setPage(1);
              }}
              className="input-field w-auto min-w-[130px]"
            >
              <option value="All">All Status</option>
              <option value="Active">Active</option>
              <option value="Draft">Draft</option>
              <option value="Inactive">Inactive</option>
            </select>

            <select
              value={stockFilter}
              onChange={(e) => {
                setStockFilter(e.target.value);
                setPage(1);
              }}
              className="input-field w-auto min-w-[135px]"
            >
              <option value="All">All Stock</option>
              <option value="In Stock">In Stock</option>
              <option value="Low Stock">Low Stock</option>
              <option value="Out of Stock">Out of Stock</option>
            </select>

            {(search || categoryId !== "All" || statusFilter !== "All" || stockFilter !== "All") && (
              <button onClick={handleResetFilters} className="btn-secondary text-xs py-2">
                Clear
              </button>
            )}
          </div>
        </div>

        {/* Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="bg-surface/70 border-b border-slate-100 text-xs font-semibold uppercase tracking-wide text-slate-500">
                <th className="px-5 py-3.5">#</th>
                <th className="px-5 py-3.5">Product</th>
                <th className="px-5 py-3.5">Category</th>
                <th className="px-5 py-3.5">Price</th>
                <th className="px-5 py-3.5">Stock</th>
                <th className="px-5 py-3.5">Status</th>
                <th className="px-5 py-3.5">Stock Alert</th>
                <th className="px-5 py-3.5 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loading ? (
                [1, 2, 3, 4].map((i) => (
                  <tr key={i}>
                    <td colSpan={8} className="px-5 py-4">
                      <div className="h-8 animate-pulse rounded-lg bg-slate-100" />
                    </td>
                  </tr>
                ))
              ) : products.length === 0 ? (
                <tr>
                  <td colSpan={8} className="px-5 py-12 text-center">
                    <PackageOpen className="mx-auto h-10 w-10 text-slate-300 mb-2" />
                    <p className="text-sm font-semibold text-slate-600">No products found</p>
                    <p className="text-xs text-slate-400 mt-1">
                      Try adjusting your search/filters or add a new product.
                    </p>
                  </td>
                </tr>
              ) : (
                products.map((p, idx) => (
                  <tr key={p.id} className="hover:bg-surface/50 transition">
                    <td className="px-5 py-3.5 text-slate-400 font-medium">
                      {startIdx + idx}
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <ProductThumb
                          name={p.name}
                          category={p.category_name}
                          imageUrl={p.image_url}
                        />
                        <div className="min-w-0">
                          <div className="font-semibold text-navy truncate max-w-[230px]">
                            {p.name}
                          </div>
                          <div className="text-xs text-slate-400 font-mono">{p.sku}</div>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-slate-600">{p.category_name}</td>
                    <td className="px-5 py-3.5 font-semibold text-navy">
                      ${Number(p.price).toFixed(2)}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`font-bold ${
                          p.stock_status === "Out of Stock"
                            ? "text-red-600"
                            : p.stock_status === "Low Stock"
                            ? "text-amber-600"
                            : "text-navy"
                        }`}
                      >
                        {p.stock_quantity}
                      </span>
                      {p.reserved_quantity > 0 && (
                        <span className="block text-[11px] text-slate-400">
                          {p.available_stock} avail.
                        </span>
                      )}
                    </td>
                    <td className="px-5 py-3.5">
                      <ProductStatusBadge status={p.status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <StockStatusBadge status={p.stock_status} />
                    </td>
                    <td className="px-5 py-3.5">
                      <div className="flex items-center justify-end gap-1.5">
                        <Link
                          to={`/products/${p.id}/edit`}
                          className="rounded-lg p-2 text-primary hover:bg-primary-light transition"
                          title="Edit product"
                        >
                          <Pencil className="h-4 w-4" />
                        </Link>
                        <button
                          onClick={() => setDeleteTarget(p)}
                          className="rounded-lg p-2 text-red-500 hover:bg-red-50 transition"
                          title="Delete product"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        {/* Pagination Footer */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between border-t border-slate-100 px-5 py-3.5 text-xs text-slate-500">
          <div>
            Showing <span className="font-semibold text-navy">{startIdx}</span>–
            <span className="font-semibold text-navy">{endIdx}</span> of{" "}
            <span className="font-semibold text-navy">{total}</span> products
          </div>
          <div className="flex items-center gap-2">
            <button
              onClick={() => setPage((p) => Math.max(1, p - 1))}
              disabled={page <= 1}
              className="btn-secondary px-2.5 py-1.5 text-xs"
            >
              <ChevronLeft className="h-4 w-4" /> Prev
            </button>
            <span className="font-semibold text-navy px-2">
              Page {page} / {totalPages}
            </span>
            <button
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
              disabled={page >= totalPages}
              className="btn-secondary px-2.5 py-1.5 text-xs"
            >
              Next <ChevronRight className="h-4 w-4" />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete Product"
        message={
          deleteTarget
            ? `Are you sure you want to permanently delete "${deleteTarget.name}" (${deleteTarget.sku}) and its linked inventory record?`
            : ""
        }
        confirmLabel="Yes, Delete"
        variant="danger"
        loading={deleting}
        onConfirm={handleConfirmDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
