import { useMemo, useState } from "react";
import { Briefcase, RefreshCw, Search, Trash2, X } from "lucide-react";

export function AdminProjects({ projects = [], loading = false, onDelete }) {
  const [search, setSearch] = useState("");

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return projects;
    return projects.filter(
      (p) =>
        (p.name || "").toLowerCase().includes(q) ||
        (p.description || "").toLowerCase().includes(q) ||
        (p.status || "").toLowerCase().includes(q)
    );
  }, [projects, search]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-sand/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={15} />
          <input
            aria-label="Search trip plans"
            className="w-full rounded-xl border border-sand bg-cream/35 py-2 pl-9 pr-8 text-xs text-ink outline-none focus:border-teal focus:bg-white"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search saved trip blueprints..."
            type="search"
            value={search}
          />
          {search && (
            <button
              aria-label="Clear search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              onClick={() => setSearch("")}
              type="button"
            >
              <X size={14} />
            </button>
          )}
        </div>
        <span className="text-xs text-muted">
          <strong className="font-semibold tabular-nums text-ink">{filtered.length}</strong> saved plans
        </span>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-sand bg-white">
          <RefreshCw className="animate-spin text-teal" size={22} />
          <p className="mt-2.5 text-xs text-muted">Loading traveler trip plans...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-white p-8 text-center">
          <Briefcase className="text-muted/50" size={30} />
          <h3 className="mt-3 font-display text-base font-bold text-ink">No trip plans found</h3>
          <p className="mt-1 text-xs text-muted">
            Traveler blueprints created from dashboards appear here.
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-sand/80 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sand bg-cream/60 text-[11px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5">Trip Plan</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Configuration</th>
                  <th className="px-4 py-3.5">Created</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {filtered.map((proj) => {
                  const meta = proj.data || {};
                  const status = (proj.status || "draft").toLowerCase();
                  return (
                    <tr className="transition-colors hover:bg-cream/35" key={proj.id}>
                      <td className="px-5 py-3.5">
                        <p className="font-semibold text-ink">{proj.name}</p>
                        <p className="mt-0.5 text-[11px] text-muted">
                          {proj.description || "Custom holiday plan"}
                        </p>
                      </td>
                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-semibold capitalize ${
                            status === "confirmed" || status === "active"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-amber-50 text-amber-800"
                          }`}
                        >
                          {status}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 text-[11px] text-muted">
                        <div className="flex flex-wrap gap-1.5">
                          {meta.travelers && (
                            <span className="rounded-md bg-cream px-2 py-0.5 border border-sand/60 text-ink">
                              {meta.travelers} pax
                            </span>
                          )}
                          {meta.days && (
                            <span className="rounded-md bg-cream px-2 py-0.5 border border-sand/60 text-ink">
                              {meta.days} days
                            </span>
                          )}
                          {meta.budget && (
                            <span className="rounded-md bg-cream px-2 py-0.5 border border-sand/60 font-mono text-ink">
                              ₹{Number(meta.budget).toLocaleString("en-IN")}
                            </span>
                          )}
                          {!meta.travelers && !meta.days && !meta.budget && <span>—</span>}
                        </div>
                      </td>
                      <td className="px-4 py-3.5 font-mono text-[11px] text-muted">
                        {proj.created_at
                          ? new Date(proj.created_at).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          aria-label={`Delete plan ${proj.name}`}
                          className="rounded-lg p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                          onClick={() => onDelete(proj)}
                          title="Delete trip plan"
                          type="button"
                        >
                          <Trash2 size={14} />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}
