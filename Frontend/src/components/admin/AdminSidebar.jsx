import { Link } from "react-router-dom";
import {
  Briefcase,
  ExternalLink,
  LayoutDashboard,
  LogOut,
  MapPin,
  RefreshCw,
  Sparkles,
  Users,
  X,
} from "lucide-react";
import { YatreoMark } from "../layout/Logo";

const NAV_ITEMS = [
  { id: "overview", label: "Overview", icon: LayoutDashboard },
  { id: "destinations", label: "Destinations", icon: MapPin, badgeKey: "destinations" },
  { id: "roasts", label: "Hover Buttons", icon: Sparkles },
  { id: "projects", label: "Trip Plans", icon: Briefcase, badgeKey: "projects" },
  { id: "users", label: "Users & Roles", icon: Users, badgeKey: "users" },
];

export function AdminSidebar({
  activeSection,
  onSelectSection,
  badges = {},
  user,
  onLogout,
  onResetDemoDb,
  mobileOpen,
  onCloseMobile,
}) {
  const sidebarBody = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        {/* Brand Header */}
        <div className="flex h-16 items-center justify-between border-b border-sand/70 px-5">
          <Link className="flex items-center gap-2.5" to="/">
            <div className="flex h-8 w-8 items-center justify-center rounded-xl bg-teal text-cream shadow-xs">
              <YatreoMark size={18} />
            </div>
            <div>
              <span className="font-wordmark text-base font-bold tracking-tight text-ink">yatreo</span>
              <span className="ml-1.5 rounded-md bg-teal/10 px-1.5 py-0.5 font-mono text-[10px] font-bold uppercase text-teal">
                Admin
              </span>
            </div>
          </Link>
          <button
            aria-label="Close navigation drawer"
            className="rounded-lg p-1.5 text-muted hover:bg-sand/40 hover:text-ink lg:hidden"
            onClick={onCloseMobile}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        {/* Navigation Links */}
        <div className="px-3 py-5">
          <p className="px-3 text-[10px] font-bold uppercase tracking-widest text-muted/80">
            Workspace
          </p>
          <nav aria-label="Admin sections" className="mt-2 space-y-1">
            {NAV_ITEMS.map(({ id, label, icon: Icon, badgeKey }) => {
              const isActive = activeSection === id;
              const badgeCount = badgeKey ? badges[badgeKey] : null;
              return (
                <button
                  aria-current={isActive ? "page" : undefined}
                  className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-xs font-semibold transition-all focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                    isActive
                      ? "bg-teal text-cream shadow-xs"
                      : "text-ink/75 hover:bg-sand/35 hover:text-ink"
                  }`}
                  key={id}
                  onClick={() => {
                    onSelectSection(id);
                    onCloseMobile();
                  }}
                  type="button"
                >
                  <span className="flex items-center gap-2.5">
                    <Icon className={isActive ? "text-gold" : "text-muted"} size={16} />
                    <span>{label}</span>
                  </span>
                  {badgeCount !== null && badgeCount !== undefined && (
                    <span
                      className={`rounded-full px-2 py-0.5 font-mono text-[10px] font-bold tabular-nums ${
                        isActive ? "bg-white/15 text-cream" : "bg-sand/50 text-ink/70"
                      }`}
                    >
                      {badgeCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Quick External Links */}
          <p className="mt-7 px-3 text-[10px] font-bold uppercase tracking-widest text-muted/80">
            Channels
          </p>
          <div className="mt-2 space-y-1">
            <Link
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-ink/75 transition hover:bg-sand/35 hover:text-ink"
              target="_blank"
              to="/"
            >
              <span>Public Website</span>
              <ExternalLink className="text-muted" size={14} />
            </Link>
            <Link
              className="flex items-center justify-between rounded-xl px-3 py-2 text-xs font-medium text-ink/75 transition hover:bg-sand/35 hover:text-ink"
              to="/dashboard"
            >
              <span>Traveler View</span>
              <ExternalLink className="text-muted" size={14} />
            </Link>
          </div>
        </div>
      </div>

      {/* Bottom Environment + User Profile */}
      <div className="border-t border-sand/70 p-4 space-y-3">
        <div className="flex items-center justify-between rounded-xl border border-sand/70 bg-cream/50 px-3 py-2">
          <div className="flex items-center gap-2">
            <span className="h-2 w-2 rounded-full bg-emerald-500" />
            <span className="text-[11px] font-semibold text-ink">
              {import.meta.env.DEV ? "Dev / Demo Sync" : "Production API"}
            </span>
          </div>
          {import.meta.env.DEV && (
            <button
              className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[10px] font-semibold text-muted transition hover:bg-white hover:text-ink"
              onClick={onResetDemoDb}
              title="Reset local demo data to defaults"
              type="button"
            >
              <RefreshCw size={11} /> Reset
            </button>
          )}
        </div>

        <div className="flex items-center justify-between gap-2 px-1">
          <div className="flex min-w-0 items-center gap-2.5">
            <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-teal text-xs font-bold text-cream">
              {(user?.full_name || user?.username || "A")[0].toUpperCase()}
            </div>
            <div className="min-w-0">
              <p className="truncate text-xs font-semibold text-ink">
                {user?.full_name || user?.username}
              </p>
              <p className="truncate text-[10px] text-muted">{user?.email}</p>
            </div>
          </div>
          <button
            aria-label="Sign out"
            className="rounded-lg p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-600"
            onClick={onLogout}
            title="Sign out"
            type="button"
          >
            <LogOut size={15} />
          </button>
        </div>
      </div>
    </div>
  );

  return (
    <>
      {/* Desktop Permanent Sidebar */}
      <aside className="hidden w-64 shrink-0 border-r border-sand/80 lg:block">
        <div className="sticky top-0 h-screen">{sidebarBody}</div>
      </aside>

      {/* Mobile Slide-Over Sidebar */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            aria-hidden="true"
            className="fixed inset-0 bg-black/45 backdrop-blur-[2px]"
            onClick={onCloseMobile}
          />
          <aside className="relative z-10 h-full w-64 shadow-2xl animate-in slide-in-from-left duration-200">
            {sidebarBody}
          </aside>
        </div>
      )}
    </>
  );
}
