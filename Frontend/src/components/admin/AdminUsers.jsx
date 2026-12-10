import { useMemo, useState } from "react";
import { RefreshCw, Search, Shield, UserCheck, UserX, X } from "lucide-react";

export function AdminUsers({
  users = [],
  currentUserId,
  loading = false,
  onToggleRole,
  onToggleStatus,
}) {
  const [search, setSearch] = useState("");
  const [roleFilter, setRoleFilter] = useState("all"); // all | admin | user | suspended

  const filtered = useMemo(() => {
    return users.filter((u) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (u.email || "").toLowerCase().includes(q) ||
        (u.username || "").toLowerCase().includes(q) ||
        (u.full_name || "").toLowerCase().includes(q);

      if (!matchesSearch) return false;
      if (roleFilter === "admin") return u.role === "admin";
      if (roleFilter === "user") return u.role !== "admin";
      if (roleFilter === "suspended") return u.status === "suspended" || u.is_active === false;
      return true;
    });
  }, [users, search, roleFilter]);

  return (
    <div className="space-y-5">
      <div className="flex flex-col gap-3 rounded-2xl border border-sand/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="relative flex-1 sm:max-w-sm">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={15} />
          <input
            aria-label="Search users"
            className="w-full rounded-xl border border-sand bg-cream/35 py-2 pl-9 pr-8 text-xs text-ink outline-none focus:border-teal focus:bg-white"
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, username, or email..."
            type="search"
            value={search}
          />
          {search && (
            <button
              aria-label="Clear user search"
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
              onClick={() => setSearch("")}
              type="button"
            >
              <X size={14} />
            </button>
          )}
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {[
            { id: "all", label: "All Accounts" },
            { id: "admin", label: "Admins" },
            { id: "user", label: "Travelers" },
            { id: "suspended", label: "Suspended" },
          ].map((tab) => (
            <button
              className={`rounded-full px-3 py-1 text-xs font-semibold transition ${
                roleFilter === tab.id
                  ? "bg-teal text-cream"
                  : "bg-sand/30 text-ink/75 hover:bg-sand/60"
              }`}
              key={tab.id}
              onClick={() => setRoleFilter(tab.id)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="flex min-h-[240px] flex-col items-center justify-center rounded-2xl border border-sand bg-white">
          <RefreshCw className="animate-spin text-teal" size={22} />
          <p className="mt-2.5 text-xs text-muted">Loading user directory...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-sand bg-white p-10 text-center text-xs text-muted">
          No user accounts match your filter.
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-sand/80 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sand bg-cream/60 text-[11px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5">Account</th>
                  <th className="px-4 py-3.5">Role</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5">Joined</th>
                  <th className="px-5 py-3.5 text-right">Access Controls</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {filtered.map((account) => {
                  const isSelf = String(account.id) === String(currentUserId);
                  const isSuspended = account.status === "suspended" || account.is_active === false;
                  const isAccAdmin = account.role === "admin";

                  return (
                    <tr className="transition-colors hover:bg-cream/35" key={account.id}>
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3">
                          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-teal/10 font-display text-xs font-bold text-teal">
                            {(account.full_name || account.username || "U")[0].toUpperCase()}
                          </div>
                          <div>
                            <p className="font-semibold text-ink">
                              {account.full_name || account.username}
                              {isSelf && (
                                <span className="ml-2 rounded-full bg-sand/60 px-2 py-0.5 text-[10px] font-medium text-muted">
                                  You
                                </span>
                              )}
                            </p>
                            <p className="text-[11px] text-muted">
                              @{account.username} · {account.email}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isAccAdmin
                              ? "bg-amber-100/80 text-amber-900"
                              : "bg-sand/45 text-ink/80"
                          }`}
                        >
                          {isAccAdmin && <Shield size={11} />}
                          {isAccAdmin ? "Admin" : "Traveler"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5">
                        <span
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                            isSuspended
                              ? "bg-rose-50 text-rose-700"
                              : "bg-emerald-50 text-emerald-700"
                          }`}
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isSuspended ? "bg-rose-600" : "bg-emerald-600"
                            }`}
                          />
                          {isSuspended ? "Suspended" : "Active"}
                        </span>
                      </td>

                      <td className="px-4 py-3.5 font-mono text-[11px] text-muted">
                        {account.created_at
                          ? new Date(account.created_at).toLocaleDateString("en-IN", {
                              day: "2-digit",
                              month: "short",
                              year: "numeric",
                            })
                          : "—"}
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1.5">
                          <button
                            className="rounded-lg border border-sand px-2.5 py-1 text-[11px] font-semibold text-ink transition hover:border-teal hover:text-teal disabled:cursor-not-allowed disabled:opacity-40"
                            disabled={isSelf}
                            onClick={() => onToggleRole(account)}
                            title={isSelf ? "Cannot change your own role" : "Switch role"}
                            type="button"
                          >
                            {isAccAdmin ? "Make Traveler" : "Make Admin"}
                          </button>

                          <button
                            aria-label={isSuspended ? "Activate user" : "Suspend user"}
                            className={`inline-flex items-center gap-1 rounded-lg px-2.5 py-1 text-[11px] font-semibold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                              isSuspended
                                ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                                : "bg-rose-50 text-rose-700 hover:bg-rose-100"
                            }`}
                            disabled={isSelf}
                            onClick={() => onToggleStatus(account)}
                            type="button"
                          >
                            {isSuspended ? (
                              <>
                                <UserCheck size={12} /> Activate
                              </>
                            ) : (
                              <>
                                <UserX size={12} /> Suspend
                              </>
                            )}
                          </button>
                        </div>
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
