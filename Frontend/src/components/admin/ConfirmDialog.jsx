import { useEffect } from "react";
import { AlertTriangle, X } from "lucide-react";

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = "Confirm",
  cancelLabel = "Cancel",
  tone = "danger", // "danger" | "primary"
  loading = false,
  onConfirm,
  onCancel,
}) {
  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape" && !loading) onCancel();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, loading, onCancel]);

  if (!open) return null;

  return (
    <div
      aria-labelledby="confirm-dialog-title"
      aria-modal="true"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
      role="dialog"
    >
      <div className="w-full max-w-md rounded-2xl border border-sand bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
        <div className="flex items-start justify-between gap-4">
          <div className="flex items-start gap-3">
            <div
              className={`flex h-10 w-10 shrink-0 items-center justify-center rounded-xl ${
                tone === "danger" ? "bg-rose-100 text-rose-600" : "bg-teal/10 text-teal"
              }`}
            >
              <AlertTriangle size={20} />
            </div>
            <div>
              <h3 className="font-display text-base font-bold text-ink" id="confirm-dialog-title">
                {title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-muted">{description}</p>
            </div>
          </div>
          <button
            aria-label="Close dialog"
            className="rounded-lg p-1 text-muted transition hover:bg-sand/40 hover:text-ink"
            disabled={loading}
            onClick={onCancel}
            type="button"
          >
            <X size={16} />
          </button>
        </div>

        <div className="mt-6 flex items-center justify-end gap-2.5">
          <button
            className="rounded-xl border border-sand bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:bg-sand/30 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal"
            disabled={loading}
            onClick={onCancel}
            type="button"
          >
            {cancelLabel}
          </button>
          <button
            className={`rounded-xl px-4 py-2 text-xs font-semibold text-white shadow-xs transition focus-visible:outline-none focus-visible:ring-2 disabled:opacity-50 ${
              tone === "danger"
                ? "bg-rose-600 hover:bg-rose-700 focus-visible:ring-rose-500"
                : "bg-teal hover:bg-teal-hover focus-visible:ring-teal"
            }`}
            disabled={loading}
            onClick={onConfirm}
            type="button"
          >
            {loading ? "Processing..." : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}
