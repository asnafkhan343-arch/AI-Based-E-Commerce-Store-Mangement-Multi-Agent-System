import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft, Upload, Plus, Save, Image as ImageIcon } from "lucide-react";
import api, { getApiErrorMessage } from "../api/client";
import { useToast } from "../context/ToastContext";
import ProductThumb from "../components/ProductThumb";

const EMPTY_FORM = {
  name: "",
  sku: "",
  description: "",
  category_id: "",
  price: "",
  stock_quantity: "0",
  reserved_quantity: "0",
  min_stock_threshold: "10",
  image_url: "",
  status: "Active",
};

export default function ProductFormPage() {
  const { id } = useParams();
  const isEdit = Boolean(id);
  const navigate = useNavigate();
  const { showToast } = useToast();

  const [form, setForm] = useState(EMPTY_FORM);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(isEdit);
  const [saving, setSaving] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");

  // Inline quick add category
  const [showNewCat, setShowNewCat] = useState(false);
  const [newCatName, setNewCatName] = useState("");
  const [creatingCat, setCreatingCat] = useState(false);

  const loadCategories = async () => {
    const res = await api.get("/api/categories");
    setCategories(res.data || []);
    return res.data || [];
  };

  useEffect(() => {
    async function init() {
      try {
        const cats = await loadCategories();
        if (isEdit) {
          const res = await api.get(`/api/products/${id}`);
          const p = res.data;
          setForm({
            name: p.name,
            sku: p.sku,
            description: p.description || "",
            category_id: String(p.category_id),
            price: String(p.price),
            stock_quantity: String(p.stock_quantity),
            reserved_quantity: String(p.reserved_quantity),
            min_stock_threshold: String(p.min_stock_threshold),
            image_url: p.image_url || "",
            status: p.status,
          });
        } else if (cats.length > 0) {
          setForm((prev) => ({ ...prev, category_id: String(cats[0].id) }));
        }
      } catch (err) {
        setError(getApiErrorMessage(err, "Could not load product details."));
      } finally {
        setLoading(false);
      }
    }
    init();
  }, [id, isEdit]);

  const handleChange = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
  };

  const handleImageUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append("file", file);
      const res = await api.post("/api/products/upload-image", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      handleChange("image_url", res.data.image_url);
      showToast("Product image uploaded.", "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Image upload failed."), "error");
    } finally {
      setUploading(false);
    }
  };

  const handleCreateCategory = async () => {
    if (!newCatName.trim()) return;
    setCreatingCat(true);
    try {
      const res = await api.post("/api/categories", { name: newCatName.trim() });
      await loadCategories();
      handleChange("category_id", String(res.data.id));
      setNewCatName("");
      setShowNewCat(false);
      showToast(`Category "${res.data.name}" added.`, "success");
    } catch (err) {
      showToast(getApiErrorMessage(err, "Could not create category."), "error");
    } finally {
      setCreatingCat(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const stockNum = Number(form.stock_quantity);
    const reservedNum = Number(form.reserved_quantity);
    if (reservedNum > stockNum) {
      setError("Reserved stock cannot exceed total stock quantity.");
      return;
    }
    if (!form.category_id) {
      setError("Please select or create a category.");
      return;
    }

    const payload = {
      name: form.name.trim(),
      sku: form.sku.trim().toUpperCase(),
      description: form.description.trim(),
      category_id: Number(form.category_id),
      price: Number(form.price),
      stock_quantity: stockNum,
      reserved_quantity: reservedNum,
      min_stock_threshold: Number(form.min_stock_threshold),
      image_url: form.image_url.trim() || null,
      status: form.status,
    };

    setSaving(true);
    try {
      if (isEdit) {
        await api.put(`/api/products/${id}`, payload);
        showToast("Product updated successfully.", "success");
      } else {
        await api.post("/api/products", payload);
        showToast("Product created successfully.", "success");
      }
      window.dispatchEvent(new Event("storepro:data-changed"));
      navigate("/products");
    } catch (err) {
      setError(getApiErrorMessage(err, "Could not save product."));
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="card p-10 text-center text-sm text-slate-500">Loading product...</div>;
  }

  const selectedCategoryName =
    categories.find((c) => String(c.id) === String(form.category_id))?.name || "";

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center gap-3">
        <Link to="/products" className="btn-secondary p-2.5">
          <ArrowLeft className="h-4 w-4" />
        </Link>
        <div>
          <h1 className="text-2xl font-extrabold text-navy tracking-tight">
            {isEdit ? "Edit Product" : "Add New Product"}
          </h1>
          <p className="text-sm text-slate-500">
            {isEdit
              ? "Update product details and synchronized inventory settings."
              : "Add a product record to the MySQL/SQLite database with initial stock."}
          </p>
        </div>
      </div>

      {error && (
        <div className="rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSubmit} className="grid gap-6 lg:grid-cols-3">
        {/* Left Preview & Image Card */}
        <div className="card p-6 space-y-5 h-fit">
          <h2 className="text-base font-bold text-navy flex items-center gap-2">
            <ImageIcon className="h-4 w-4 text-primary" />
            Product Image
          </h2>

          <div className="flex flex-col items-center justify-center rounded-2xl border-2 border-dashed border-slate-200 bg-surface p-6 text-center">
            <ProductThumb
              name={form.name || "Product"}
              category={selectedCategoryName}
              imageUrl={form.image_url}
              size="lg"
            />
            <p className="mt-3 text-xs text-slate-500">
              Upload JPG, PNG, WEBP, or GIF (max 5 MB)
            </p>
            <label className="btn-secondary mt-3 cursor-pointer text-xs py-2">
              <Upload className="h-3.5 w-3.5" />
              {uploading ? "Uploading..." : "Upload Image"}
              <input
                type="file"
                accept=".jpg,.jpeg,.png,.webp,.gif"
                className="hidden"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          </div>

          <div>
            <label className="label-text">Or Image URL</label>
            <input
              type="text"
              value={form.image_url}
              onChange={(e) => handleChange("image_url", e.target.value)}
              placeholder="https://example.com/product.jpg"
              className="input-field"
            />
          </div>

          <div className="rounded-xl bg-surface p-3.5 text-xs text-slate-500 space-y-1">
            <div className="font-semibold text-navy">Available Stock Preview</div>
            <div className="text-lg font-extrabold text-primary">
              {Math.max(0, Number(form.stock_quantity || 0) - Number(form.reserved_quantity || 0))}{" "}
              <span className="text-xs font-medium text-slate-500">units</span>
            </div>
            <div>
              Alert triggers at ≤ <strong>{form.min_stock_threshold || 0}</strong> units
            </div>
          </div>
        </div>

        {/* Right Form Details */}
        <div className="card p-6 lg:col-span-2 space-y-5">
          <h2 className="text-base font-bold text-navy">Product Information</h2>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="sm:col-span-2">
              <label className="label-text">Product Name *</label>
              <input
                required
                minLength={2}
                value={form.name}
                onChange={(e) => handleChange("name", e.target.value)}
                placeholder="e.g., Wireless Headphones"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">SKU *</label>
              <input
                required
                minLength={2}
                value={form.sku}
                onChange={(e) => handleChange("sku", e.target.value.toUpperCase())}
                placeholder="e.g., EL-1004"
                className="input-field font-mono"
              />
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                  Category *
                </label>
                <button
                  type="button"
                  onClick={() => setShowNewCat((prev) => !prev)}
                  className="inline-flex items-center gap-1 text-[11px] font-semibold text-primary hover:underline"
                >
                  <Plus className="h-3 w-3" /> Add Category
                </button>
              </div>
              <select
                required
                value={form.category_id}
                onChange={(e) => handleChange("category_id", e.target.value)}
                className="input-field"
              >
                <option value="">Select category</option>
                {categories.map((cat) => (
                  <option key={cat.id} value={cat.id}>
                    {cat.name}
                  </option>
                ))}
              </select>
            </div>

            {showNewCat && (
              <div className="sm:col-span-2 flex gap-2 rounded-xl border border-primary/20 bg-primary-light/50 p-3">
                <input
                  type="text"
                  value={newCatName}
                  onChange={(e) => setNewCatName(e.target.value)}
                  placeholder="New category name (e.g., Home Office)"
                  className="input-field"
                />
                <button
                  type="button"
                  onClick={handleCreateCategory}
                  disabled={creatingCat}
                  className="btn-primary shrink-0 text-xs"
                >
                  {creatingCat ? "Adding..." : "Save"}
                </button>
              </div>
            )}

            <div className="sm:col-span-2">
              <label className="label-text">Description</label>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => handleChange("description", e.target.value)}
                placeholder="Write a clear, concise description of the product..."
                className="input-field resize-none"
              />
            </div>

            <div>
              <label className="label-text">Price ($) *</label>
              <input
                required
                type="number"
                step="0.01"
                min="0"
                value={form.price}
                onChange={(e) => handleChange("price", e.target.value)}
                placeholder="99.00"
                className="input-field"
              />
            </div>

            <div>
              <label className="label-text">Product Status *</label>
              <select
                value={form.status}
                onChange={(e) => handleChange("status", e.target.value)}
                className="input-field"
              >
                <option value="Active">Active</option>
                <option value="Draft">Draft</option>
                <option value="Inactive">Inactive</option>
              </select>
            </div>
          </div>

          <div className="border-t border-slate-100 pt-5">
            <h3 className="text-sm font-bold text-navy mb-3">Linked Inventory Settings</h3>
            <div className="grid gap-4 sm:grid-cols-3">
              <div>
                <label className="label-text">Stock Quantity *</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.stock_quantity}
                  onChange={(e) => handleChange("stock_quantity", e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Reserved Stock</label>
                <input
                  type="number"
                  min="0"
                  value={form.reserved_quantity}
                  onChange={(e) => handleChange("reserved_quantity", e.target.value)}
                  className="input-field"
                />
              </div>
              <div>
                <label className="label-text">Min Stock Threshold *</label>
                <input
                  required
                  type="number"
                  min="0"
                  value={form.min_stock_threshold}
                  onChange={(e) => handleChange("min_stock_threshold", e.target.value)}
                  className="input-field"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-end gap-3 border-t border-slate-100 pt-5">
            <Link to="/products" className="btn-secondary">
              Cancel
            </Link>
            <button type="submit" disabled={saving} className="btn-primary">
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : isEdit ? "Update Product" : "Create Product"}
            </button>
          </div>
        </div>
      </form>
    </div>
  );
}
