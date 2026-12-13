import { useMemo, useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  Heart,
  MessageCircle,
  Plus,
  RotateCcw,
  Search,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import {
  loadRoastConfig,
  resetRoastConfig,
  saveRoastConfig,
} from "../../services/roastStore";
import { SarcasticButton } from "../ui/SarcasticButton";
import { SarcasticSaveButton } from "../ui/SarcasticSaveButton";

export function AdminButtonRoasts({
  destinations = [],
  onToast,
  onConfirm,
}) {
  const [config, setConfig] = useState(() => loadRoastConfig());
  const [scope, setScope] = useState("destinations"); // "destinations" | "global"
  const [search, setSearch] = useState("");
  const [selectedKey, setSelectedKey] = useState(() => {
    const slugs = Object.keys(loadRoastConfig().destinations);
    return slugs[0] || "kerala";
  });

  // Add new line states
  const [newCtaLine, setNewCtaLine] = useState("");
  const [newWishlistLine, setNewWishlistLine] = useState("");
  const [newGlobalLine, setNewGlobalLine] = useState("");

  // Create new destination roast group
  const [showCreate, setShowCreate] = useState(false);
  const [newSlug, setNewSlug] = useState("");

  const destSlugs = useMemo(() => {
    const keys = Object.keys(config.destinations || {});
    const q = search.trim().toLowerCase();
    return q ? keys.filter((k) => k.toLowerCase().includes(q)) : keys;
  }, [config.destinations, search]);

  const globalKeys = useMemo(() => {
    const keys = Object.keys(config.global || {});
    const q = search.trim().toLowerCase();
    return q
      ? keys.filter((k) => {
          const item = config.global[k];
          return (
            k.toLowerCase().includes(q) ||
            item?.label?.toLowerCase().includes(q) ||
            item?.location?.toLowerCase().includes(q)
          );
        })
      : keys;
  }, [config.global, search]);

  const unconfiguredDestinations = useMemo(() => {
    const existing = new Set(Object.keys(config.destinations || {}));
    return destinations.filter((d) => d.slug && !existing.has(d.slug.toLowerCase()));
  }, [destinations, config.destinations]);

  function persist(nextConfig, msg) {
    setConfig(nextConfig);
    saveRoastConfig(nextConfig);
    if (msg && onToast) onToast(msg);
  }

  function handleScopeSwitch(nextScope) {
    setScope(nextScope);
    if (nextScope === "destinations") {
      const first = Object.keys(config.destinations || {})[0];
      if (first) setSelectedKey(first);
    } else {
      const first = Object.keys(config.global || {})[0];
      if (first) setSelectedKey(first);
    }
  }

  // Destination CRUD
  function handleCreateDestGroup(e) {
    e.preventDefault();
    const clean = newSlug
      .trim()
      .toLowerCase()
      .replace(/[^a-z0-9-]+/g, "-")
      .replace(/^-|-$/g, "");
    if (!clean) return;
    if (config.destinations[clean]) {
      setSelectedKey(clean);
      setShowCreate(false);
      setNewSlug("");
      return;
    }

    const next = {
      ...config,
      destinations: {
        ...config.destinations,
        [clean]: {
          cta: [`${clean} awaits ✨`, "Still thinking? 😉", "Plan on WhatsApp ⚡"],
          wishlist: [`${clean} saved! ❤️`, "Trip kab karoge? 🧐"],
        },
      },
    };
    persist(next, `Created button set for "${clean}"`);
    setScope("destinations");
    setSelectedKey(clean);
    setShowCreate(false);
    setNewSlug("");
  }

  function handleDeleteDestGroup(slug) {
    onConfirm({
      title: `Delete button texts for "${slug}"?`,
      description: "This destination will fall back to the generic CTA and Wishlist button copy.",
      confirmLabel: "Delete Set",
      tone: "danger",
      action: async () => {
        const nextDest = { ...config.destinations };
        delete nextDest[slug];
        const next = { ...config, destinations: nextDest };
        persist(next, `Removed custom buttons for "${slug}"`);
        const remaining = Object.keys(nextDest);
        setSelectedKey(remaining[0] || "");
      },
    });
  }

  function updateDestLines(slug, bucket, nextLines, toastText) {
    const curr = config.destinations[slug] || { cta: [], wishlist: [] };
    const next = {
      ...config,
      destinations: {
        ...config.destinations,
        [slug]: {
          ...curr,
          [bucket]: nextLines,
        },
      },
    };
    persist(next, toastText);
  }

  function updateGlobalLines(key, nextLines, toastText) {
    const curr = config.global[key];
    if (!curr) return;
    const next = {
      ...config,
      global: {
        ...config.global,
        [key]: {
          ...curr,
          lines: nextLines,
        },
      },
    };
    persist(next, toastText);
  }

  function moveItem(arr, index, delta) {
    const target = index + delta;
    if (target < 0 || target >= arr.length) return arr;
    const copy = [...arr];
    [copy[index], copy[target]] = [copy[target], copy[index]];
    return copy;
  }

  function handleResetAll() {
    onConfirm({
      title: "Reset all hover button texts?",
      description: "Restores all global and destination-specific button morph texts back to defaults.",
      confirmLabel: "Reset Defaults",
      tone: "primary",
      action: async () => {
        const fresh = resetRoastConfig();
        setConfig(fresh);
        setSelectedKey(
          scope === "destinations"
            ? Object.keys(fresh.destinations)[0] || ""
            : Object.keys(fresh.global)[0] || ""
        );
        if (onToast) onToast("All hover button texts restored to defaults");
      },
    });
  }

  const activeDestGroup = scope === "destinations" ? config.destinations[selectedKey] : null;
  const activeGlobalGroup = scope === "global" ? config.global[selectedKey] : null;

  return (
    <div className="space-y-5">
      {/* Top Controls Bar */}
      <div className="flex flex-col gap-3 rounded-2xl border border-sand/80 bg-white p-4 shadow-2xs sm:flex-row sm:items-center sm:justify-between">
        <div className="inline-flex rounded-xl border border-sand bg-cream/40 p-1">
          <button
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              scope === "destinations" ? "bg-teal text-cream shadow-xs" : "text-muted hover:text-ink"
            }`}
            onClick={() => handleScopeSwitch("destinations")}
            type="button"
          >
            Destination Buttons ({Object.keys(config.destinations || {}).length})
          </button>
          <button
            className={`rounded-lg px-3.5 py-1.5 text-xs font-semibold transition ${
              scope === "global" ? "bg-teal text-cream shadow-xs" : "text-muted hover:text-ink"
            }`}
            onClick={() => handleScopeSwitch("global")}
            type="button"
          >
            Global Placements ({Object.keys(config.global || {}).length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <button
            className="inline-flex items-center gap-1.5 rounded-xl border border-sand bg-white px-3 py-2 text-xs font-semibold text-muted transition hover:bg-sand/30 hover:text-ink"
            onClick={handleResetAll}
            type="button"
          >
            <RotateCcw size={13} /> Reset All
          </button>
          <button
            className="button-gold inline-flex items-center gap-1.5 rounded-xl px-3.5 py-2 text-xs font-bold shadow-xs"
            onClick={() => setShowCreate(true)}
            type="button"
          >
            <Plus size={14} /> Add Destination Set
          </button>
        </div>
      </div>

      {/* Create New Destination Roast Form */}
      {showCreate && (
        <form
          className="flex flex-col gap-3 rounded-2xl border border-teal/25 bg-white p-4 shadow-sm sm:flex-row sm:items-end"
          onSubmit={handleCreateDestGroup}
        >
          <div className="flex-1">
            <label className="block text-xs font-bold text-ink" htmlFor="new-roast-slug">
              Destination Slug
            </label>
            <input
              className="mt-1 w-full rounded-xl border border-sand bg-cream/30 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
              id="new-roast-slug"
              onChange={(e) => setNewSlug(e.target.value)}
              placeholder="e.g. spiti-valley or varanasi"
              required
              type="text"
              value={newSlug}
            />
          </div>

          {unconfiguredDestinations.length > 0 && (
            <div className="sm:w-56">
              <label className="block text-xs font-bold text-ink" htmlFor="pick-unconfigured">
                Or Pick From Catalog
              </label>
              <select
                className="mt-1 w-full rounded-xl border border-sand bg-cream/30 p-2.5 text-xs text-ink outline-none focus:border-teal"
                id="pick-unconfigured"
                onChange={(e) => setNewSlug(e.target.value)}
                value=""
              >
                <option value="">Select destination...</option>
                {unconfiguredDestinations.map((d) => (
                  <option key={d.slug} value={d.slug}>
                    {d.name || d.title} ({d.slug})
                  </option>
                ))}
              </select>
            </div>
          )}

          <div className="flex items-center gap-2">
            <button
              className="rounded-xl px-3 py-2 text-xs font-semibold text-muted hover:bg-sand/40"
              onClick={() => setShowCreate(false)}
              type="button"
            >
              Cancel
            </button>
            <button className="button-teal rounded-xl px-4 py-2 text-xs font-bold" type="submit">
              Create Set
            </button>
          </div>
        </form>
      )}

      {/* Split Master-Detail Workspace */}
      <div className="grid gap-6 lg:grid-cols-[290px_1fr]">
        {/* Left List */}
        <div className="rounded-2xl border border-sand/80 bg-white p-3 shadow-2xs">
          <div className="relative mb-3">
            <Search className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-muted" size={14} />
            <input
              aria-label="Filter button groups"
              className="w-full rounded-xl border border-sand bg-cream/35 py-2 pl-8 pr-7 text-xs text-ink outline-none focus:border-teal focus:bg-white"
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter..."
              type="search"
              value={search}
            />
            {search && (
              <button
                aria-label="Clear filter"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted hover:text-ink"
                onClick={() => setSearch("")}
                type="button"
              >
                <X size={13} />
              </button>
            )}
          </div>

          <div className="max-h-[540px] space-y-1 overflow-y-auto pr-1">
            {scope === "destinations" ? (
              destSlugs.length === 0 ? (
                <p className="py-6 text-center text-xs text-muted">No matching destination sets.</p>
              ) : (
                destSlugs.map((slug) => {
                  const g = config.destinations[slug];
                  const isActive = selectedKey === slug;
                  return (
                    <button
                      className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition ${
                        isActive
                          ? "bg-teal text-cream shadow-xs"
                          : "text-ink hover:bg-cream/70"
                      }`}
                      key={slug}
                      onClick={() => setSelectedKey(slug)}
                      type="button"
                    >
                      <span className="font-semibold capitalize">{slug.replace(/-/g, " ")}</span>
                      <span
                        className={`rounded-full px-2 py-0.5 font-mono text-[10px] ${
                          isActive ? "bg-white/15 text-cream" : "bg-sand/50 text-muted"
                        }`}
                      >
                        {(g?.cta?.length || 0) + (g?.wishlist?.length || 0)}
                      </span>
                    </button>
                  );
                })
              )
            ) : (
              globalKeys.map((key) => {
                const g = config.global[key];
                const isActive = selectedKey === key;
                return (
                  <button
                    className={`flex w-full items-center justify-between rounded-xl px-3 py-2.5 text-left text-xs transition ${
                      isActive ? "bg-teal text-cream shadow-xs" : "text-ink hover:bg-cream/70"
                    }`}
                    key={key}
                    onClick={() => setSelectedKey(key)}
                    type="button"
                  >
                    <div className="min-w-0 pr-2">
                      <p className="truncate font-semibold">{g?.label || key}</p>
                      <p className={`truncate text-[10px] ${isActive ? "text-cream/70" : "text-muted"}`}>
                        {g?.location}
                      </p>
                    </div>
                    <span
                      className={`shrink-0 rounded-full px-2 py-0.5 font-mono text-[10px] ${
                        isActive ? "bg-white/15 text-cream" : "bg-sand/50 text-muted"
                      }`}
                    >
                      {g?.lines?.length || 0}
                    </span>
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Detail Editor */}
        <div className="rounded-2xl border border-sand/80 bg-white p-5 shadow-2xs sm:p-6">
          {scope === "destinations" && activeDestGroup ? (
            <div className="space-y-6">
              {/* Header + Live Hover Playground */}
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand/60 pb-4">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal">
                    Destination Slug: /{selectedKey}
                  </span>
                  <h2 className="mt-0.5 font-display text-xl font-bold capitalize text-ink">
                    {selectedKey.replace(/-/g, " ")} Hover Buttons
                  </h2>
                </div>

                <div className="flex flex-wrap items-center gap-2.5">
                  <SarcasticButton
                    className="button-gold px-4 py-2 text-xs font-bold shadow-xs"
                    defaultText="Hover Me x2+ (CTA Test)"
                    destinationSlug={selectedKey}
                    icon={MessageCircle}
                    type="button"
                  />
                  <SarcasticSaveButton slug={selectedKey} />
                  <button
                    aria-label={`Delete ${selectedKey} button set`}
                    className="rounded-xl border border-rose-200 bg-rose-50 p-2 text-rose-600 transition hover:bg-rose-100"
                    onClick={() => handleDeleteDestGroup(selectedKey)}
                    title="Delete this destination's custom texts"
                    type="button"
                  >
                    <Trash2 size={15} />
                  </button>
                </div>
              </div>

              {/* CTA Lines Editor */}
              <div>
                <div className="flex items-center gap-2">
                  <Sparkles className="text-gold" size={15} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Action CTA Hover Lines ({activeDestGroup.cta.length})
                  </h3>
                </div>
                <p className="mt-0.5 text-[11px] text-muted">
                  Shown on &quot;Plan my trip&quot;, &quot;WhatsApp Blueprint&quot;, and package CTA buttons on repeat hovers.
                </p>

                <div className="mt-3 space-y-2">
                  {activeDestGroup.cta.map((line, idx) => (
                    <div className="flex items-center gap-2" key={idx}>
                      <span className="w-6 text-center font-mono text-[10px] font-bold text-muted">
                        #{idx + 2}
                      </span>
                      <input
                        aria-label={`CTA line ${idx + 1}`}
                        className="flex-1 rounded-xl border border-sand bg-cream/25 px-3 py-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                        onChange={(e) => {
                          const next = [...activeDestGroup.cta];
                          next[idx] = e.target.value;
                          updateDestLines(selectedKey, "cta", next);
                        }}
                        type="text"
                        value={line}
                      />
                      <button
                        aria-label="Move up"
                        className="rounded-lg p-1.5 text-muted hover:bg-sand/40 disabled:opacity-30"
                        disabled={idx === 0}
                        onClick={() =>
                          updateDestLines(selectedKey, "cta", moveItem(activeDestGroup.cta, idx, -1))
                        }
                        type="button"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        aria-label="Move down"
                        className="rounded-lg p-1.5 text-muted hover:bg-sand/40 disabled:opacity-30"
                        disabled={idx === activeDestGroup.cta.length - 1}
                        onClick={() =>
                          updateDestLines(selectedKey, "cta", moveItem(activeDestGroup.cta, idx, 1))
                        }
                        type="button"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        aria-label="Delete line"
                        className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600"
                        onClick={() =>
                          updateDestLines(
                            selectedKey,
                            "cta",
                            activeDestGroup.cta.filter((_, i) => i !== idx),
                            "Removed CTA hover text"
                          )
                        }
                        type="button"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    aria-label="New CTA hover line"
                    className="flex-1 rounded-xl border border-sand bg-cream/35 px-3 py-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                    onChange={(e) => setNewCtaLine(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newCtaLine.trim()) {
                        e.preventDefault();
                        updateDestLines(
                          selectedKey,
                          "cta",
                          [...activeDestGroup.cta, newCtaLine.trim()],
                          "Added CTA hover text"
                        );
                        setNewCtaLine("");
                      }
                    }}
                    placeholder="Add new CTA hover line..."
                    type="text"
                    value={newCtaLine}
                  />
                  <button
                    className="button-teal rounded-xl px-4 py-2 text-xs font-semibold"
                    onClick={() => {
                      if (!newCtaLine.trim()) return;
                      updateDestLines(
                        selectedKey,
                        "cta",
                        [...activeDestGroup.cta, newCtaLine.trim()],
                        "Added CTA hover text"
                      );
                      setNewCtaLine("");
                    }}
                    type="button"
                  >
                    Add Line
                  </button>
                </div>
              </div>

              {/* Wishlist Lines Editor */}
              <div className="border-t border-sand/70 pt-5">
                <div className="flex items-center gap-2">
                  <Heart className="fill-rose-500 text-rose-500" size={15} />
                  <h3 className="text-xs font-bold uppercase tracking-wider text-ink">
                    Wishlist Heart Hover Lines ({activeDestGroup.wishlist.length})
                  </h3>
                </div>
                <p className="mt-0.5 text-[11px] text-muted">
                  Expands inside the Heart button when hovered repeatedly on destination cards.
                </p>

                <div className="mt-3 space-y-2">
                  {activeDestGroup.wishlist.map((line, idx) => (
                    <div className="flex items-center gap-2" key={idx}>
                      <span className="w-6 text-center font-mono text-[10px] font-bold text-muted">
                        #{idx + 2}
                      </span>
                      <input
                        aria-label={`Wishlist line ${idx + 1}`}
                        className="flex-1 rounded-xl border border-sand bg-cream/25 px-3 py-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                        onChange={(e) => {
                          const next = [...activeDestGroup.wishlist];
                          next[idx] = e.target.value;
                          updateDestLines(selectedKey, "wishlist", next);
                        }}
                        type="text"
                        value={line}
                      />
                      <button
                        aria-label="Move up"
                        className="rounded-lg p-1.5 text-muted hover:bg-sand/40 disabled:opacity-30"
                        disabled={idx === 0}
                        onClick={() =>
                          updateDestLines(selectedKey, "wishlist", moveItem(activeDestGroup.wishlist, idx, -1))
                        }
                        type="button"
                      >
                        <ArrowUp size={13} />
                      </button>
                      <button
                        aria-label="Move down"
                        className="rounded-lg p-1.5 text-muted hover:bg-sand/40 disabled:opacity-30"
                        disabled={idx === activeDestGroup.wishlist.length - 1}
                        onClick={() =>
                          updateDestLines(selectedKey, "wishlist", moveItem(activeDestGroup.wishlist, idx, 1))
                        }
                        type="button"
                      >
                        <ArrowDown size={13} />
                      </button>
                      <button
                        aria-label="Delete line"
                        className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600"
                        onClick={() =>
                          updateDestLines(
                            selectedKey,
                            "wishlist",
                            activeDestGroup.wishlist.filter((_, i) => i !== idx),
                            "Removed wishlist hover text"
                          )
                        }
                        type="button"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  ))}
                </div>

                <div className="mt-3 flex gap-2">
                  <input
                    aria-label="New wishlist hover line"
                    className="flex-1 rounded-xl border border-sand bg-cream/35 px-3 py-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                    onChange={(e) => setNewWishlistLine(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === "Enter" && newWishlistLine.trim()) {
                        e.preventDefault();
                        updateDestLines(
                          selectedKey,
                          "wishlist",
                          [...activeDestGroup.wishlist, newWishlistLine.trim()],
                          "Added wishlist hover text"
                        );
                        setNewWishlistLine("");
                      }
                    }}
                    placeholder="Add new wishlist hover line..."
                    type="text"
                    value={newWishlistLine}
                  />
                  <button
                    className="button-teal rounded-xl px-4 py-2 text-xs font-semibold"
                    onClick={() => {
                      if (!newWishlistLine.trim()) return;
                      updateDestLines(
                        selectedKey,
                        "wishlist",
                        [...activeDestGroup.wishlist, newWishlistLine.trim()],
                        "Added wishlist hover text"
                      );
                      setNewWishlistLine("");
                    }}
                    type="button"
                  >
                    Add Line
                  </button>
                </div>
              </div>
            </div>
          ) : scope === "global" && activeGlobalGroup ? (
            <div className="space-y-5">
              <div className="flex flex-wrap items-start justify-between gap-4 border-b border-sand/60 pb-4">
                <div>
                  <span className="font-mono text-[10px] font-bold uppercase tracking-wider text-teal">
                    {activeGlobalGroup.location}
                  </span>
                  <h2 className="mt-0.5 font-display text-xl font-bold text-ink">
                    {activeGlobalGroup.label}
                  </h2>
                </div>
                <SarcasticButton
                  className="button-gold px-4 py-2 text-xs font-bold shadow-xs"
                  defaultText="Hover Me x2+ (Preview)"
                  icon={Sparkles}
                  placementKey={selectedKey}
                  type="button"
                />
              </div>

              <div className="space-y-2">
                {activeGlobalGroup.lines.map((line, idx) => (
                  <div className="flex items-center gap-2" key={idx}>
                    <span className="w-6 text-center font-mono text-[10px] font-bold text-muted">
                      #{idx + 2}
                    </span>
                    <input
                      aria-label={`Line ${idx + 1}`}
                      className="flex-1 rounded-xl border border-sand bg-cream/25 px-3 py-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      onChange={(e) => {
                        const next = [...activeGlobalGroup.lines];
                        next[idx] = e.target.value;
                        updateGlobalLines(selectedKey, next);
                      }}
                      type="text"
                      value={line}
                    />
                    <button
                      aria-label="Move up"
                      className="rounded-lg p-1.5 text-muted hover:bg-sand/40 disabled:opacity-30"
                      disabled={idx === 0}
                      onClick={() =>
                        updateGlobalLines(selectedKey, moveItem(activeGlobalGroup.lines, idx, -1))
                      }
                      type="button"
                    >
                      <ArrowUp size={13} />
                    </button>
                    <button
                      aria-label="Move down"
                      className="rounded-lg p-1.5 text-muted hover:bg-sand/40 disabled:opacity-30"
                      disabled={idx === activeGlobalGroup.lines.length - 1}
                      onClick={() =>
                        updateGlobalLines(selectedKey, moveItem(activeGlobalGroup.lines, idx, 1))
                      }
                      type="button"
                    >
                      <ArrowDown size={13} />
                    </button>
                    <button
                      aria-label="Delete line"
                      className="rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600"
                      onClick={() =>
                        updateGlobalLines(
                          selectedKey,
                          activeGlobalGroup.lines.filter((_, i) => i !== idx),
                          "Removed hover text"
                        )
                      }
                      type="button"
                    >
                      <Trash2 size={13} />
                    </button>
                  </div>
                ))}
              </div>

              <div className="flex gap-2 pt-2">
                <input
                  aria-label="New global hover line"
                  className="flex-1 rounded-xl border border-sand bg-cream/35 px-3 py-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                  onChange={(e) => setNewGlobalLine(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "Enter" && newGlobalLine.trim()) {
                      e.preventDefault();
                      updateGlobalLines(
                        selectedKey,
                        [...activeGlobalGroup.lines, newGlobalLine.trim()],
                        "Added hover text"
                      );
                      setNewGlobalLine("");
                    }
                  }}
                  placeholder="Add new hover line..."
                  type="text"
                  value={newGlobalLine}
                />
                <button
                  className="button-teal rounded-xl px-4 py-2 text-xs font-semibold"
                  onClick={() => {
                    if (!newGlobalLine.trim()) return;
                    updateGlobalLines(
                      selectedKey,
                      [...activeGlobalGroup.lines, newGlobalLine.trim()],
                      "Added hover text"
                    );
                    setNewGlobalLine("");
                  }}
                  type="button"
                >
                  Add Line
                </button>
              </div>
            </div>
          ) : (
            <div className="py-12 text-center text-xs text-muted">
              Select a button group on the left or create a new destination set.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
