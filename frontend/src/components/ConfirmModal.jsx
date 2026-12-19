import React from "react";
import { AlertTriangle, X } from "lucide-react";

export default function ConfirmModal({
  open,
  title = "Confirm Action",
  message = "Are you sure you want to proceed?",
  confirmLabel = "Yes, Confirm",
  cancelLabel = "Cancel",
  variant = "primary",
  loading = false,
  onConfirm,
  onCancel,
}) {
  if (!open) return null;

  const isDanger = variant === "danger";

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-navy/45 backdrop-blur-[2px] p-4">
      <div className="w-full max-w-md rounded-2xl bg-white p-6 shadow-2xl border border-slate-100 animate-in fade-in zoom-in-95">
        <div className="flex justify-end">
          <button
            onClick={onCancel}
            disabled={loading}
            className="rounded-lg p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600"
            aria-label="Close modal"
          >
            <X className="h-5 w-5" />
          </button>
        </div>
        <div className="flex flex-col items-center text-center -mt-3">
          <div
            className={`mb-4 flex h-14 w-14 items-center justify-center rounded-full ${
              isDanger ? "bg-red-50 text-red-600" : "bg-accent-soft text-accent-dark"
            }`}
          >
            <AlertTriangle className="h-7 w-7" />
          </div>
          <h3 className="text-lg font-bold text-navy">{title}</h3>
          <p className="mt-2 text-sm text-slate-500 leading-relaxed">{message}</p>
        </div>
        <div className="mt-6 flex items-center justify-center gap-3">
          <button
            type="button"
            onClick={onConfirm}
            disabled={loading}
            className={isDanger ? "btn-danger min-w-[130px]" : "btn-primary min-w-[130px]"}
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
          <button
            type="button"
            onClick={onCancel}
            disabled={loading}
            className="btn-secondary min-w-[110px]"
          >
            {cancelLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
