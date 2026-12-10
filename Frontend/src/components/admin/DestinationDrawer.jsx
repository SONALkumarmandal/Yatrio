import { useEffect, useState } from "react";
import {
  AlertCircle,
  Calendar,
  Check,
  Compass,
  DollarSign,
  Image as ImageIcon,
  MapPin,
  Plus,
  Trash2,
  X,
} from "lucide-react";
import { CURATED_PHOTO_PRESETS, FALLBACK_IMG, MOOD_PRESETS } from "./adminConstants";

const DEFAULT_TIMELINE = [
  { day: 1, title: "Touchdown & Scenic Transfer", vibe: "Airport pickup, boutique check-in" },
  { day: 2, title: "Secret Trails & Local Flavours", vibe: "Morning walk, artisanal lunch" },
  { day: 3, title: "Sunset Leisure & Stargazing", vibe: "Golden hour viewpoint, bonfire dinner" },
];

const TABS = [
  { id: "general", label: "Basics & Copy", icon: MapPin },
  { id: "media", label: "Media & Gallery", icon: ImageIcon },
  { id: "timeline", label: "Highlights & Flow", icon: Calendar },
  { id: "pricing", label: "Pricing & Publish", icon: DollarSign },
];

export function DestinationDrawer({
  open,
  editingDest,
  saving = false,
  errorMessage = "",
  onClose,
  onSave,
}) {
  const [activeTab, setActiveTab] = useState("general");
  const [formTitle, setFormTitle] = useState("");
  const [formSlug, setFormSlug] = useState("");
  const [formCountry, setFormCountry] = useState("India");
  const [formCity, setFormCity] = useState("");
  const [formState, setFormState] = useState("");
  const [formRegion, setFormRegion] = useState("North");
  const [formLabel, setFormLabel] = useState("Slow mornings");
  const [formPrice, setFormPrice] = useState("19500");
  const [formDuration, setFormDuration] = useState("6");
  const [formSeason, setFormSeason] = useState("October – March");
  const [formDesc, setFormDesc] = useState("");
  const [formImageUrl, setFormImageUrl] = useState(CURATED_PHOTO_PRESETS[0].url);
  const [formGallery, setFormGallery] = useState([]);
  const [newGalleryUrl, setNewGalleryUrl] = useState("");
  const [formPublished, setFormPublished] = useState(true);
  const [formFeatured, setFormFeatured] = useState(false);
  const [formHighlights, setFormHighlights] = useState([]);
  const [highlightInput, setHighlightInput] = useState("");
  const [formTimeline, setFormTimeline] = useState(DEFAULT_TIMELINE);
  const [validationError, setValidationError] = useState("");

  useEffect(() => {
    if (!open) return;
    setActiveTab("general");
    setValidationError("");

    if (editingDest) {
      setFormTitle(editingDest.title || editingDest.name || "");
      setFormSlug(editingDest.slug || "");
      setFormCountry(editingDest.country || "India");
      setFormCity(editingDest.city || "");
      setFormState(editingDest.state || "");
      setFormRegion(editingDest.region || "North");
      setFormLabel(editingDest.label || "Slow mornings");
      setFormPrice(editingDest.price ? String(editingDest.price).replace(/[^0-9]/g, "") : "19500");
      setFormDuration(String(editingDest.duration_days || editingDest.durationDays || 6));
      setFormSeason(editingDest.season || "October – March");
      setFormDesc(editingDest.description || "");

      const hl = Array.isArray(editingDest.highlights)
        ? editingDest.highlights
        : typeof editingDest.highlights === "string"
        ? editingDest.highlights.split(",").map((s) => s.trim()).filter(Boolean)
        : [];
      setFormHighlights(hl.length > 0 ? hl : ["Boutique stay", "Private cab"]);
      setHighlightInput("");

      setFormImageUrl(
        editingDest.image ||
          editingDest.image_url ||
          editingDest.media?.[0]?.url ||
          CURATED_PHOTO_PRESETS[0].url
      );
      setFormGallery(Array.isArray(editingDest.gallery) ? editingDest.gallery : []);
      setFormPublished(editingDest.is_published !== false);
      setFormFeatured(Boolean(editingDest.featured));
      setFormTimeline(
        Array.isArray(editingDest.timeline) && editingDest.timeline.length > 0
          ? editingDest.timeline
          : DEFAULT_TIMELINE
      );
    } else {
      setFormTitle("");
      setFormSlug("");
      setFormCountry("India");
      setFormCity("");
      setFormState("");
      setFormRegion("North");
      setFormLabel("Slow mornings");
      setFormPrice("19500");
      setFormDuration("6");
      setFormSeason("October – March");
      setFormDesc("Discover serenity, boutique stays, and thoughtfully planned journeys with private transit.");
      setFormHighlights(["Boutique heritage stay", "Dedicated local chauffeur", "Scenic viewpoints"]);
      setHighlightInput("");
      setFormImageUrl(CURATED_PHOTO_PRESETS[0].url);
      setFormGallery([]);
      setFormPublished(true);
      setFormFeatured(false);
      setFormTimeline(DEFAULT_TIMELINE);
    }
  }, [open, editingDest]);

  useEffect(() => {
    if (!open) return;
    function onKeyDown(e) {
      if (e.key === "Escape" && !saving) onClose();
    }
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, saving, onClose]);

  if (!open) return null;

  function addHighlight() {
    const trimmed = highlightInput.trim();
    if (trimmed && !formHighlights.includes(trimmed)) {
      setFormHighlights([...formHighlights, trimmed]);
      setHighlightInput("");
    }
  }

  function addGalleryImage() {
    if (newGalleryUrl.trim()) {
      setFormGallery([...formGallery, newGalleryUrl.trim()]);
      setNewGalleryUrl("");
    }
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!formTitle.trim()) {
      setActiveTab("general");
      setValidationError("Destination title is required before saving.");
      return;
    }
    setValidationError("");

    const cleanSlug = (
      formSlug.trim() ||
      formTitle
        .trim()
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
    ).replace(/^-|-$/g, "");

    onSave({
      title: formTitle.trim(),
      name: formTitle.trim(),
      slug: cleanSlug,
      country: formCountry,
      city: formCity.trim(),
      state: formState.trim(),
      region: formRegion,
      label: formLabel,
      price: parseInt(String(formPrice).replace(/[^0-9]/g, ""), 10) || 19500,
      duration_days: parseInt(String(formDuration).replace(/[^0-9]/g, ""), 10) || 6,
      duration: `${formDuration} days`,
      season: formSeason.trim(),
      description: formDesc.trim(),
      highlights: formHighlights,
      image: formImageUrl.trim(),
      image_url: formImageUrl.trim(),
      gallery: formGallery,
      timeline: formTimeline,
      is_published: formPublished,
      featured: formFeatured,
    });
  }

  const displayError = validationError || errorMessage;

  return (
    <div
      aria-labelledby="drawer-title"
      aria-modal="true"
      className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-[2px]"
      data-lenis-prevent
      role="dialog"
    >
      <div className="fixed inset-0" onClick={() => !saving && onClose()} />

      <div className="relative z-10 flex h-full w-full max-w-3xl flex-col bg-white shadow-2xl animate-in slide-in-from-right duration-200">
        {/* Sticky Drawer Header */}
        <div className="flex shrink-0 items-center justify-between border-b border-sand bg-cream/40 px-5 py-4 sm:px-6">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-teal/12 text-teal">
              <Compass size={20} />
            </div>
            <div>
              <h2 className="font-display text-lg font-bold text-ink" id="drawer-title">
                {editingDest ? `Edit: ${editingDest.title || editingDest.name}` : "New Destination Package"}
              </h2>
              <p className="text-[11px] text-muted">
                Configure copy, imagery, daily highlights, and publishing rules.
              </p>
            </div>
          </div>
          <button
            aria-label="Close editor"
            className="rounded-xl p-2 text-muted transition hover:bg-sand/50 hover:text-ink"
            disabled={saving}
            onClick={onClose}
            type="button"
          >
            <X size={18} />
          </button>
        </div>

        {/* Tab Bar */}
        <div className="flex shrink-0 overflow-x-auto border-b border-sand bg-white px-4 sm:px-6 no-scrollbar">
          {TABS.map(({ id, label, icon: Icon }) => {
            const isActive = activeTab === id;
            return (
              <button
                className={`flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-3 text-xs font-bold transition whitespace-nowrap ${
                  isActive
                    ? "border-teal text-teal"
                    : "border-transparent text-muted hover:text-ink"
                }`}
                key={id}
                onClick={() => setActiveTab(id)}
                type="button"
              >
                <Icon size={14} />
                <span>{label}</span>
              </button>
            );
          })}
        </div>

        {/* Form Body + Sticky Footer */}
        <form className="flex min-h-0 flex-1 flex-col overflow-hidden" onSubmit={handleSubmit}>
          <div className="flex-1 overflow-y-auto overscroll-contain p-5 sm:p-6 space-y-5" data-lenis-prevent>
            {displayError && (
              <div
                className="flex items-start gap-2.5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-xs font-medium text-rose-800"
                role="alert"
              >
                <AlertCircle className="mt-0.5 shrink-0 text-rose-600" size={15} />
                <span>{displayError}</span>
              </div>
            )}

            {/* TAB 1: BASICS & COPY */}
            {activeTab === "general" && (
              <div className="space-y-4">
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-title">
                      Destination Title *
                    </label>
                    <input
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-title"
                      onChange={(e) => {
                        setFormTitle(e.target.value);
                        if (!editingDest) {
                          setFormSlug(e.target.value.toLowerCase().replace(/[^a-z0-9]+/g, "-"));
                        }
                      }}
                      placeholder="e.g. Kashmir Valley"
                      required
                      type="text"
                      value={formTitle}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-slug">
                      URL Slug
                    </label>
                    <input
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 font-mono text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-slug"
                      onChange={(e) => setFormSlug(e.target.value)}
                      placeholder="kashmir-valley"
                      type="text"
                      value={formSlug}
                    />
                  </div>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-region">
                      Region *
                    </label>
                    <select
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-region"
                      onChange={(e) => setFormRegion(e.target.value)}
                      value={formRegion}
                    >
                      <option>North</option>
                      <option>South</option>
                      <option>West</option>
                      <option>East</option>
                      <option>Islands</option>
                      <option>International</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-state">
                      State / Tagline
                    </label>
                    <input
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-state"
                      onChange={(e) => setFormState(e.target.value)}
                      placeholder="Land of High Passes"
                      type="text"
                      value={formState}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-city">
                      City / Hub
                    </label>
                    <input
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-city"
                      onChange={(e) => setFormCity(e.target.value)}
                      placeholder="Srinagar & Gulmarg"
                      type="text"
                      value={formCity}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink" htmlFor="dest-label">
                    Vibe / Mood Label
                  </label>
                  <input
                    className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                    id="dest-label"
                    onChange={(e) => setFormLabel(e.target.value)}
                    placeholder="Slow mornings"
                    type="text"
                    value={formLabel}
                  />
                  <div className="mt-2 flex flex-wrap gap-1.5">
                    {MOOD_PRESETS.map((m) => (
                      <button
                        className={`rounded-full px-2.5 py-0.5 text-[10px] font-semibold transition ${
                          formLabel === m ? "bg-teal text-cream" : "bg-sand/35 text-ink hover:bg-sand/70"
                        }`}
                        key={m}
                        onClick={() => setFormLabel(m)}
                        type="button"
                      >
                        {m}
                      </button>
                    ))}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-ink" htmlFor="dest-desc">
                    Story & Description
                  </label>
                  <textarea
                    className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs leading-relaxed text-ink outline-none focus:border-teal focus:bg-white"
                    id="dest-desc"
                    onChange={(e) => setFormDesc(e.target.value)}
                    placeholder="Evocative summary shown on hero and destination pages..."
                    rows={4}
                    value={formDesc}
                  />
                </div>
              </div>
            )}

            {/* TAB 2: MEDIA & GALLERY */}
            {activeTab === "media" && (
              <div className="space-y-5">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="relative aspect-[16/10] w-full overflow-hidden rounded-2xl border border-sand bg-sand/30 sm:w-1/2">
                    <img
                      alt="Cover Preview"
                      className="h-full w-full object-cover"
                      onError={(e) => {
                        e.target.src = FALLBACK_IMG;
                      }}
                      src={formImageUrl || FALLBACK_IMG}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent" />
                    <div className="absolute bottom-3 left-3 right-3 text-white">
                      <span className="rounded-full bg-white/95 px-2 py-0.5 text-[9px] font-bold text-teal">
                        {formLabel || "Slow mornings"}
                      </span>
                      <p className="mt-1 font-display text-base font-bold text-cream">
                        {formTitle || "Destination Preview"}
                      </p>
                      <p className="text-[10px] text-white/80">{formState || "Region Preview"}</p>
                    </div>
                  </div>

                  <div className="flex-1 space-y-3">
                    <div>
                      <label className="block text-xs font-bold text-ink" htmlFor="dest-img">
                        Primary Cover URL
                      </label>
                      <input
                        className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                        id="dest-img"
                        onChange={(e) => setFormImageUrl(e.target.value)}
                        placeholder="https://images.unsplash.com/..."
                        type="url"
                        value={formImageUrl}
                      />
                    </div>
                    <p className="text-[11px] leading-relaxed text-muted">
                      High-resolution landscape imagery works best across the hero banner and catalog grid.
                    </p>
                  </div>
                </div>

                <div>
                  <p className="text-xs font-bold text-ink">Curated Photo Presets</p>
                  <div className="mt-2.5 grid grid-cols-2 gap-2.5 sm:grid-cols-4">
                    {CURATED_PHOTO_PRESETS.map((p, idx) => (
                      <button
                        className={`group relative overflow-hidden rounded-xl border text-left transition ${
                          formImageUrl === p.url
                            ? "border-teal ring-2 ring-teal"
                            : "border-sand/70 hover:border-teal/50"
                        }`}
                        key={idx}
                        onClick={() => setFormImageUrl(p.url)}
                        type="button"
                      >
                        <div className="aspect-[16/10] w-full overflow-hidden bg-sand/30">
                          <img
                            alt={p.title}
                            className="h-full w-full object-cover transition-transform group-hover:scale-105"
                            src={p.url}
                          />
                        </div>
                        <div className="bg-white p-2">
                          <p className="truncate text-[11px] font-semibold text-ink">{p.title}</p>
                          <p className="truncate text-[10px] text-muted">{p.tag}</p>
                        </div>
                        {formImageUrl === p.url && (
                          <span className="absolute right-1.5 top-1.5 flex h-4 w-4 items-center justify-center rounded-full bg-teal text-white">
                            <Check size={10} />
                          </span>
                        )}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="border-t border-sand pt-4">
                  <p className="text-xs font-bold text-ink">
                    Secondary Gallery ({formGallery.length})
                  </p>
                  <div className="mt-2 flex gap-2">
                    <input
                      aria-label="Gallery photo URL"
                      className="flex-1 rounded-xl border border-sand bg-cream/25 p-2 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      onChange={(e) => setNewGalleryUrl(e.target.value)}
                      placeholder="Paste additional image URL..."
                      type="url"
                      value={newGalleryUrl}
                    />
                    <button
                      className="rounded-xl bg-teal px-4 py-2 text-xs font-semibold text-cream hover:bg-teal-hover"
                      onClick={addGalleryImage}
                      type="button"
                    >
                      Add
                    </button>
                  </div>

                  {formGallery.length > 0 && (
                    <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-6">
                      {formGallery.map((url, i) => (
                        <div
                          className="group relative aspect-square overflow-hidden rounded-xl border border-sand"
                          key={i}
                        >
                          <img alt="" className="h-full w-full object-cover" src={url} />
                          <button
                            aria-label="Remove gallery photo"
                            className="absolute right-1 top-1 flex h-5 w-5 items-center justify-center rounded-full bg-black/65 text-white opacity-0 transition group-hover:opacity-100 hover:bg-rose-600"
                            onClick={() => setFormGallery(formGallery.filter((_, idx) => idx !== i))}
                            type="button"
                          >
                            <X size={11} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            )}

            {/* TAB 3: HIGHLIGHTS & ITINERARY */}
            {activeTab === "timeline" && (
              <div className="space-y-6">
                <div>
                  <p className="text-xs font-bold text-ink">Experience Highlights</p>
                  <div className="mt-2.5 flex flex-wrap gap-1.5">
                    {formHighlights.map((hl, idx) => (
                      <span
                        className="inline-flex items-center gap-1.5 rounded-full border border-teal/25 bg-teal/10 px-3 py-1 text-xs font-semibold text-teal"
                        key={idx}
                      >
                        {hl}
                        <button
                          aria-label={`Remove ${hl}`}
                          className="text-teal/70 hover:text-rose-600"
                          onClick={() => setFormHighlights(formHighlights.filter((_, i) => i !== idx))}
                          type="button"
                        >
                          <X size={12} />
                        </button>
                      </span>
                    ))}
                  </div>

                  <div className="mt-3 flex gap-2">
                    <input
                      aria-label="Add highlight tag"
                      className="flex-1 rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      onChange={(e) => setHighlightInput(e.target.value)}
                      onKeyDown={(e) => {
                        if (e.key === "Enter") {
                          e.preventDefault();
                          addHighlight();
                        }
                      }}
                      placeholder="Add highlight (press Enter)..."
                      type="text"
                      value={highlightInput}
                    />
                    <button
                      className="rounded-xl border border-sand bg-white px-4 py-2 text-xs font-semibold text-ink hover:bg-sand/30"
                      onClick={addHighlight}
                      type="button"
                    >
                      Add
                    </button>
                  </div>
                </div>

                <div className="border-t border-sand pt-5">
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-xs font-bold text-ink">Day-by-Day Flow</p>
                      <p className="text-[11px] text-muted">Sequence shown on the destination page</p>
                    </div>
                    <button
                      className="button-gold inline-flex items-center gap-1 px-3 py-1.5 text-xs font-bold"
                      onClick={() =>
                        setFormTimeline([
                          ...formTimeline,
                          {
                            day: formTimeline.length + 1,
                            title: `Day ${formTimeline.length + 1} Exploration`,
                            vibe: "Local sights & scenic stops",
                          },
                        ])
                      }
                      type="button"
                    >
                      <Plus size={13} /> Add Day
                    </button>
                  </div>

                  <div className="mt-3 space-y-2.5">
                    {formTimeline.map((item, idx) => (
                      <div
                        className="flex flex-col gap-2 rounded-xl border border-sand bg-cream/25 p-3 sm:flex-row sm:items-center"
                        key={idx}
                      >
                        <span className="flex h-7 w-7 shrink-0 items-center justify-center rounded-lg bg-teal text-[11px] font-bold text-cream">
                          {idx + 1}
                        </span>
                        <input
                          aria-label={`Day ${idx + 1} title`}
                          className="w-full rounded-lg border border-sand bg-white p-2 text-xs font-semibold text-ink outline-none focus:border-teal sm:w-1/3"
                          onChange={(e) => {
                            const next = [...formTimeline];
                            next[idx] = { ...next[idx], title: e.target.value };
                            setFormTimeline(next);
                          }}
                          type="text"
                          value={item.title}
                        />
                        <input
                          aria-label={`Day ${idx + 1} summary`}
                          className="w-full flex-1 rounded-lg border border-sand bg-white p-2 text-xs text-ink outline-none focus:border-teal"
                          onChange={(e) => {
                            const next = [...formTimeline];
                            next[idx] = { ...next[idx], vibe: e.target.value };
                            setFormTimeline(next);
                          }}
                          type="text"
                          value={item.vibe}
                        />
                        {formTimeline.length > 1 && (
                          <button
                            aria-label={`Delete day ${idx + 1}`}
                            className="self-end rounded-lg p-1.5 text-muted hover:bg-rose-50 hover:text-rose-600 sm:self-auto"
                            onClick={() => setFormTimeline(formTimeline.filter((_, i) => i !== idx))}
                            type="button"
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* TAB 4: PRICING & PUBLISH */}
            {activeTab === "pricing" && (
              <div className="space-y-5">
                <div className="grid gap-4 sm:grid-cols-3">
                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-price">
                      Starting Price (INR)
                    </label>
                    <div className="relative mt-1.5">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-xs font-bold text-muted">
                        ₹
                      </span>
                      <input
                        className="w-full rounded-xl border border-sand bg-cream/25 py-2.5 pl-7 pr-3 text-xs font-bold tabular-nums text-ink outline-none focus:border-teal focus:bg-white"
                        id="dest-price"
                        onChange={(e) => setFormPrice(e.target.value)}
                        required
                        type="number"
                        value={formPrice}
                      />
                    </div>
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-days">
                      Duration (Days)
                    </label>
                    <input
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs tabular-nums text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-days"
                      onChange={(e) => setFormDuration(e.target.value)}
                      type="number"
                      value={formDuration}
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-bold text-ink" htmlFor="dest-season">
                      Ideal Season
                    </label>
                    <input
                      className="mt-1.5 w-full rounded-xl border border-sand bg-cream/25 p-2.5 text-xs text-ink outline-none focus:border-teal focus:bg-white"
                      id="dest-season"
                      onChange={(e) => setFormSeason(e.target.value)}
                      type="text"
                      value={formSeason}
                    />
                  </div>
                </div>

                <div className="space-y-3 rounded-2xl border border-sand bg-cream/35 p-4">
                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-ink">Publish Publicly</p>
                      <p className="text-[11px] text-muted">
                        Visible on the public Destinations catalog and detail routes.
                      </p>
                    </div>
                    <input
                      checked={formPublished}
                      className="h-4 w-4 rounded accent-teal"
                      onChange={(e) => setFormPublished(e.target.checked)}
                      type="checkbox"
                    />
                  </label>

                  <hr className="border-sand/70" />

                  <label className="flex cursor-pointer items-center justify-between gap-4">
                    <div>
                      <p className="text-xs font-bold text-ink">Feature in Spotlight</p>
                      <p className="text-[11px] text-muted">
                        Highlights this journey in home page curated carousels.
                      </p>
                    </div>
                    <input
                      checked={formFeatured}
                      className="h-4 w-4 rounded accent-amber-500"
                      onChange={(e) => setFormFeatured(e.target.checked)}
                      type="checkbox"
                    />
                  </label>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Footer */}
          <div className="flex shrink-0 items-center justify-between border-t border-sand bg-white px-5 py-3.5 sm:px-6">
            <button
              className="rounded-xl px-4 py-2 text-xs font-semibold text-muted transition hover:bg-sand/40 hover:text-ink"
              disabled={saving}
              onClick={onClose}
              type="button"
            >
              Cancel
            </button>
            <div className="flex items-center gap-2">
              {activeTab !== "pricing" && (
                <button
                  className="rounded-xl border border-sand bg-white px-4 py-2 text-xs font-semibold text-ink transition hover:bg-sand/30"
                  onClick={() => {
                    const order = TABS.map((t) => t.id);
                    const next = order[order.indexOf(activeTab) + 1];
                    if (next) setActiveTab(next);
                  }}
                  type="button"
                >
                  Next
                </button>
              )}
              <button
                className="button-teal rounded-xl px-5 py-2 text-xs font-bold shadow-xs disabled:opacity-50"
                disabled={saving}
                type="submit"
              >
                {saving ? "Saving..." : editingDest ? "Save Changes" : "Create Destination"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}
