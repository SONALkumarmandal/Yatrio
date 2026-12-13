import { useCallback, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  AlertCircle,
  CheckCircle2,
  Menu,
  Plus,
  RefreshCw,
  Shield,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import * as adminApi from "../services/adminApi";
import { demoDb, resetDemoDb } from "../services/demoDb";
import { AdminSidebar } from "../components/admin/AdminSidebar";
import { AdminOverview } from "../components/admin/AdminOverview";
import { AdminCatalog } from "../components/admin/AdminCatalog";
import { AdminButtonRoasts } from "../components/admin/AdminButtonRoasts";
import { AdminUsers } from "../components/admin/AdminUsers";
import { AdminProjects } from "../components/admin/AdminProjects";
import { DestinationDrawer } from "../components/admin/DestinationDrawer";
import { ConfirmDialog } from "../components/admin/ConfirmDialog";

const SECTION_META = {
  overview: {
    title: "Overview",
    subtitle: "Inventory health, regional coverage, and recent activity",
  },
  destinations: {
    title: "Destinations Catalog",
    subtitle: "Manage published itineraries, imagery, and featured spotlights",
  },
  roasts: {
    title: "Hover Buttons & Copy",
    subtitle: "Configure destination-specific and global repopping button punchlines",
  },
  projects: {
    title: "Trip Plans",
    subtitle: "Review traveler-saved itineraries and blueprint configurations",
  },
  users: {
    title: "Users & Roles",
    subtitle: "Manage traveler accounts, administrator privileges, and access status",
  },
};

export function AdminPage() {
  const { user, isAdmin, loading: authLoading, logout } = useAuth();
  const navigate = useNavigate();

  const [activeSection, setActiveSection] = useState("overview");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const [destinations, setDestinations] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [users, setUsers] = useState([]);
  const [projects, setProjects] = useState([]);

  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState("");
  const [toast, setToast] = useState(null); // { type: 'success' | 'error', text: string }

  // Drawer state
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingDest, setEditingDest] = useState(null);
  const [savingDest, setSavingDest] = useState(false);
  const [drawerError, setDrawerError] = useState("");

  // Confirm Dialog state
  const [confirmState, setConfirmState] = useState({
    open: false,
    title: "",
    description: "",
    confirmLabel: "Confirm",
    tone: "danger",
    loading: false,
    action: null,
  });

  function showToast(text, type = "success") {
    setToast({ text, type });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3500);
  }

  const loadData = useCallback(async () => {
    setLoading(true);
    setLoadError("");
    try {
      const [destRes, analRes, userRes, projRes] = await Promise.allSettled([
        adminApi.getAdminDestinations({ pageSize: 100 }),
        adminApi.getAdminAnalytics(),
        adminApi.getAdminUsers({ pageSize: 100 }),
        adminApi.getAdminProjects({ pageSize: 100 }),
      ]);

      const failures = [];
      if (destRes.status === "fulfilled" && Array.isArray(destRes.value?.items)) {
        setDestinations(destRes.value.items);
      } else {
        failures.push(destRes.reason?.message || "Failed to load destinations.");
      }

      if (analRes.status === "fulfilled" && analRes.value) {
        setAnalytics(analRes.value);
      }

      if (userRes.status === "fulfilled" && Array.isArray(userRes.value?.items)) {
        setUsers(userRes.value.items);
      }

      if (projRes.status === "fulfilled" && Array.isArray(projRes.value?.items)) {
        setProjects(projRes.value.items);
      }

      if (failures.length > 0) {
        setLoadError(failures.join(" "));
      }
    } catch (err) {
      setLoadError(err.message || "Unexpected error loading admin console.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!authLoading && isAdmin) {
      loadData();
    }
  }, [authLoading, isAdmin, loadData]);

  // Destination handlers
  function openCreateDrawer() {
    setEditingDest(null);
    setDrawerError("");
    setDrawerOpen(true);
  }

  function openEditDrawer(dest) {
    setEditingDest(dest);
    setDrawerError("");
    setDrawerOpen(true);
  }

  async function handleSaveDestination(payload) {
    setSavingDest(true);
    setDrawerError("");
    try {
      if (editingDest) {
        await adminApi.updateAdminDestination(editingDest.id, payload);
        showToast(`Updated "${payload.title}"`);
      } else {
        await adminApi.createAdminDestination(payload);
        showToast(`Created "${payload.title}"`);
      }
      setDrawerOpen(false);
      await loadData();
    } catch (err) {
      setDrawerError(err.message || "Failed to save destination.");
    } finally {
      setSavingDest(false);
    }
  }

  async function handleTogglePublish(dest) {
    const nextStatus = dest.is_published === false;
    try {
      await adminApi.updateAdminDestination(dest.id, { is_published: nextStatus });
      setDestinations((prev) =>
        prev.map((d) => (d.id === dest.id ? { ...d, is_published: nextStatus } : d))
      );
      showToast(`${dest.name || dest.title} marked ${nextStatus ? "Published" : "Draft"}`);
    } catch (err) {
      showToast(err.message || "Could not update publish status.", "error");
    }
  }

  async function handleToggleFeatured(dest) {
    const nextFeatured = !dest.featured;
    try {
      await adminApi.updateAdminDestination(dest.id, { featured: nextFeatured });
      setDestinations((prev) =>
        prev.map((d) => (d.id === dest.id ? { ...d, featured: nextFeatured } : d))
      );
      showToast(
        `${dest.name || dest.title} ${nextFeatured ? "pinned to Featured" : "removed from Featured"}`
      );
    } catch (err) {
      showToast(err.message || "Could not update featured state.", "error");
    }
  }

  async function handleDuplicateDestination(dest) {
    const copyTitle = `${dest.title || dest.name} (Copy)`;
    const copySlug = `${dest.slug}-copy-${Date.now().toString().slice(-4)}`;
    try {
      await adminApi.createAdminDestination({
        ...dest,
        id: undefined,
        title: copyTitle,
        name: dest.name ? `${dest.name} (Copy)` : copyTitle,
        slug: copySlug,
        is_published: false,
        featured: false,
      });
      showToast(`Created draft copy "${copyTitle}"`);
      await loadData();
    } catch (err) {
      showToast(err.message || "Could not duplicate destination.", "error");
    }
  }

  function requestDeleteDestination(dest) {
    const title = dest.title || dest.name;
    setConfirmState({
      open: true,
      title: `Delete "${title}"?`,
      description: "This permanently removes the destination and its configuration from the catalog.",
      confirmLabel: "Delete Destination",
      tone: "danger",
      loading: false,
      action: async () => {
        await adminApi.deleteAdminDestination(dest.id);
        setDestinations((prev) => prev.filter((d) => d.id !== dest.id));
        showToast(`Deleted "${title}"`);
      },
    });
  }

  // User access handlers
  async function handleToggleUserRole(account) {
    const nextRole = account.role === "admin" ? "user" : "admin";
    try {
      const updated = await adminApi.updateAdminUser(account.id, { role: nextRole });
      setUsers((prev) => prev.map((u) => (u.id === account.id ? { ...u, ...updated } : u)));
      showToast(`${account.full_name || account.username} is now ${nextRole}`);
    } catch (err) {
      showToast(err.message || "Failed to update role.", "error");
    }
  }

  async function handleToggleUserStatus(account) {
    const isSuspended = account.status === "suspended" || account.is_active === false;
    const nextStatus = isSuspended ? "active" : "suspended";
    try {
      const updated = await adminApi.updateAdminUser(account.id, { status: nextStatus });
      setUsers((prev) => prev.map((u) => (u.id === account.id ? { ...u, ...updated } : u)));
      showToast(`${account.full_name || account.username} is now ${nextStatus}`);
    } catch (err) {
      showToast(err.message || "Failed to update status.", "error");
    }
  }

  // Project delete handler
  function requestDeleteProject(proj) {
    setConfirmState({
      open: true,
      title: `Delete plan "${proj.name}"?`,
      description: "This removes the saved traveler trip blueprint permanently.",
      confirmLabel: "Delete Plan",
      tone: "danger",
      loading: false,
      action: async () => {
        await adminApi.deleteAdminProject(proj.id);
        setProjects((prev) => prev.filter((p) => p.id !== proj.id));
        showToast(`Deleted "${proj.name}"`);
      },
    });
  }

  function requestResetDemoDb() {
    setConfirmState({
      open: true,
      title: "Reset Demo Database?",
      description: "Restores default seed destinations in local storage. Custom demo edits will be cleared.",
      confirmLabel: "Reset Demo Data",
      tone: "primary",
      loading: false,
      action: async () => {
        resetDemoDb();
        await loadData();
        showToast("Demo database restored to defaults");
      },
    });
  }

  async function executeConfirmedAction() {
    if (!confirmState.action) return;
    setConfirmState((prev) => ({ ...prev, loading: true }));
    try {
      await confirmState.action();
      setConfirmState((prev) => ({ ...prev, open: false, loading: false, action: null }));
    } catch (err) {
      setConfirmState((prev) => ({ ...prev, open: false, loading: false, action: null }));
      showToast(err.message || "Action failed.", "error");
    }
  }

  if (authLoading) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f4ef]">
        <Shield className="animate-pulse text-teal" size={32} />
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#f6f4ef] px-5">
        <div className="w-full max-w-md rounded-3xl border border-sand bg-white p-8 text-center shadow-[0_16px_40px_rgba(15,92,94,0.08)]">
          <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-2xl bg-teal/10 text-teal">
            <Shield size={28} />
          </div>
          <h1 className="mt-4 font-display text-xl font-bold text-ink">Yatreo Admin Console</h1>
          <p className="mt-2 text-xs leading-relaxed text-muted">
            Sign in with an administrator account to access operations and catalog controls.
          </p>
          {import.meta.env.DEV ? (
            <button
              className="button-gold mt-6 w-full justify-center py-3 text-xs font-bold shadow-sm"
              onClick={() => {
                const demoUser = demoDb.getDemoAdminUser();
                localStorage.setItem("yatrio_token", "demo-token-admin");
                localStorage.setItem("yatrio_user", JSON.stringify(demoUser));
                window.location.reload();
              }}
              type="button"
            >
              Enter Demo Admin Console
            </button>
          ) : (
            <Link
              className="button-gold mt-6 inline-flex w-full justify-center py-3 text-xs font-bold shadow-sm"
              to="/login"
            >
              Sign In
            </Link>
          )}
          <Link className="mt-4 inline-block text-xs font-medium text-teal hover:underline" to="/">
            ← Back to Public Site
          </Link>
        </div>
      </div>
    );
  }

  const meta = SECTION_META[activeSection] || SECTION_META.overview;

  return (
    <div className="flex min-h-screen bg-[#f6f4ef] text-ink">
      {/* Sidebar */}
      <AdminSidebar
        activeSection={activeSection}
        badges={{
          destinations: destinations.length,
          projects: projects.length,
          users: users.length,
        }}
        mobileOpen={mobileMenuOpen}
        onCloseMobile={() => setMobileMenuOpen(false)}
        onLogout={async () => {
          await logout();
          navigate("/");
        }}
        onResetDemoDb={requestResetDemoDb}
        onSelectSection={setActiveSection}
        user={user}
      />

      {/* Main Content Area */}
      <div className="flex min-w-0 flex-1 flex-col">
        {/* Top Admin Utility Bar */}
        <header className="sticky top-0 z-30 border-b border-sand/80 bg-white/90 backdrop-blur-md">
          <div className="flex h-16 items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
            <div className="flex min-w-0 items-center gap-3">
              <button
                aria-label="Open admin menu"
                className="rounded-xl p-2 text-ink hover:bg-sand/40 lg:hidden"
                onClick={() => setMobileMenuOpen(true)}
                type="button"
              >
                <Menu size={20} />
              </button>
              <div className="min-w-0">
                <h1 className="truncate font-display text-lg font-bold text-ink sm:text-xl">
                  {meta.title}
                </h1>
                <p className="hidden truncate text-[11px] text-muted sm:block">
                  {meta.subtitle}
                </p>
              </div>
            </div>

            <div className="flex shrink-0 items-center gap-2.5">
              <button
                aria-label="Refresh console data"
                className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold text-ink transition hover:bg-sand/30"
                disabled={loading}
                onClick={loadData}
                type="button"
              >
                <RefreshCw className={loading ? "animate-spin text-teal" : "text-muted"} size={14} />
                <span className="hidden sm:inline">Refresh</span>
              </button>

              <button
                className="button-gold inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold shadow-xs"
                onClick={openCreateDrawer}
                type="button"
              >
                <Plus size={15} />
                <span>New Destination</span>
              </button>
            </div>
          </div>
        </header>

        {/* Workspace Canvas */}
        <main className="mx-auto w-full max-w-[1360px] flex-1 p-4 sm:p-6 lg:p-8">
          {loadError && (
            <div
              className="mb-5 flex items-center justify-between gap-3 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
              role="alert"
            >
              <div className="flex items-center gap-2">
                <AlertCircle className="shrink-0 text-rose-600" size={16} />
                <span>{loadError}</span>
              </div>
              <button
                className="rounded-lg p-1 hover:bg-rose-100"
                onClick={() => setLoadError("")}
                type="button"
              >
                <X size={14} />
              </button>
            </div>
          )}

          {activeSection === "overview" && (
            <AdminOverview
              analytics={analytics}
              destinations={destinations}
              onNavigate={setActiveSection}
              projectsCount={projects.length}
              usersCount={users.length}
            />
          )}

          {activeSection === "destinations" && (
            <AdminCatalog
              destinations={destinations}
              loading={loading}
              onCreate={openCreateDrawer}
              onDelete={requestDeleteDestination}
              onDuplicate={handleDuplicateDestination}
              onEdit={openEditDrawer}
              onToggleFeatured={handleToggleFeatured}
              onTogglePublish={handleTogglePublish}
            />
          )}

          {activeSection === "roasts" && (
            <AdminButtonRoasts
              destinations={destinations}
              onConfirm={(cfg) =>
                setConfirmState({
                  open: true,
                  loading: false,
                  ...cfg,
                })
              }
              onToast={showToast}
            />
          )}

          {activeSection === "projects" && (
            <AdminProjects
              loading={loading}
              onDelete={requestDeleteProject}
              projects={projects}
            />
          )}

          {activeSection === "users" && (
            <AdminUsers
              currentUserId={user?.id}
              loading={loading}
              onToggleRole={handleToggleUserRole}
              onToggleStatus={handleToggleUserStatus}
              users={users}
            />
          )}
        </main>
      </div>

      {/* Toast Banner */}
      {toast && (
        <div
          className={`fixed bottom-5 right-5 z-[90] flex items-center gap-2.5 rounded-xl border px-4 py-3 text-xs font-semibold shadow-xl animate-in fade-in slide-in-from-bottom-3 duration-200 ${
            toast.type === "error"
              ? "border-rose-200 bg-rose-900 text-white"
              : "border-teal/25 bg-ink text-cream"
          }`}
          role="status"
        >
          {toast.type === "error" ? (
            <AlertCircle className="shrink-0 text-rose-300" size={16} />
          ) : (
            <CheckCircle2 className="shrink-0 text-emerald-400" size={16} />
          )}
          <span>{toast.text}</span>
          <button
            aria-label="Dismiss notification"
            className="ml-1 opacity-70 hover:opacity-100"
            onClick={() => setToast(null)}
            type="button"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Slide-Over Destination Editor */}
      <DestinationDrawer
        editingDest={editingDest}
        errorMessage={drawerError}
        onClose={() => setDrawerOpen(false)}
        onSave={handleSaveDestination}
        open={drawerOpen}
        saving={savingDest}
      />

      {/* Accessible Confirmation Dialog */}
      <ConfirmDialog
        confirmLabel={confirmState.confirmLabel}
        description={confirmState.description}
        loading={confirmState.loading}
        onCancel={() => setConfirmState((prev) => ({ ...prev, open: false }))}
        onConfirm={executeConfirmedAction}
        open={confirmState.open}
        title={confirmState.title}
        tone={confirmState.tone}
      />
    </div>
  );
}
