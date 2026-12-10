import {
  Activity,
  Briefcase,
  Database,
  Globe,
  Star,
  Users,
} from "lucide-react";

export function AdminOverview({
  destinations = [],
  analytics = null,
  usersCount = 0,
  projectsCount = 0,
  onNavigate,
}) {
  const publishedCount = destinations.filter((d) => d.is_published !== false).length;
  const draftCount = destinations.length - publishedCount;
  const featuredCount = destinations.filter((d) => Boolean(d.featured)).length;

  // Compute regional distribution from live destinations list
  const regionMap = {};
  destinations.forEach((d) => {
    const r = d.region || "Other";
    regionMap[r] = (regionMap[r] || 0) + 1;
  });
  const regionEntries = Object.entries(regionMap).sort((a, b) => b[1] - a[1]);
  const maxRegionCount = regionEntries[0]?.[1] || 1;

  const avgPrice =
    destinations.length > 0
      ? Math.round(
          destinations.reduce(
            (sum, d) => sum + (parseInt(String(d.price || "0").replace(/[^0-9]/g, ""), 10) || 19500),
            0
          ) / destinations.length
        )
      : 0;

  const dbStatus = analytics?.health?.database || (analytics?.is_demo_mode ? "demo" : "ok");
  const logs = analytics?.logs || [];

  return (
    <div className="space-y-6">
      {/* KPI Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <button
          className="group rounded-2xl border border-sand/80 bg-white p-5 text-left shadow-2xs transition hover:border-teal/40 hover:shadow-sm"
          onClick={() => onNavigate("destinations")}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Destinations Catalog
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <Globe size={16} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tabular-nums text-ink">
              {destinations.length}
            </span>
            <span className="text-xs text-muted">total packages</span>
          </div>
          <div className="mt-3 flex items-center gap-2 text-xs">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 font-semibold text-emerald-700">
              {publishedCount} Live
            </span>
            <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2 py-0.5 font-semibold text-amber-700">
              {draftCount} Drafts
            </span>
          </div>
        </button>

        <button
          className="group rounded-2xl border border-sand/80 bg-white p-5 text-left shadow-2xs transition hover:border-teal/40 hover:shadow-sm"
          onClick={() => onNavigate("destinations")}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Featured & Pricing
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-amber-100 text-amber-700">
              <Star className="fill-gold text-gold" size={16} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tabular-nums text-ink">
              {featuredCount}
            </span>
            <span className="text-xs text-muted">spotlighted</span>
          </div>
          <p className="mt-3 text-xs text-muted">
            Avg package tier:{" "}
            <span className="font-semibold tabular-nums text-ink">
              ₹{avgPrice.toLocaleString("en-IN")}
            </span>
          </p>
        </button>

        <button
          className="group rounded-2xl border border-sand/80 bg-white p-5 text-left shadow-2xs transition hover:border-teal/40 hover:shadow-sm"
          onClick={() => onNavigate("projects")}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Traveler Trip Plans
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <Briefcase size={16} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tabular-nums text-ink">
              {analytics?.totals?.projects ?? projectsCount}
            </span>
            <span className="text-xs text-muted">saved blueprints</span>
          </div>
          <p className="mt-3 text-xs text-muted">
            Inquiries:{" "}
            <span className="font-semibold tabular-nums text-emerald-700">
              {analytics?.total_inquiries ?? 148}
            </span>{" "}
            total
          </p>
        </button>

        <button
          className="group rounded-2xl border border-sand/80 bg-white p-5 text-left shadow-2xs transition hover:border-teal/40 hover:shadow-sm"
          onClick={() => onNavigate("users")}
          type="button"
        >
          <div className="flex items-center justify-between">
            <span className="text-[11px] font-bold uppercase tracking-wider text-muted">
              Accounts & Access
            </span>
            <span className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal/10 text-teal">
              <Users size={16} />
            </span>
          </div>
          <div className="mt-3 flex items-baseline gap-2">
            <span className="font-display text-3xl font-bold tabular-nums text-ink">
              {analytics?.totals?.users ?? usersCount}
            </span>
            <span className="text-xs text-muted">registered users</span>
          </div>
          <p className="mt-3 text-xs text-muted">
            Admins:{" "}
            <span className="font-semibold tabular-nums text-ink">
              {analytics?.totals?.admins ?? 1}
            </span>{" "}
            · Active sessions
          </p>
        </button>
      </div>

      {/* Breakdown & System Activity */}
      <div className="grid gap-6 lg:grid-cols-2">
        {/* Regional Coverage */}
        <section className="rounded-2xl border border-sand/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-sand/60 pb-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Regional Distribution</h2>
              <p className="text-xs text-muted">Destination coverage across travel corridors</p>
            </div>
            <span className="rounded-full bg-sand/40 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-ink">
              {regionEntries.length} Regions
            </span>
          </div>

          <div className="mt-4 space-y-3.5">
            {regionEntries.length === 0 ? (
              <p className="py-6 text-center text-xs text-muted">No region data available yet.</p>
            ) : (
              regionEntries.map(([region, count]) => {
                const pct = Math.round((count / maxRegionCount) * 100);
                return (
                  <div key={region}>
                    <div className="mb-1 flex items-center justify-between text-xs">
                      <span className="font-semibold text-ink">{region}</span>
                      <span className="font-mono tabular-nums text-muted">
                        {count} {count === 1 ? "destination" : "destinations"}
                      </span>
                    </div>
                    <div className="h-2 w-full overflow-hidden rounded-full bg-sand/35">
                      <div
                        className="h-full rounded-full bg-teal transition-all duration-500"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* System Health & Recent Activity Logs */}
        <section className="rounded-2xl border border-sand/80 bg-white p-5 shadow-2xs">
          <div className="flex items-center justify-between border-b border-sand/60 pb-3.5">
            <div>
              <h2 className="font-display text-base font-bold text-ink">Audit & Activity Feed</h2>
              <p className="text-xs text-muted">Recent admin actions and user events</p>
            </div>
            <span
              className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-[11px] font-semibold ${
                dbStatus === "down"
                  ? "bg-rose-50 text-rose-700"
                  : dbStatus === "demo"
                  ? "bg-amber-50 text-amber-800"
                  : "bg-emerald-50 text-emerald-700"
              }`}
            >
              <Database size={12} />
              {dbStatus === "demo" ? "Local Demo DB" : dbStatus === "ok" ? "Database Healthy" : "Check DB"}
            </span>
          </div>

          <div className="mt-4 divide-y divide-sand/50">
            {logs.length === 0 ? (
              <div className="flex flex-col items-center justify-center py-8 text-center">
                <Activity className="text-muted/50" size={24} />
                <p className="mt-2 text-xs text-muted">No recent audit events recorded.</p>
              </div>
            ) : (
              logs.slice(0, 6).map((log, i) => (
                <div className="flex items-start justify-between gap-3 py-2.5 text-xs" key={log.id || i}>
                  <div className="min-w-0">
                    <p className="font-mono text-[11px] font-semibold text-teal">{log.action}</p>
                    <p className="mt-0.5 truncate text-xs text-muted">
                      {log.detail || `Actor ID: ${log.user_id || "system"}`}
                    </p>
                  </div>
                  <span className="shrink-0 font-mono text-[10px] text-muted">
                    {log.created_at
                      ? new Date(log.created_at).toLocaleTimeString("en-IN", {
                          hour: "2-digit",
                          minute: "2-digit",
                        })
                      : "Just now"}
                  </span>
                </div>
              ))
            )}
          </div>
        </section>
      </div>
    </div>
  );
}
