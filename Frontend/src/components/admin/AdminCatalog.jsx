import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import {
  ArrowUpDown,
  Clock,
  Compass,
  Copy,
  Edit2,
  ExternalLink,
  LayoutGrid,
  List,
  MapPin,
  Plus,
  RefreshCw,
  Search,
  Star,
  Trash2,
  X,
} from "lucide-react";
import { FALLBACK_IMG, REGIONS } from "./adminConstants";

export function AdminCatalog({
  destinations = [],
  loading = false,
  onCreate,
  onEdit,
  onDelete,
  onDuplicate,
  onTogglePublish,
  onToggleFeatured,
}) {
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all"); // all | published | draft | featured
  const [selectedRegion, setSelectedRegion] = useState("All");
  const [sortBy, setSortBy] = useState("newest"); // newest | price_asc | price_desc | title
  const [viewMode, setViewMode] = useState("table"); // table | cards

  const counts = useMemo(() => {
    const published = destinations.filter((d) => d.is_published !== false).length;
    const drafts = destinations.length - published;
    const featured = destinations.filter((d) => Boolean(d.featured)).length;
    return { all: destinations.length, published, drafts, featured };
  }, [destinations]);

  const filtered = useMemo(() => {
    const list = destinations.filter((dest) => {
      const q = search.trim().toLowerCase();
      const matchesSearch =
        !q ||
        (dest.title || dest.name || "").toLowerCase().includes(q) ||
        (dest.state || "").toLowerCase().includes(q) ||
        (dest.city || "").toLowerCase().includes(q) ||
        (dest.region || "").toLowerCase().includes(q) ||
        (dest.country || "").toLowerCase().includes(q) ||
        (dest.slug || "").toLowerCase().includes(q);

      let matchesStatus = true;
      if (statusFilter === "published") matchesStatus = dest.is_published !== false;
      if (statusFilter === "draft") matchesStatus = dest.is_published === false;
      if (statusFilter === "featured") matchesStatus = Boolean(dest.featured);

      let matchesRegion = true;
      if (selectedRegion !== "All") {
        matchesRegion = (dest.region || "North").toLowerCase() === selectedRegion.toLowerCase();
      }

      return matchesSearch && matchesStatus && matchesRegion;
    });

    const getNumericPrice = (d) =>
      parseInt(String(d.price || "19500").replace(/[^0-9]/g, ""), 10) || 0;

    return [...list].sort((a, b) => {
      if (sortBy === "price_asc") return getNumericPrice(a) - getNumericPrice(b);
      if (sortBy === "price_desc") return getNumericPrice(b) - getNumericPrice(a);
      if (sortBy === "title") {
        return (a.title || a.name || "").localeCompare(b.title || b.name || "");
      }
      return 0;
    });
  }, [destinations, search, statusFilter, selectedRegion, sortBy]);

  function clearFilters() {
    setSearch("");
    setStatusFilter("all");
    setSelectedRegion("All");
  }

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="rounded-2xl border border-sand/80 bg-white p-4 shadow-2xs space-y-3.5">
        <div className="flex flex-col gap-3 lg:flex-row lg:items-center lg:justify-between">
          {/* Search */}
          <div className="relative flex-1 lg:max-w-md">
            <Search className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" size={15} />
            <input
              aria-label="Search destinations"
              className="w-full rounded-xl border border-sand bg-cream/35 py-2 pl-9 pr-8 text-xs text-ink outline-none transition focus:border-teal focus:bg-white focus:ring-2 focus:ring-teal/15"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search title, slug, state, region..."
              type="search"
              value={search}
            />
            {search && (
              <button
                aria-label="Clear search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-0.5 text-muted hover:text-ink"
                onClick={() => setSearch("")}
                type="button"
              >
                <X size={14} />
              </button>
            )}
          </div>

          {/* Sort + View Mode */}
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-1.5 rounded-xl border border-sand bg-cream/35 px-2.5 py-1.5 text-xs">
              <ArrowUpDown className="text-muted" size={13} />
              <select
                aria-label="Sort destinations"
                className="bg-transparent text-xs font-medium text-ink outline-none"
                onChange={(e) => setSortBy(e.target.value)}
                value={sortBy}
              >
                <option value="newest">Sort: Default</option>
                <option value="title">Title (A–Z)</option>
                <option value="price_asc">Price: Low to High</option>
                <option value="price_desc">Price: High to Low</option>
              </select>
            </div>

            <div className="flex rounded-xl border border-sand bg-cream/35 p-0.5">
              <button
                aria-label="Table view"
                aria-pressed={viewMode === "table"}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "table" ? "bg-teal text-cream shadow-xs" : "text-muted hover:text-ink"
                }`}
                onClick={() => setViewMode("table")}
                type="button"
              >
                <List size={14} />
                <span className="hidden sm:inline">Table</span>
              </button>
              <button
                aria-label="Card grid view"
                aria-pressed={viewMode === "cards"}
                className={`flex items-center gap-1.5 rounded-lg px-2.5 py-1 text-xs font-semibold transition ${
                  viewMode === "cards" ? "bg-teal text-cream shadow-xs" : "text-muted hover:text-ink"
                }`}
                onClick={() => setViewMode("cards")}
                type="button"
              >
                <LayoutGrid size={14} />
                <span className="hidden sm:inline">Grid</span>
              </button>
            </div>
          </div>
        </div>

        {/* Status Segmented Tabs + Region Filters */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-t border-sand/60 pt-3">
          <div className="flex flex-wrap items-center gap-1.5">
            {[
              { id: "all", label: "All", count: counts.all, activeCls: "bg-ink text-cream" },
              { id: "published", label: "Published", count: counts.published, activeCls: "bg-emerald-700 text-white" },
              { id: "draft", label: "Drafts", count: counts.drafts, activeCls: "bg-amber-600 text-white" },
              { id: "featured", label: "Featured", count: counts.featured, activeCls: "bg-gold text-deep" },
            ].map((tab) => (
              <button
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold transition ${
                  statusFilter === tab.id
                    ? tab.activeCls
                    : "bg-sand/30 text-ink/75 hover:bg-sand/60"
                }`}
                key={tab.id}
                onClick={() => setStatusFilter(tab.id)}
                type="button"
              >
                <span>{tab.label}</span>
                <span className="font-mono text-[10px] opacity-85 tabular-nums">{tab.count}</span>
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center gap-1">
            {REGIONS.map((reg) => (
              <button
                className={`rounded-lg px-2 py-1 text-[11px] font-medium transition ${
                  selectedRegion === reg
                    ? "bg-teal/15 font-semibold text-teal"
                    : "text-muted hover:bg-sand/30 hover:text-ink"
                }`}
                key={reg}
                onClick={() => setSelectedRegion(reg)}
                type="button"
              >
                {reg}
              </button>
            ))}
          </div>
        </div>
      </div>

      {/* Results Header */}
      <div className="flex items-center justify-between px-1 text-xs text-muted">
        <span>
          Showing <strong className="font-semibold text-ink tabular-nums">{filtered.length}</strong> of{" "}
          <strong className="font-semibold text-ink tabular-nums">{destinations.length}</strong> destinations
        </span>
        {(search || statusFilter !== "all" || selectedRegion !== "All") && (
          <button
            className="font-semibold text-teal hover:underline"
            onClick={clearFilters}
            type="button"
          >
            Reset filters
          </button>
        )}
      </div>

      {/* Content */}
      {loading ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-sand bg-white">
          <RefreshCw className="animate-spin text-teal" size={24} />
          <p className="mt-3 text-xs font-medium text-muted">Loading destination records...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="flex min-h-[280px] flex-col items-center justify-center rounded-2xl border border-dashed border-sand bg-white p-8 text-center">
          <Compass className="text-muted/60" size={34} />
          <h3 className="mt-3 font-display text-base font-bold text-ink">
            No matching destinations found
          </h3>
          <p className="mt-1 max-w-sm text-xs text-muted">
            Adjust your filters or create a new destination package for the live catalog.
          </p>
          <div className="mt-4 flex items-center gap-2">
            <button
              className="rounded-xl border border-sand bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-sand/30"
              onClick={clearFilters}
              type="button"
            >
              Clear filters
            </button>
            <button
              className="button-teal inline-flex items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-semibold"
              onClick={onCreate}
              type="button"
            >
              <Plus size={14} /> New Destination
            </button>
          </div>
        </div>
      ) : viewMode === "table" ? (
        <div className="overflow-hidden rounded-2xl border border-sand/80 bg-white shadow-2xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-sand bg-cream/60 text-[11px] font-bold uppercase tracking-wider text-muted">
                <tr>
                  <th className="px-5 py-3.5">Destination</th>
                  <th className="px-4 py-3.5">Region & Mood</th>
                  <th className="px-4 py-3.5">Price & Stay</th>
                  <th className="px-4 py-3.5">Visibility</th>
                  <th className="px-4 py-3.5">Spotlight</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/50">
                {filtered.map((dest) => {
                  const isPub = dest.is_published !== false;
                  const isFeat = Boolean(dest.featured);
                  const heroImg = dest.image || dest.image_url || dest.media?.[0]?.url || FALLBACK_IMG;
                  const priceNum = Number(String(dest.price || "19500").replace(/[^0-9]/g, ""));

                  return (
                    <tr
                      className="group transition-colors hover:bg-cream/40"
                      key={dest.id || dest.slug}
                    >
                      <td className="px-5 py-3.5">
                        <div className="flex items-center gap-3.5">
                          <img
                            alt=""
                            className="h-11 w-14 shrink-0 rounded-xl border border-sand/70 object-cover"
                            onError={(e) => {
                              e.target.src = FALLBACK_IMG;
                            }}
                            src={heroImg}
                          />
                          <div className="min-w-0">
                            <p className="truncate font-semibold text-ink">
                              {dest.title || dest.name}
                            </p>
                            <div className="mt-0.5 flex items-center gap-1.5 text-[11px] text-muted">
                              <MapPin size={11} />
                              <span className="truncate">
                                {dest.state ? `${dest.state}, ` : ""}
                                {dest.country || "India"}
                              </span>
                              <span>·</span>
                              <code className="font-mono text-[10px]">/{dest.slug}</code>
                            </div>
                          </div>
                        </div>
                      </td>

                      <td className="px-4 py-3.5">
                        <span className="inline-block rounded-md bg-teal/10 px-2 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
                          {dest.region || "North"}
                        </span>
                        {dest.label && (
                          <p className="mt-1 text-[11px] text-muted">{dest.label}</p>
                        )}
                      </td>

                      <td className="px-4 py-3.5">
                        <p className="font-semibold tabular-nums text-ink">
                          ₹{priceNum.toLocaleString("en-IN")}
                        </p>
                        <p className="mt-0.5 flex items-center gap-1 text-[11px] text-muted">
                          <Clock size={11} />
                          <span>{dest.duration || `${dest.duration_days || 6} days`}</span>
                        </p>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          aria-label={`Toggle publish status for ${dest.title || dest.name}`}
                          className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            isPub
                              ? "bg-emerald-50 text-emerald-700 hover:bg-emerald-100"
                              : "bg-amber-50 text-amber-800 hover:bg-amber-100"
                          }`}
                          onClick={() => onTogglePublish(dest)}
                          type="button"
                        >
                          <span
                            className={`h-1.5 w-1.5 rounded-full ${
                              isPub ? "bg-emerald-600" : "bg-amber-500"
                            }`}
                          />
                          {isPub ? "Published" : "Draft"}
                        </button>
                      </td>

                      <td className="px-4 py-3.5">
                        <button
                          aria-label={`Toggle featured status for ${dest.title || dest.name}`}
                          className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[11px] font-semibold transition ${
                            isFeat
                              ? "bg-amber-100/70 text-amber-900 hover:bg-amber-200/70"
                              : "text-muted hover:bg-sand/40 hover:text-ink"
                          }`}
                          onClick={() => onToggleFeatured(dest)}
                          type="button"
                        >
                          <Star className={isFeat ? "fill-gold text-gold" : "text-muted"} size={12} />
                          {isFeat ? "Featured" : "Standard"}
                        </button>
                      </td>

                      <td className="px-5 py-3.5 text-right">
                        <div className="inline-flex items-center gap-1">
                          <Link
                            aria-label={`Preview ${dest.title || dest.name}`}
                            className="rounded-lg p-1.5 text-muted transition hover:bg-sand/40 hover:text-teal"
                            target="_blank"
                            title="Preview live page"
                            to={`/destinations/${dest.slug}`}
                          >
                            <ExternalLink size={14} />
                          </Link>
                          <button
                            aria-label={`Duplicate ${dest.title || dest.name}`}
                            className="rounded-lg p-1.5 text-muted transition hover:bg-sand/40 hover:text-ink"
                            onClick={() => onDuplicate(dest)}
                            title="Duplicate as draft"
                            type="button"
                          >
                            <Copy size={14} />
                          </button>
                          <button
                            aria-label={`Edit ${dest.title || dest.name}`}
                            className="rounded-lg p-1.5 text-teal transition hover:bg-teal hover:text-white"
                            onClick={() => onEdit(dest)}
                            title="Edit destination"
                            type="button"
                          >
                            <Edit2 size={14} />
                          </button>
                          <button
                            aria-label={`Delete ${dest.title || dest.name}`}
                            className="rounded-lg p-1.5 text-muted transition hover:bg-rose-50 hover:text-rose-600"
                            onClick={() => onDelete(dest)}
                            title="Delete destination"
                            type="button"
                          >
                            <Trash2 size={14} />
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
      ) : (
        <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
          {filtered.map((dest) => {
            const isPub = dest.is_published !== false;
            const isFeat = Boolean(dest.featured);
            const heroImg = dest.image || dest.image_url || dest.media?.[0]?.url || FALLBACK_IMG;
            const priceNum = Number(String(dest.price || "19500").replace(/[^0-9]/g, ""));

            return (
              <article
                className="group flex flex-col overflow-hidden rounded-2xl border border-sand/80 bg-white shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md"
                key={dest.id || dest.slug}
              >
                <div className="relative aspect-[16/10] w-full overflow-hidden bg-sand/30">
                  <img
                    alt=""
                    className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-105"
                    onError={(e) => {
                      e.target.src = FALLBACK_IMG;
                    }}
                    src={heroImg}
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-transparent to-black/25" />

                  <div className="absolute left-3 top-3 flex items-center gap-1.5">
                    <span className="rounded-full bg-white/95 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
                      {dest.region || "North"}
                    </span>
                    <button
                      aria-label="Toggle featured"
                      className={`rounded-full p-1 transition ${
                        isFeat ? "bg-gold text-deep" : "bg-black/45 text-white hover:bg-black/65"
                      }`}
                      onClick={() => onToggleFeatured(dest)}
                      title={isFeat ? "Featured" : "Mark featured"}
                      type="button"
                    >
                      <Star className={isFeat ? "fill-deep" : ""} size={12} />
                    </button>
                  </div>

                  <button
                    className={`absolute right-3 top-3 rounded-full px-2.5 py-0.5 text-[10px] font-bold shadow-sm transition ${
                      isPub ? "bg-emerald-600 text-white" : "bg-amber-500 text-white"
                    }`}
                    onClick={() => onTogglePublish(dest)}
                    type="button"
                  >
                    {isPub ? "Published" : "Draft"}
                  </button>

                  <div className="absolute bottom-3 left-3 right-3 text-white">
                    <p className="text-[10px] font-semibold uppercase tracking-wider text-warm">
                      {dest.state || dest.country || "India"}
                    </p>
                    <h3 className="font-display text-lg font-bold leading-snug text-cream">
                      {dest.title || dest.name}
                    </h3>
                  </div>
                </div>

                <div className="flex flex-1 flex-col justify-between p-4">
                  <div className="flex flex-wrap gap-1">
                    {Array.isArray(dest.highlights) &&
                      dest.highlights.slice(0, 3).map((h, i) => (
                        <span
                          className="rounded-md bg-cream px-2 py-0.5 text-[10px] font-medium text-ink border border-sand/60"
                          key={i}
                        >
                          {h}
                        </span>
                      ))}
                  </div>

                  <div className="mt-4 flex items-center justify-between border-t border-sand/60 pt-3">
                    <div>
                      <p className="font-display text-sm font-bold tabular-nums text-ink">
                        ₹{priceNum.toLocaleString("en-IN")}
                      </p>
                      <p className="text-[10px] text-muted">
                        {dest.duration || `${dest.duration_days || 6} days`}
                      </p>
                    </div>
                    <div className="flex items-center gap-1.5">
                      <Link
                        aria-label={`Preview ${dest.title || dest.name}`}
                        className="rounded-lg border border-sand p-1.5 text-muted hover:bg-sand/40 hover:text-teal"
                        target="_blank"
                        to={`/destinations/${dest.slug}`}
                      >
                        <ExternalLink size={13} />
                      </Link>
                      <button
                        aria-label={`Delete ${dest.title || dest.name}`}
                        className="rounded-lg border border-sand p-1.5 text-muted hover:border-rose-200 hover:bg-rose-50 hover:text-rose-600"
                        onClick={() => onDelete(dest)}
                        type="button"
                      >
                        <Trash2 size={13} />
                      </button>
                      <button
                        className="rounded-lg bg-teal px-3 py-1.5 text-xs font-semibold text-cream transition hover:bg-teal-hover"
                        onClick={() => onEdit(dest)}
                        type="button"
                      >
                        Edit
                      </button>
                    </div>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}
    </div>
  );
}
