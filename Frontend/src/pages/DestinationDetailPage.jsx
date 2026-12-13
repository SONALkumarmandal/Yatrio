import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import {
  ArrowDown,
  ArrowRight,
  Camera,
  Car,
  Check,
  CheckCircle2,
  Clock,
  Coffee,
  Compass,
  Heart,
  Hotel,
  MapPin,
  MessageCircle,
  Moon,
  Share2,
  ShieldCheck,
  Sparkles,
  Star,
  Sun,
  Users,
} from "lucide-react";
import { Eyebrow } from "../components/ui/Eyebrow";
import { SectionHeading } from "../components/ui/SectionHeading";
import { ImageCard } from "../components/ui/ImageCard";
import { SarcasticSaveButton } from "../components/ui/SarcasticSaveButton";
import { SarcasticButton } from "../components/ui/SarcasticButton";
import * as destinationsApi from "../services/destinationsApi";
import { whatsappUrl } from "../data/destinations";

export function DestinationDetailPage() {
  const { slug } = useParams();
  const [destination, setDestination] = useState(null);
  const [related, setRelated] = useState([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);

  // Interactive states
  const [activeTab, setActiveTab] = useState("highlights"); // "highlights" | "inclusions" | "spots"
  const [activeDay, setActiveDay] = useState(0); // 0, 1, 2, 3
  const [travelersCount, setTravelersCount] = useState(2);
  const [stayPreference, setStayPreference] = useState("Boutique Stays");

  useEffect(() => {
    async function loadDetail() {
      setLoading(true);
      try {
        const dest = await destinationsApi.getDestinationBySlug(slug);
        setDestination(dest);

        const all = await destinationsApi.getDestinations({ pageSize: 4 });
        if (all?.items) {
          setRelated(all.items.filter((item) => item.slug !== slug).slice(0, 3));
        }
      } catch (err) {
        console.error("Failed to load destination detail:", err);
      } finally {
        setLoading(false);
      }
    }
    setActiveDay(0);
    loadDetail();
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [slug]);

  function handleShare() {
    if (navigator.share) {
      navigator.share({
        title: `${destination.name} with Yatreo`,
        text: destination.description,
        url: window.location.href,
      }).catch(() => {});
    } else {
      navigator.clipboard.writeText(window.location.href);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    }
  }

  if (loading) {
    return (
      <div className="flex min-h-[590px] flex-col items-center justify-center bg-deep px-5 pt-16 text-center text-cream">
        <Compass className="animate-spin text-gold" size={36} />
        <p className="mt-4 text-sm font-medium text-cream/80">Discovering journey details...</p>
      </div>
    );
  }

  if (!destination) {
    return (
      <div className="flex min-h-[60vh] flex-col items-center justify-center px-5 pt-20 text-center">
        <div className="fixed inset-x-0 top-0 h-[62px] bg-deep/90" />
        <Compass className="text-teal/55" size={34} />
        <h1 className="mt-4 font-display text-3xl font-semibold text-teal">That way’s still a mystery.</h1>
        <p className="mt-2 max-w-md text-sm leading-6 text-muted">
          We haven’t added this destination just yet, but there are plenty of other lovely places.
        </p>
        <Link className="button-teal mt-5 px-5" to="/destinations">
          Explore all destinations
        </Link>
      </div>
    );
  }

  // Use Admin-configured destination timeline if available, else curated defaults
  const dayIcons = [Coffee, Camera, Moon, Sparkles];
  const defaultDaysData = [
    {
      title: "Touchdown & Settle In",
      tag: "Day 01 · Welcome Tea & Golden Hour",
      icon: Coffee,
      vibe: "Unhurried & Cozy",
      summary: "Private airport pickup, welcome local brews, scenic check-in, and sunset stroll.",
      tips: "Recommended dinner: local garden cafe with live acoustic music.",
    },
    {
      title: "Main Character Views",
      tag: "Day 02–03 · Iconic Highlights & Hidden Bays",
      icon: Camera,
      vibe: "Scenic & Photogenic",
      summary: "Private cab diversions, quiet trails away from bus crowds, and aesthetic local food crawls.",
      tips: "Golden hour viewpoint reserved right before sunset.",
    },
    {
      title: "The Unplugged Era",
      tag: "Day 04 · Pure Nature & Slow Living",
      icon: Moon,
      vibe: "Zero Distractions",
      summary: "Zero notifications, boutique chalet or river drift, regional feast, and quiet stargazing.",
      tips: "Switch off mobile data for 4 hours for maximum calm.",
    },
    {
      title: "Core Memories & Farewell",
      tag: "Final Days · Souvenirs & Easy Transit",
      icon: Sparkles,
      vibe: "Memorable & Smooth",
      summary: "Artisan souvenir hopping, farewell brunch, and private sanitized drop to airport/station.",
      tips: "Driver assists with bags and transit comfortably in time.",
    },
  ];

  const daysData =
    Array.isArray(destination.timeline) && destination.timeline.length > 0
      ? destination.timeline.map((step, idx) => ({
          title: step.title || `Day ${idx + 1}`,
          tag: `Day ${String(step.day || idx + 1).padStart(2, "0")} · Custom Flow`,
          icon: dayIcons[idx % dayIcons.length],
          vibe: "Tailored Sequence",
          summary: step.vibe || step.summary || "Curated local stops and unhurried exploration.",
          tips: "100% flexible — adjust timings live with your concierge.",
        }))
      : defaultDaysData;

  const safeDayIndex = activeDay < daysData.length ? activeDay : 0;

  return (
    <div className="bg-cream/40">
      {/* Hero Visual */}
      <section className="destination-hero">
        <img
          alt={`${destination.name}, ${destination.state}`}
          className="destination-hero-image"
          fetchpriority="high"
          src={destination.image}
        />
        <div className="destination-hero-shade" />

        {/* Top Right Save & Share with Sarcastic Morphing Button */}
        <div className="absolute right-5 top-20 z-20 flex items-center gap-2 sm:right-6 sm:top-24">
          <SarcasticSaveButton
            className="h-10 min-w-10"
            destination={destination}
            size={18}
            slug={slug}
          />

          <button
            aria-label="Share trip link"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60 active:scale-95"
            onClick={handleShare}
            type="button"
          >
            {copied ? <CheckCircle2 className="text-emerald-400" size={18} /> : <Share2 size={18} />}
          </button>
        </div>

        <div className="destination-hero-content">
          <div className="flex flex-wrap items-center gap-2 text-xs text-white/75">
            <Link className="transition hover:text-gold" to="/">
              Home
            </Link>
            <span>/</span>
            <Link className="transition hover:text-gold" to="/destinations">
              Destinations
            </Link>
            <span>/</span>
            <span className="font-medium text-white">{destination.name}</span>
          </div>

          <span className="mt-8 inline-flex items-center gap-2 rounded-full border border-white/40 bg-white/10 px-4 py-1.5 text-xs font-semibold uppercase tracking-[0.12em] text-white backdrop-blur">
            <MapPin size={13} /> {destination.region} {destination.country || "India"}
          </span>

          <h1 className="mt-4 font-display text-[2.4rem] font-semibold leading-[1.03] tracking-[-0.04em] text-white sm:text-[4rem] lg:text-[5.2rem]">
            {destination.name}
          </h1>
          <p className="mt-2 font-display text-lg italic text-white/90 sm:text-[1.5rem]">{destination.state}</p>

          {/* Interactive Fast CTA with Sarcastic Hover Text Replacement */}
          <div className="mt-6 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
            <SarcasticButton
              as="a"
              className="button-gold min-h-[48px] w-full justify-center px-6 sm:w-auto font-semibold shadow-lg"
              defaultText={`Plan my ${destination.name} trip`}
              destinationSlug={slug}
              href={whatsappUrl(`Hi Yatreo, I'd love to plan a tailored trip to ${destination.name}.`)}
              icon={MessageCircle}
              rel="noreferrer"
              target="_blank"
            />
            <a
              className="inline-flex min-h-[48px] w-full items-center justify-center gap-2 rounded-full border border-white/40 px-5 text-sm font-semibold text-white backdrop-blur-xs transition hover:bg-white/15 sm:w-auto"
              href="#interactive-planner"
            >
              Explore the trip <ArrowDown size={15} />
            </a>
          </div>
        </div>

        <div className="absolute bottom-6 right-6 flex flex-wrap items-center gap-2.5">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-black/45 px-3.5 py-1 text-xs text-white/90 backdrop-blur-md shadow-xs">
            <span className="flex h-2 w-2 rounded-full bg-amber-400 animate-pulse" />
            <span>Golden Hour: ~6:15 PM · Ideal Weather</span>
          </div>
          <div className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-black/45 px-3 py-1 text-xs text-white/90 backdrop-blur-md sm:flex">
            <Star className="fill-gold text-gold" size={13} /> Loved by travellers · {destination.rating}/5
          </div>
        </div>
      </section>

      {/* Interactive Main Trip Explorer */}
      <section className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14" id="interactive-planner">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr] lg:gap-12">
          
          {/* Left Column: Interactive Tabbed Explorer */}
          <div>
            <div className="flex items-center gap-2">
              <span className="rounded-full bg-teal/10 px-3 py-1 font-mono text-[11px] font-bold text-teal">
                FAST SUMMARY
              </span>
              <span className="text-xs text-muted">Click tabs to switch view</span>
            </div>

            {/* Interactive Tab Switcher */}
            <div className="mt-4 flex flex-wrap gap-2 rounded-2xl border border-sand bg-white p-1.5 shadow-xs">
              {[
                { id: "highlights", label: "✨ Vibe & Highlights" },
                { id: "inclusions", label: "🎒 What’s Included" },
                { id: "spots", label: "📸 Iconic Spots" },
              ].map((tab) => (
                <button
                  key={tab.id}
                  className={`flex-1 rounded-xl px-4 py-2 text-xs font-semibold transition-all ${
                    activeTab === tab.id
                      ? "bg-teal text-white shadow-sm"
                      : "text-ink/75 hover:bg-sand/30 hover:text-ink"
                  }`}
                  onClick={() => setActiveTab(tab.id)}
                  type="button"
                >
                  {tab.label}
                </button>
              ))}
            </div>

            {/* Tab 1: Highlights & Vibe */}
            {activeTab === "highlights" && (
              <div className="mt-5 space-y-4 animate-in fade-in duration-200">
                <div className="rounded-2xl border border-sand bg-white p-5 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-warm">Signature Moments</h3>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {destination.highlights.map((h) => (
                      <span
                        key={h}
                        className="inline-flex items-center gap-1.5 rounded-full border border-teal/15 bg-teal/5 px-3.5 py-1.5 text-xs font-medium text-teal"
                      >
                        <Sparkles className="text-gold" size={13} /> {h}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-2xl border border-sand/70 bg-white p-4">
                    <span className="text-[11px] font-semibold uppercase text-muted">Best Time</span>
                    <p className="mt-1 font-display text-base font-semibold text-teal">{destination.season}</p>
                  </div>
                  <div className="rounded-2xl border border-sand/70 bg-white p-4">
                    <span className="text-[11px] font-semibold uppercase text-muted">Ideal Duration</span>
                    <p className="mt-1 font-display text-base font-semibold text-teal">{destination.duration}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: What's Included */}
            {activeTab === "inclusions" && (
              <div className="mt-5 space-y-3 animate-in fade-in duration-200">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  {[
                    { title: "Boutique Stays", desc: "Curated heritage, beach chalets or tea estates with daily breakfasts" },
                    { title: "Dedicated Private Cab", desc: "Sanitized AC car with a polite local driver for all pickups & sightseeing" },
                    { title: "24/7 Trip Concierge", desc: "Direct WhatsApp support throughout your journey" },
                    { title: "Zero Stress Timing", desc: "No rushed tourist buses; pause whenever you want scenic photos" },
                  ].map((inc) => (
                    <div key={inc.title} className="rounded-2xl border border-sand/80 bg-white p-4 shadow-xs">
                      <div className="flex items-center gap-2 font-semibold text-teal text-xs">
                        <Check className="text-emerald-500" size={15} /> {inc.title}
                      </div>
                      <p className="mt-1.5 text-[11px] leading-relaxed text-muted">{inc.desc}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Tab 3: Iconic Spots */}
            {activeTab === "spots" && (
              <div className="mt-5 space-y-3 animate-in fade-in duration-200">
                <div className="rounded-2xl border border-sand bg-white p-5 shadow-xs">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-warm">Handpicked Sightseeing</h3>
                  <div className="mt-3 grid gap-2 sm:grid-cols-2 text-xs">
                    <div className="flex items-center gap-2 rounded-xl bg-sand/30 p-2.5">
                      <Camera className="text-teal" size={15} />
                      <span className="font-medium text-ink">Golden hour viewpoints &amp; calm walks</span>
                    </div>
                    <div className="flex items-center gap-2 rounded-xl bg-sand/30 p-2.5">
                      <Coffee className="text-teal" size={15} />
                      <span className="font-medium text-ink">Iconic local cafes &amp; regional food stops</span>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Right Column: Interactive Quick Package Estimator */}
          <div className="rounded-3xl border border-sand bg-white p-6 shadow-sm">
            <div className="flex items-center justify-between border-b border-sand/60 pb-4">
              <div>
                <span className="text-[11px] font-bold uppercase tracking-wider text-warm">Tailored For You</span>
                <h3 className="mt-0.5 font-display text-xl font-semibold text-teal">Trip Blueprint</h3>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-muted uppercase">Starting at</span>
                <p className="font-display text-xl font-bold text-teal">{destination.price}</p>
              </div>
            </div>

            {/* Interactive Travelers Count */}
            <div className="mt-5">
              <label className="text-xs font-bold uppercase tracking-wider text-ink/80 flex items-center gap-1.5">
                <Users size={14} className="text-teal" /> Who is travelling?
              </label>
              <div className="mt-2.5 grid grid-cols-4 gap-2">
                {[
                  { count: 1, label: "Solo" },
                  { count: 2, label: "Couple" },
                  { count: 4, label: "Squad (4)" },
                  { count: 6, label: "Family (6+)" },
                ].map((item) => (
                  <button
                    key={item.count}
                    className={`rounded-xl py-2 text-xs font-semibold transition-all ${
                      travelersCount === item.count
                        ? "bg-teal text-white shadow-xs"
                        : "border border-sand bg-cream/40 text-ink/75 hover:border-teal/40"
                    }`}
                    onClick={() => setTravelersCount(item.count)}
                    type="button"
                  >
                    {item.label}
                  </button>
                ))}
              </div>
            </div>

            {/* Interactive Stay Preference */}
            <div className="mt-5">
              <label className="text-xs font-bold uppercase tracking-wider text-ink/80 flex items-center gap-1.5">
                <Hotel size={14} className="text-teal" /> Stay Aesthetic
              </label>
              <div className="mt-2.5 flex flex-wrap gap-2">
                {["Boutique Stays", "Luxury Resorts", "Homestays & Cabins"].map((pref) => (
                  <button
                    key={pref}
                    className={`rounded-full px-3.5 py-1.5 text-xs font-medium transition-all ${
                      stayPreference === pref
                        ? "bg-gold text-deep font-bold shadow-xs"
                        : "border border-sand bg-white text-muted hover:text-ink"
                    }`}
                    data-cursor="hotel"
                    onClick={() => setStayPreference(pref)}
                    type="button"
                  >
                    {pref}
                  </button>
                ))}
              </div>
            </div>

            {/* Dynamic WhatsApp Blueprint CTA */}
            <div className="mt-7">
              <SarcasticButton
                as="a"
                className="button-gold w-full justify-center py-3 text-xs font-bold shadow-sm"
                defaultText={`WhatsApp Blueprint for ${travelersCount} ${travelersCount === 1 ? "Traveler" : "Travelers"}`}
                destinationSlug={slug}
                href={whatsappUrl(
                  `Hi Yatreo! I am planning a ${destination.name} trip for ${travelersCount} travelers with ${stayPreference}. Please share the tailored quote.`
                )}
                icon={MessageCircle}
                rel="noreferrer"
                target="_blank"
              />
              <p className="mt-2 text-center text-[11px] text-muted">
                Direct chat · Tailored around your dates
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Interactive Day-by-Day Timeline Switcher */}
      <section className="section-tint py-10 sm:py-14">
        <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <span className="inline-flex items-center gap-1.5 rounded-full bg-teal/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-teal">
                <Sparkles className="text-gold" size={13} /> Day-by-Day Flow
              </span>
              <h2 className="mt-2 font-display text-2xl font-semibold text-ink sm:text-3xl">
                How your trip flows in {destination.name}.
              </h2>
            </div>
            <SarcasticButton
              as="a"
              className="button-gold self-start sm:self-auto gap-2 px-5 py-2.5 text-xs font-semibold whitespace-nowrap shadow-sm"
              defaultText="Customize This Flow"
              destinationSlug={slug}
              href={whatsappUrl(`Hi Yatreo! I love the suggested timeline for ${destination.name}. Could we customize the days?`)}
              icon={MessageCircle}
              rel="noreferrer"
              target="_blank"
            />
          </div>

          {/* Secondary Gallery (when configured in Admin) */}
          {Array.isArray(destination.gallery) && destination.gallery.length > 0 && (
            <div className="mb-8">
              <div className="mb-3 flex items-center justify-between">
                <span className="text-xs font-bold uppercase tracking-wider text-teal">
                  Visual Postcards
                </span>
                <span className="text-[11px] text-muted">{destination.gallery.length} photos</span>
              </div>
              <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
                {destination.gallery.map((url, idx) => (
                  <div
                    className="aspect-[16/10] overflow-hidden rounded-2xl border border-sand bg-sand/30"
                    key={idx}
                  >
                    <img
                      alt={`${destination.name} view ${idx + 1}`}
                      className="h-full w-full object-cover transition duration-500 hover:scale-105"
                      loading="lazy"
                      src={url}
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* Interactive Day Tabs */}
          <div className="mt-6 flex gap-2 overflow-x-auto pb-2 scrollbar-none">
            {daysData.map((d, index) => {
              const IconComp = d.icon;
              const isSelected = safeDayIndex === index;
              return (
                <button
                  key={`${d.tag}-${index}`}
                  className={`flex shrink-0 items-center gap-2 rounded-2xl border px-4 py-2.5 text-xs font-semibold transition-all ${
                    isSelected
                      ? "border-teal bg-teal text-white shadow-sm"
                      : "border-sand bg-white text-ink/75 hover:border-teal/30 hover:bg-cream"
                  }`}
                  onClick={() => setActiveDay(index)}
                  type="button"
                >
                  <IconComp className={isSelected ? "text-gold" : "text-teal"} size={15} />
                  <span>{d.title}</span>
                </button>
              );
            })}
          </div>

          {/* Active Day Detail Card */}
          <div className="mt-4 rounded-3xl border border-sand bg-white p-6 shadow-xs animate-in fade-in duration-200">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span className="font-mono text-xs font-bold text-teal">{daysData[safeDayIndex].tag}</span>
              <span className="rounded-full bg-amber-100/70 px-3 py-0.5 text-[11px] font-semibold text-amber-900">
                Vibe: {daysData[safeDayIndex].vibe}
              </span>
            </div>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink">{daysData[safeDayIndex].title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink/80">{daysData[safeDayIndex].summary}</p>
            <div className="mt-4 flex items-center gap-2 rounded-xl bg-teal/5 p-3 text-xs text-teal font-medium">
              <Sparkles className="text-gold shrink-0" size={14} />
              <span>{daysData[safeDayIndex].tips}</span>
            </div>
          </div>
        </div>
      </section>

      {/* Bottom Minimal CTA with Sarcastic Morph Button */}
      <section className="mx-auto max-w-[1240px] px-5 py-10 sm:px-8 sm:py-14">
        <div className="flex flex-col sm:flex-row items-center justify-between gap-6 rounded-3xl bg-[#f2ede3] p-6 sm:p-9 border border-sand/70">
          <div>
            <span className="text-xs font-bold uppercase tracking-wider text-warm">100% Tailor-Made</span>
            <h2 className="mt-1 font-display text-2xl font-semibold text-teal sm:text-3xl">
              Ready for {destination.name}?
            </h2>
            <p className="mt-1.5 text-xs sm:text-sm text-muted max-w-lg">
              Every stay, private driver, and route is shaped around your dates and budget.
            </p>
          </div>
          <SarcasticButton
            as="a"
            className="button-gold w-full justify-center px-7 py-3 text-xs sm:text-sm font-bold sm:w-auto shadow-md"
            defaultText="Get My Tailor-Made Package"
            destinationSlug={slug}
            href={whatsappUrl(`Hi Yatreo, I'd like a tailor-made package for ${destination.name}.`)}
            icon={MessageCircle}
            rel="noreferrer"
            target="_blank"
          />
        </div>
      </section>

      {/* Related recommendations */}
      {related.length > 0 && (
        <section className="mx-auto max-w-[1240px] px-5 pb-12 sm:px-8 sm:pb-14">
          <SectionHeading
            description="Other quiet escapes and inspiring routes you might love."
            eyebrow="More to explore"
            linkTo="/destinations"
            title="More journeys like this."
          />
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((rel) => (
              <ImageCard destination={rel} key={rel.slug || rel.id} />
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
