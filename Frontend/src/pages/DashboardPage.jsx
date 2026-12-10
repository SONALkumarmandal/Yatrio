import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import {
  AlertCircle,
  ArrowUpRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Heart,
  MapPin,
  MessageCircle,
  Plane,
  Plus,
  Shield,
  Sparkles,
  Ticket,
  Trash2,
  Users,
  Wallet,
  X,
} from "lucide-react";
import { useAuth } from "../context/AuthContext";
import { useWishlist } from "../context/WishlistContext";
import { YatreoMark } from "../components/layout/Logo";
import { SarcasticButton } from "../components/ui/SarcasticButton";
import { ConfirmDialog } from "../components/admin/ConfirmDialog";
import * as projectsApi from "../services/projectsApi";
import { whatsappUrl } from "../data/destinations";

const QUICK_IDEA_PRESETS = [
  {
    label: "🏔️ Pahad Reset",
    name: "Himachal Pine Cabins & Quiet Trails",
    desc: "Cozy wood cabins, cafe hopping, slow mornings, private cab.",
    travelers: 2,
    days: 6,
    budget: 24000,
  },
  {
    label: "🏖️ Goa Squad",
    name: "South Goa Hidden Bays & Sunsets",
    desc: "Quiet beachside boutique stay, Fontainhas stroll, seafood spots.",
    travelers: 4,
    days: 5,
    budget: 20000,
  },
  {
    label: "🛶 Kerala Slow",
    name: "Alleppey Backwaters & Munnar Mist",
    desc: "Private houseboat night, cardamom tea estates, zero rush.",
    travelers: 2,
    days: 6,
    budget: 26000,
  },
  {
    label: "🌴 Bali Dream",
    name: "Ubud Pool Villa & Uluwatu Cliffs",
    desc: "Floating breakfast, rice terrace swing, cliffside sundowner.",
    travelers: 2,
    days: 7,
    budget: 52000,
  },
];

function getTravelerRank(favCount, planCount) {
  const score = favCount + planCount * 2;
  if (score === 0) return { badge: "Boarding Soon", title: "Window Seat Rookie 🪑" };
  if (score < 4) return { badge: "Level 02", title: "Carry-On Explorer 🎒" };
  if (score < 8) return { badge: "Level 03", title: "Passport Stamp Collector 🛂" };
  return { badge: "VIP Vibe", title: "Certified Dream-Board Pro ✨" };
}

export function DashboardPage() {
  const { user, isAdmin, loading: authLoading } = useAuth();
  const { savedDestinations, toggleWishlist } = useWishlist();
  const { hash } = useLocation();

  const [projects, setProjects] = useState([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState("all"); // "all" | "wishlist" | "plans"
  const [toast, setToast] = useState(null);

  // Create Trip Plan Modal
  const [showModal, setShowModal] = useState(false);
  const [newName, setNewName] = useState("");
  const [newDesc, setNewDesc] = useState("");
  const [newTravelers, setNewTravelers] = useState(2);
  const [newDays, setNewDays] = useState(6);
  const [newBudget, setNewBudget] = useState(28000);
  const [creating, setCreating] = useState(false);
  const [modalError, setModalError] = useState("");

  // Accessible Delete Confirmation
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [deleting, setDeleting] = useState(false);

  function showToast(text, type = "success") {
    setToast({ text, type });
    setTimeout(() => {
      setToast((curr) => (curr?.text === text ? null : curr));
    }, 3200);
  }

  useEffect(() => {
    if (authLoading) return;
    if (!user) {
      setLoading(false);
      return;
    }

    async function loadProjects() {
      try {
        const res = await projectsApi.getProjects();
        if (res?.items) {
          setProjects(res.items);
        }
      } catch (err) {
        console.warn("Could not fetch user projects:", err.message);
      } finally {
        setLoading(false);
      }
    }

    loadProjects();
  }, [user, authLoading]);

  const wishlistDestinations = savedDestinations;

  useEffect(() => {
    if (hash !== "#favorites" || authLoading || (user && loading)) return;
    setActiveTab("all");
    document.getElementById("favorites")?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [hash, authLoading, loading, user, wishlistDestinations.length]);

  useEffect(() => {
    if (!showModal) return;
    function onKeyDown(e) {
      if (e.key === "Escape" && !creating) setShowModal(false);
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [showModal, creating]);

  const rank = useMemo(
    () => getTravelerRank(wishlistDestinations.length, projects.length),
    [wishlistDestinations.length, projects.length]
  );

  function openNewPlanModal(prefill = null) {
    setModalError("");
    if (prefill) {
      setNewName(prefill.name || "");
      setNewDesc(prefill.desc || "");
      setNewTravelers(prefill.travelers || 2);
      setNewDays(prefill.days || 6);
      setNewBudget(prefill.budget || 28000);
    } else {
      setNewName("");
      setNewDesc("");
      setNewTravelers(2);
      setNewDays(6);
      setNewBudget(28000);
    }
    setShowModal(true);
  }

  async function handleCreateProject(e) {
    e.preventDefault();
    if (!newName.trim()) {
      setModalError("Please give your trip plan a title.");
      return;
    }
    setCreating(true);
    setModalError("");
    try {
      const created = await projectsApi.createProject({
        name: newName.trim(),
        description: newDesc.trim(),
        status: "draft",
        data: {
          travelers: Number(newTravelers) || 2,
          days: Number(newDays) || 6,
          budget: Number(newBudget) || 25000,
        },
      });
      setProjects([created, ...projects]);
      setShowModal(false);
      showToast(`Boarding pass "${created.name}" created!`);
    } catch (err) {
      setModalError(err.message || "Could not create trip plan.");
    } finally {
      setCreating(false);
    }
  }

  async function confirmDeleteProject() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      await projectsApi.deleteProject(deleteTarget.id);
      setProjects((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      showToast(`Removed "${deleteTarget.name}"`);
      setDeleteTarget(null);
    } catch (err) {
      showToast(err.message || "Failed to delete plan.", "error");
      setDeleteTarget(null);
    } finally {
      setDeleting(false);
    }
  }

  if (authLoading || (user && loading)) {
    return (
      <div className="flex min-h-[55vh] flex-col items-center justify-center gap-3">
        <Compass className="animate-spin text-teal/55" size={34} />
        <p className="text-xs font-medium text-muted">Loading your traveler passport...</p>
      </div>
    );
  }

  const showWishlistSection = activeTab === "all" || activeTab === "wishlist";
  const showPlansSection = (activeTab === "all" || activeTab === "plans") && Boolean(user);

  return (
    <div className="mx-auto max-w-[1240px] px-4 pt-6 pb-14 sm:px-8 sm:pt-8">
      {/* Traveler Passport Header Card */}
      <section className="relative overflow-hidden rounded-3xl border border-teal/20 bg-deep p-6 text-cream shadow-[0_18px_45px_rgba(15,92,94,0.14)] sm:p-8">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -right-12 -top-12 h-52 w-52 rounded-full bg-gold/15 blur-2xl"
        />
        <div
          aria-hidden="true"
          className="pointer-events-none absolute -bottom-16 left-1/3 h-44 w-44 rounded-full bg-lagoon/15 blur-2xl"
        />

        <div className="relative flex flex-col justify-between gap-6 lg:flex-row lg:items-center">
          <div className="flex items-start gap-4 sm:items-center">
            <div className="relative flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl border border-gold/40 bg-teal text-2xl font-display font-bold text-cream shadow-md">
              {user?.full_name
                ? user.full_name[0].toUpperCase()
                : user?.username?.[0]?.toUpperCase() || "Y"}
              <span className="absolute -bottom-1.5 -right-1.5 flex h-6 w-6 items-center justify-center rounded-full border border-gold/40 bg-cream shadow-xs">
                <YatreoMark size={15} />
              </span>
            </div>

            <div>
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-1 rounded-full border border-gold/35 bg-gold/15 px-2.5 py-0.5 font-mono text-[10px] font-bold uppercase tracking-wider text-gold">
                  <Sparkles size={10} /> {rank.badge}
                </span>
                <span className="text-xs font-medium text-cream/80">{rank.title}</span>
                {isAdmin && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2.5 py-0.5 text-[11px] font-semibold text-gold">
                    <Shield size={11} /> Admin
                  </span>
                )}
              </div>

              <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-white sm:text-3xl">
                {user ? `Namaste, ${user.full_name || user.username}` : "Your Travel Passport"}
              </h1>

              <p className="mt-1 text-xs text-cream/70">
                {user
                  ? `${user.email} · Member since ${new Date(user.created_at || Date.now()).toLocaleDateString("en-IN", { month: "short", year: "numeric" })}`
                  : "Saved locally in this browser. Sign in anytime to sync across devices."}
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              className="inline-flex items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-semibold text-cream backdrop-blur-sm transition hover:bg-white/20"
              to="/plan"
            >
              <Compass size={14} className="text-gold" /> Trip Studio
            </Link>
            {isAdmin && (
              <Link
                className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-gold/15 px-4 py-2 text-xs font-semibold text-gold transition hover:bg-gold/25"
                to="/admin"
              >
                <Shield size={14} /> Admin Console
              </Link>
            )}
            {user ? (
              <button
                className="button-gold gap-1.5 px-5 py-2 text-xs font-bold shadow-md"
                onClick={() => openNewPlanModal()}
                type="button"
              >
                <Plus size={15} /> New Trip Plan
              </button>
            ) : (
              <Link className="button-gold gap-1.5 px-5 py-2 text-xs font-bold shadow-md" to="/login">
                Sign in to sync
              </Link>
            )}
          </div>
        </div>

        {/* Passport Quick Stats Strip */}
        <div className="relative mt-6 grid grid-cols-2 gap-3 border-t border-white/15 pt-5 sm:grid-cols-4">
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cream/60">
              Saved Places
            </span>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
              {wishlistDestinations.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cream/60">
              Boarding Passes
            </span>
            <p className="mt-1 font-display text-2xl font-bold tabular-nums text-white">
              {projects.length}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cream/60">
              Current Mood
            </span>
            <p className="mt-1 truncate text-sm font-semibold text-gold">
              {wishlistDestinations.length >= 3
                ? "Dream-board heavy 🧳"
                : projects.length > 0
                ? "Ready for takeoff ✈️"
                : "Exploring vibes 🌿"}
            </p>
          </div>
          <div className="rounded-2xl border border-white/10 bg-white/5 px-4 py-3">
            <span className="text-[10px] font-bold uppercase tracking-wider text-cream/60">
              Concierge Line
            </span>
            <p className="mt-1 font-mono text-xs font-semibold text-emerald-300">
              ● Active on WhatsApp
            </p>
          </div>
        </div>
      </section>

      {/* Segmented View Tabs */}
      <div className="mt-7 flex flex-wrap items-center justify-between gap-3 border-b border-sand pb-4">
        <div className="inline-flex rounded-full border border-sand bg-white p-1 shadow-2xs">
          {[
            { id: "all", label: "All Activity" },
            { id: "wishlist", label: `Wishlist (${wishlistDestinations.length})` },
            ...(user ? [{ id: "plans", label: `Trip Plans (${projects.length})` }] : []),
          ].map((tab) => (
            <button
              className={`rounded-full px-4 py-1.5 text-xs font-semibold transition ${
                activeTab === tab.id
                  ? "bg-teal text-cream shadow-xs"
                  : "text-muted hover:text-ink"
              }`}
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              type="button"
            >
              {tab.label}
            </button>
          ))}
        </div>

        <Link
          className="inline-flex items-center gap-1 text-xs font-semibold text-teal hover:underline"
          to="/destinations"
        >
          Discover more places <ArrowUpRight size={14} />
        </Link>
      </div>

      {/* Wishlist Section */}
      {showWishlistSection && (
        <section className="mt-8 scroll-mt-24" id="favorites">
          {wishlistDestinations.length > 0 ? (
            <>
              {/* Funky Wishlist Hoarder Callout */}
              <div className="mb-6 flex flex-col justify-between gap-4 rounded-2xl border border-amber-200/90 bg-gradient-to-r from-amber-50 via-amber-50/70 to-cream p-4 px-5 sm:flex-row sm:items-center">
                <div className="flex items-center gap-3.5">
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-amber-200/60 text-xl">
                    🧳
                  </span>
                  <div>
                    <p className="text-xs font-bold text-amber-950 sm:text-sm">
                      {wishlistDestinations.length}{" "}
                      {wishlistDestinations.length === 1 ? "dream trip" : "dreamy trips"} saved… Manifestation is great, par tickets hum hi karwayenge! ✈️
                    </p>
                    <p className="mt-0.5 text-[11px] text-amber-900/75">
                      Stop hoarding bookmarks—turn {wishlistDestinations[0]?.name} into an actual itinerary.
                    </p>
                  </div>
                </div>
                <SarcasticButton
                  as="a"
                  className="button-gold shrink-0 px-4 py-2 text-xs font-bold shadow-xs whitespace-nowrap"
                  defaultText={`Book ${wishlistDestinations[0]?.name || "Wishlist"} Now 🪄`}
                  href={whatsappUrl(
                    `Hi Yatreo! I have ${wishlistDestinations[0]?.name || "my saved trip"} in my wishlist. Let's turn it into a real trip!`
                  )}
                  icon={MessageCircle}
                  rel="noreferrer"
                  roasts={[
                    "Leaves won't spend themselves 🏖️",
                    "Boss won't even notice 🤫",
                    "Instant WhatsApp quote ⚡",
                  ]}
                  target="_blank"
                />
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Heart className="fill-rose-500 text-rose-500" size={18} />
                  <h2 className="font-display text-xl font-bold text-ink">
                    Saved Favorites ({wishlistDestinations.length})
                  </h2>
                </div>
              </div>

              <div className="mt-4 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {wishlistDestinations.map((d) => (
                  <article
                    className="group flex flex-col overflow-hidden rounded-2xl border border-sand bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                    key={d.slug}
                  >
                    <Link className="relative aspect-[16/10] w-full overflow-hidden bg-sand/30" to={`/destinations/${d.slug}`}>
                      <img
                        alt={d.name}
                        className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                        src={d.image}
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/20" />
                      <span className="absolute left-3 top-3 rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
                        {d.region || "India"}
                      </span>
                      <div className="absolute bottom-3 left-3 right-3 text-white">
                        <p className="text-[10px] uppercase tracking-wider text-warm">{d.state}</p>
                        <h3 className="font-display text-lg font-bold text-cream">{d.name}</h3>
                      </div>
                    </Link>

                    <div className="flex flex-1 flex-col justify-between p-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-bold tabular-nums text-teal">{d.price || "Custom quote"}</span>
                        <span className="text-[11px] text-muted">{d.duration || "5–6 days"}</span>
                      </div>

                      <div className="mt-3.5 flex items-center gap-2 border-t border-sand/60 pt-3">
                        <button
                          aria-label={`Remove ${d.name} from favorites`}
                          className="inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-rose-200 bg-rose-50 text-rose-500 transition hover:bg-rose-100"
                          onClick={() => void toggleWishlist(d.slug, d)}
                          title="Remove from favorites"
                          type="button"
                        >
                          <Heart className="fill-rose-500" size={14} />
                        </button>
                        {user && (
                          <button
                            className="flex-1 rounded-xl border border-sand bg-cream/40 px-3 py-1.5 text-[11px] font-semibold text-ink transition hover:border-teal hover:text-teal"
                            onClick={() =>
                              openNewPlanModal({
                                name: `${d.name} Escape`,
                                desc: d.description || `Tailored trip to ${d.name}`,
                                travelers: 2,
                                days: d.durationDays || 6,
                                budget: d.rawPrice || 24000,
                              })
                            }
                            type="button"
                          >
                            + Save Blueprint
                          </button>
                        )}
                        <Link
                          className="flex-1 rounded-xl bg-teal px-3 py-1.5 text-center text-[11px] font-semibold text-cream transition hover:bg-teal-hover"
                          to={`/destinations/${d.slug}`}
                        >
                          Open Trip
                        </Link>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </>
          ) : (
            <div className="flex min-h-[200px] flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-white/70 p-8 text-center">
              <Heart className="text-rose-300" size={32} />
              <h2 className="mt-3 font-display text-lg font-bold text-ink">No saved spots yet</h2>
              <p className="mt-1 max-w-sm text-xs text-muted">
                Tap the heart icon on any destination card to start building your travel moodboard.
              </p>
              <Link className="button-teal mt-4 px-5 py-2 text-xs font-semibold" to="/destinations">
                Explore Destinations
              </Link>
            </div>
          )}
        </section>
      )}

      {/* Boarding Pass Trip Plans Section */}
      {showPlansSection && (
        <section className="mt-11">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div className="flex items-center gap-2.5">
              <Ticket className="text-teal" size={20} />
              <div>
                <h2 className="font-display text-xl font-bold text-ink">
                  Your Boarding Passes ({projects.length})
                </h2>
                <p className="text-xs text-muted">
                  Custom trip blueprints ready to customize or send straight to WhatsApp
                </p>
              </div>
            </div>
            <button
              className="inline-flex items-center gap-1.5 rounded-full border border-teal/30 bg-white px-3.5 py-1.5 text-xs font-semibold text-teal transition hover:bg-teal hover:text-cream"
              onClick={() => openNewPlanModal()}
              type="button"
            >
              <Plus size={14} /> Add Blueprint
            </button>
          </div>

          {projects.length > 0 ? (
            <div className="mt-5 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
              {projects.map((proj, idx) => {
                const meta = proj.data || {};
                const status = (proj.status || "draft").toLowerCase();
                const passCode = `YTR-${String(idx + 1).padStart(2, "0")}`;

                return (
                  <article
                    className="group relative flex flex-col justify-between overflow-hidden rounded-3xl border border-sand bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                    key={proj.id}
                  >
                    {/* Ticket Header Strip */}
                    <div className="flex items-center justify-between border-b border-dashed border-sand bg-cream/60 px-5 py-3">
                      <div className="flex items-center gap-2">
                        <Plane className="text-teal" size={14} />
                        <span className="font-mono text-[11px] font-bold tracking-wider text-teal">
                          {passCode}
                        </span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider ${
                            status === "confirmed" || status === "active"
                              ? "bg-emerald-100 text-emerald-800"
                              : "bg-amber-100 text-amber-800"
                          }`}
                        >
                          {status}
                        </span>
                        <button
                          aria-label={`Delete plan ${proj.name}`}
                          className="rounded-lg p-1 text-muted/70 transition hover:bg-rose-50 hover:text-rose-600"
                          onClick={() => setDeleteTarget(proj)}
                          title="Delete plan"
                          type="button"
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                    </div>

                    {/* Ticket Body */}
                    <div className="flex-1 p-5">
                      <h3 className="font-display text-lg font-bold leading-snug text-ink">
                        {proj.name}
                      </h3>
                      {proj.description && (
                        <p className="mt-1.5 text-xs leading-relaxed text-muted">
                          {proj.description}
                        </p>
                      )}

                      {(meta.travelers || meta.days || meta.budget) && (
                        <div className="mt-4 flex flex-wrap gap-2 text-[11px] font-medium text-ink">
                          {meta.travelers && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-cream px-2.5 py-1 border border-sand/70">
                              <Users className="text-teal" size={12} /> {meta.travelers} pax
                            </span>
                          )}
                          {meta.days && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-cream px-2.5 py-1 border border-sand/70">
                              <MapPin className="text-teal" size={12} /> {meta.days} days
                            </span>
                          )}
                          {meta.budget && (
                            <span className="inline-flex items-center gap-1 rounded-lg bg-cream px-2.5 py-1 font-mono border border-sand/70">
                              <Wallet className="text-gold" size={12} /> ₹
                              {Number(meta.budget).toLocaleString("en-IN")}
                            </span>
                          )}
                        </div>
                      )}
                    </div>

                    {/* Ticket Footer */}
                    <div className="flex items-center justify-between gap-3 border-t border-sand/60 bg-cream/30 px-5 py-3.5">
                      <span className="font-mono text-[10px] text-muted">
                        {new Date(proj.created_at).toLocaleDateString("en-IN", {
                          day: "2-digit",
                          month: "short",
                        })}
                      </span>
                      <SarcasticButton
                        as="a"
                        className="button-gold px-4 py-1.5 text-[11px] font-bold shadow-2xs"
                        defaultText="Lock on WhatsApp"
                        href={whatsappUrl(
                          `Hi Yatreo! Let's finalize my trip blueprint: "${proj.name}"${
                            meta.travelers ? ` for ${meta.travelers} travelers` : ""
                          }.`
                        )}
                        icon={MessageCircle}
                        rel="noreferrer"
                        roasts={[
                          "No more 'Goa cancel' 💀",
                          "Instant Quote ⚡",
                          "Pack bags bestie! 🧳",
                        ]}
                        target="_blank"
                      />
                    </div>
                  </article>
                );
              })}
            </div>
          ) : (
            <div className="mt-5 rounded-3xl border border-dashed border-sand bg-white/80 p-8 text-center">
              <Briefcase className="mx-auto text-teal/40" size={34} />
              <h3 className="mt-3 font-display text-lg font-bold text-ink">
                No boarding passes yet
              </h3>
              <p className="mx-auto mt-1 max-w-md text-xs text-muted">
                Pick a quick starter vibe below or build a custom trip blueprint from scratch.
              </p>

              <div className="mt-5 flex flex-wrap justify-center gap-2">
                {QUICK_IDEA_PRESETS.map((preset) => (
                  <button
                    className="rounded-full border border-sand bg-cream/60 px-3.5 py-1.5 text-xs font-semibold text-ink transition hover:border-teal hover:bg-teal/5 hover:text-teal"
                    key={preset.label}
                    onClick={() => openNewPlanModal(preset)}
                    type="button"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>
          )}
        </section>
      )}

      {/* Create Trip Plan Modal */}
      {user && showModal && (
        <div
          aria-labelledby="new-plan-title"
          aria-modal="true"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-[2px]"
          data-lenis-prevent
          role="dialog"
        >
          <div className="max-h-[88vh] w-full max-w-lg overflow-y-auto overscroll-contain rounded-3xl border border-sand bg-white p-6 shadow-2xl animate-in fade-in zoom-in-95 duration-150">
            <div className="flex items-start justify-between gap-3">
              <div>
                <span className="font-mono text-[10px] font-bold uppercase tracking-widest text-teal">
                  New Boarding Pass
                </span>
                <h3 className="mt-0.5 font-display text-xl font-bold text-ink" id="new-plan-title">
                  Sketch Your Next Escape
                </h3>
              </div>
              <button
                aria-label="Close modal"
                className="rounded-xl p-1.5 text-muted hover:bg-sand/40 hover:text-ink"
                disabled={creating}
                onClick={() => setShowModal(false)}
                type="button"
              >
                <X size={18} />
              </button>
            </div>

            {/* 1-Click Starter Moods */}
            <div className="mt-4">
              <p className="text-[11px] font-bold uppercase tracking-wider text-muted">
                Quick Vibe Fillers
              </p>
              <div className="mt-2 flex flex-wrap gap-1.5">
                {QUICK_IDEA_PRESETS.map((preset) => (
                  <button
                    className="rounded-full border border-sand bg-cream/50 px-3 py-1 text-[11px] font-semibold text-ink transition hover:border-teal hover:text-teal"
                    key={preset.label}
                    onClick={() => {
                      setNewName(preset.name);
                      setNewDesc(preset.desc);
                      setNewTravelers(preset.travelers);
                      setNewDays(preset.days);
                      setNewBudget(preset.budget);
                      setModalError("");
                    }}
                    type="button"
                  >
                    {preset.label}
                  </button>
                ))}
              </div>
            </div>

            {modalError && (
              <div
                className="mt-4 flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-3.5 py-2.5 text-xs text-rose-800"
                role="alert"
              >
                <AlertCircle className="shrink-0 text-rose-600" size={15} />
                <span>{modalError}</span>
              </div>
            )}

            <form className="mt-5 space-y-4" onSubmit={handleCreateProject}>
              <div>
                <label className="block text-xs font-bold text-ink" htmlFor="plan-name">
                  Trip Title *
                </label>
                <input
                  className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-sm text-ink outline-none focus:border-teal focus:bg-white"
                  id="plan-name"
                  onChange={(e) => setNewName(e.target.value)}
                  placeholder="e.g. Winter in Himachal"
                  required
                  type="text"
                  value={newName}
                />
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-bold text-ink" htmlFor="plan-pax">
                    Travelers
                  </label>
                  <input
                    className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs font-semibold tabular-nums text-ink outline-none focus:border-teal focus:bg-white"
                    id="plan-pax"
                    min={1}
                    onChange={(e) => setNewTravelers(e.target.value)}
                    type="number"
                    value={newTravelers}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink" htmlFor="plan-days">
                    Days
                  </label>
                  <input
                    className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs font-semibold tabular-nums text-ink outline-none focus:border-teal focus:bg-white"
                    id="plan-days"
                    min={1}
                    onChange={(e) => setNewDays(e.target.value)}
                    type="number"
                    value={newDays}
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-ink" htmlFor="plan-budget">
                    Budget (₹)
                  </label>
                  <input
                    className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs font-semibold tabular-nums text-ink outline-none focus:border-teal focus:bg-white"
                    id="plan-budget"
                    min={5000}
                    onChange={(e) => setNewBudget(e.target.value)}
                    step={1000}
                    type="number"
                    value={newBudget}
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-ink" htmlFor="plan-desc">
                  Vibe & Preferences
                </label>
                <textarea
                  className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs leading-relaxed text-ink outline-none focus:border-teal focus:bg-white"
                  id="plan-desc"
                  onChange={(e) => setNewDesc(e.target.value)}
                  placeholder="e.g. Boutique mountain stays, slow cafe mornings, sunset boat..."
                  rows={3}
                  value={newDesc}
                />
              </div>

              <div className="flex justify-end gap-2.5 border-t border-sand/60 pt-4">
                <button
                  className="rounded-xl px-4 py-2 text-xs font-semibold text-muted hover:bg-sand/40"
                  disabled={creating}
                  onClick={() => setShowModal(false)}
                  type="button"
                >
                  Cancel
                </button>
                <button
                  className="button-teal rounded-xl px-5 py-2 text-xs font-bold shadow-xs disabled:opacity-50"
                  disabled={creating}
                  type="submit"
                >
                  {creating ? "Creating..." : "Create Boarding Pass"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Toast Notification */}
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
            className="ml-1 opacity-75 hover:opacity-100"
            onClick={() => setToast(null)}
            type="button"
          >
            <X size={13} />
          </button>
        </div>
      )}

      {/* Accessible Delete Confirmation */}
      <ConfirmDialog
        confirmLabel="Remove Plan"
        description={`Remove "${deleteTarget?.name || ""}" from your saved boarding passes?`}
        loading={deleting}
        onCancel={() => setDeleteTarget(null)}
        onConfirm={confirmDeleteProject}
        open={Boolean(deleteTarget)}
        title="Delete Trip Plan?"
        tone="danger"
      />
    </div>
  );
}
