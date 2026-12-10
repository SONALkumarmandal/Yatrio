import { useEffect, useState } from "react";
import { Link, NavLink, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import { Car, Heart, Hotel, LogOut, Menu, MessageCircle, Plane, Shield, Ship, Train, User, X } from "lucide-react";
import { Logo } from "./Logo";
import { SarcasticButton } from "../ui/SarcasticButton";
import { useAuth } from "../../context/AuthContext";
import { useWishlist } from "../../context/WishlistContext";
import { whatsappUrl } from "../../data/destinations";

const TRAVEL_SERVICES = [
  { id: "Flight", label: "Flight", Icon: Plane },
  { id: "Train", label: "Train", Icon: Train },
  { id: "Cruise", label: "Cruise", Icon: Ship },
  { id: "Hotels", label: "Hotels", Icon: Hotel },
  { id: "Cabs", label: "Cabs", Icon: Car },
];

export function Header() {
  const [menuOpen, setMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname, hash } = useLocation();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user, isAdmin, logout } = useAuth();
  const { count: wishlistCount } = useWishlist();

  const closeMenu = () => setMenuOpen(false);
  const isDestinationDetail = /^\/destinations\/[^/]+$/.test(pathname.replace(/\/$/, ""));
  const isOverlay = isDestinationDetail && !scrolled && !menuOpen;
  const activeService = pathname === "/plan" ? searchParams.get("service") : null;

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, [pathname]);

  useEffect(() => {
    if (!hash) return;
    document.getElementById(decodeURIComponent(hash.slice(1)))?.scrollIntoView({
      behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth",
    });
  }, [pathname, hash]);

  return (
    <header
      className={`${
        isDestinationDetail ? "fixed left-0 right-0 top-0" : "sticky top-0"
      } z-50 transition-all duration-300 ${
        isOverlay
          ? "border-b border-white/10 bg-gradient-to-b from-black/55 via-black/25 to-transparent"
          : "border-b border-[#e9e1d5]/80 bg-cream/95 backdrop-blur-xl shadow-2xs"
      }`}
    >
      <div className="mx-auto flex h-[62px] max-w-[1380px] items-center justify-between gap-2 px-4 sm:px-5 lg:px-5 xl:px-8">
        <Logo onDark={isOverlay} />

        {/* Desktop Navigation */}
        <nav className="hidden items-center gap-3.5 xl:gap-6 lg:flex" aria-label="Main navigation">
          <NavLink
            className={({ isActive }) =>
              `nav-link ${isOverlay ? "nav-link-overlay" : ""} text-[13px] xl:text-[14px] whitespace-nowrap${isActive ? " active" : ""}`
            }
            to="/destinations"
          >
            Destinations
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `nav-link ${isOverlay ? "nav-link-overlay" : ""} text-[13px] xl:text-[14px] whitespace-nowrap${isActive ? " active" : ""}`
            }
            to="/packages"
          >
            Packages
          </NavLink>
          <NavLink
            className={({ isActive }) =>
              `nav-link ${isOverlay ? "nav-link-overlay" : ""} inline-flex items-center gap-1.5 text-[13px] xl:text-[14px] whitespace-nowrap${isActive ? " active" : ""}`
            }
            to="/plan"
          >
            <span>Trip Planner</span>
            <span
              className={`hidden xl:inline-block rounded-full px-1.5 py-0.5 text-[10px] font-bold uppercase ${
                isOverlay ? "bg-gold text-deep" : "bg-warm/25 text-warm-dark"
              }`}
            >
              Custom
            </span>
          </NavLink>
        </nav>

        {/* Inline Top Navbar Travel Services Pill: Flight · Train · Cruise · Hotels · Cabs */}
        <div
          aria-label="Travel booking services"
          className={`hidden lg:flex items-center gap-0.5 xl:gap-1 rounded-full border px-2 py-1 transition-colors ${
            isOverlay
              ? "border-white/25 bg-black/30 text-white backdrop-blur-md"
              : "border-gold/40 bg-white/90 text-ink shadow-2xs"
          }`}
        >
          {TRAVEL_SERVICES.map(({ id, label, Icon }, index) => {
            const isSelected = activeService === id;
            return (
              <div className="flex items-center" key={id}>
                {index > 0 && (
                  <span
                    aria-hidden="true"
                    className={`mx-0.5 select-none text-[10px] ${isOverlay ? "text-white/25" : "text-sand"}`}
                  >
                    ·
                  </span>
                )}
                <Link
                  className={`inline-flex items-center gap-1 rounded-full px-1.5 py-0.5 text-[11px] font-semibold transition-all whitespace-nowrap ${
                    isSelected
                      ? isOverlay
                        ? "bg-white/20 text-gold"
                        : "bg-teal/10 text-teal"
                      : isOverlay
                      ? "text-white/90 hover:bg-white/15 hover:text-gold"
                      : "text-teal hover:bg-gold/15 hover:text-ink"
                  }`}
                  title={label}
                  to={`/plan?service=${encodeURIComponent(id)}`}
                >
                  <Icon className="text-gold shrink-0" size={12} />
                  <span>{label}</span>
                </Link>
              </div>
            );
          })}
        </div>

        {/* Right Action Bar */}
        <div className="flex items-center gap-2 shrink-0">
          {/* Wishlist Link */}
          {wishlistCount > 0 && (
            <Link
              aria-label={`View ${wishlistCount} saved favorites`}
              className={`relative hidden items-center gap-1 rounded-full border px-2.5 py-1 text-xs font-semibold transition sm:flex whitespace-nowrap ${
                isOverlay
                  ? "border-white/25 bg-black/30 text-white backdrop-blur-md hover:border-gold"
                  : "border-sand bg-white/80 text-ink hover:border-rose-300"
              }`}
              to="/dashboard#favorites"
            >
              <Heart className="fill-rose-500 text-rose-500" size={13} />
              <span>
                {wishlistCount}
                <span className="hidden 2xl:inline"> Saved</span>
              </span>
            </Link>
          )}

          {user ? (
            <div className="flex items-center gap-1.5">
              <Link
                className={`hidden items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-medium transition-colors md:flex ${
                  isOverlay
                    ? "border border-white/25 bg-black/30 text-white backdrop-blur-md hover:bg-white/20"
                    : "bg-sand/60 text-ink hover:bg-sand"
                }`}
                to="/dashboard"
              >
                <User className={isOverlay ? "text-gold" : "text-teal"} size={14} />
                <span className="max-w-[90px] truncate">{user.full_name || user.username}</span>
              </Link>

              {isAdmin && (
                <Link
                  className={`flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold transition ${
                    isOverlay
                      ? "border border-gold/40 bg-gold/25 text-gold backdrop-blur-md hover:bg-gold/35"
                      : "bg-warm/20 text-warm-dark hover:bg-warm/30"
                  }`}
                  to="/admin"
                >
                  <Shield size={13} />
                  <span>Admin</span>
                </Link>
              )}

              <button
                aria-label="Log out"
                className={`rounded-full p-1.5 transition-colors ${
                  isOverlay
                    ? "text-white/85 hover:bg-white/15 hover:text-white"
                    : "text-muted hover:bg-sand/60 hover:text-ink"
                }`}
                onClick={async () => {
                  await logout();
                  navigate("/");
                }}
                title="Log out"
              >
                <LogOut size={16} />
              </button>
            </div>
          ) : (
            <Link
              className={`rounded-full border px-3 py-1 text-xs font-medium transition-all whitespace-nowrap ${
                isOverlay
                  ? "border-white/40 bg-black/20 text-white backdrop-blur-md hover:bg-white hover:text-teal"
                  : "border-teal/20 text-teal hover:bg-teal hover:text-cream"
              }`}
              to="/login"
            >
              Sign In
            </Link>
          )}

          <SarcasticButton
            as="a"
            className={`hidden items-center gap-1.5 rounded-full px-3.5 py-2 text-[11px] xl:text-xs font-semibold uppercase tracking-wider shadow-sm transition-all md:inline-flex whitespace-nowrap ${
              isOverlay
                ? "border border-white/25 bg-teal/90 text-cream backdrop-blur-md hover:bg-teal"
                : "bg-teal text-cream hover:bg-teal-hover"
            }`}
            defaultText="Plan on WhatsApp"
            href={whatsappUrl("Hi Yatreo! I’d like to plan a holiday.")}
            icon={MessageCircle}
            rel="noopener noreferrer"
            roasts={[
              "Tailored 1-on-1 👋",
              "Free Itinerary. Zero Spam 🛡️",
              "Goa plan ya sach me chalenge? 🏖️",
              "Direct Concierge ⚡",
              "Overthinking won't book tickets ✈️",
            ]}
            target="_blank"
          />

          {/* Mobile menu toggle */}
          <button
            aria-expanded={menuOpen}
            aria-label="Toggle navigation menu"
            className={`rounded-full p-2 lg:hidden ${isOverlay ? "text-white" : "text-ink"}`}
            onClick={() => setMenuOpen(!menuOpen)}
            type="button"
          >
            {menuOpen ? <X size={22} /> : <Menu size={22} />}
          </button>
        </div>
      </div>

      {/* Mobile Drawer */}
      {menuOpen && (
        <div className="max-h-[calc(100vh-62px)] overflow-y-auto border-b border-[#e9e1d5] bg-cream px-5 py-5 shadow-lg lg:hidden">
          <nav className="flex flex-col gap-3">
            <Link className="text-base font-medium text-ink" onClick={closeMenu} to="/destinations">
              Destinations
            </Link>
            <Link className="text-base font-medium text-ink" onClick={closeMenu} to="/packages">
              Packages
            </Link>
            <Link className="text-base font-medium text-teal flex items-center justify-between" onClick={closeMenu} to="/plan">
              <span>Custom Trip Builder</span>
              <span className="rounded-full bg-warm/25 px-2 py-0.5 text-[10px] font-bold uppercase text-warm-dark">
                Custom
              </span>
            </Link>

            {/* Mobile All-in-One Travel Services */}
            <div className="flex flex-wrap gap-1.5 pt-1">
              {TRAVEL_SERVICES.map(({ id, label, Icon }) => (
                <Link
                  className="inline-flex items-center gap-1.5 rounded-full border border-gold/40 bg-white px-3 py-1.5 text-xs font-semibold text-teal"
                  key={id}
                  onClick={closeMenu}
                  to={`/plan?service=${encodeURIComponent(id)}`}
                >
                  <Icon className="text-gold" size={13} />
                  <span>{label}</span>
                </Link>
              ))}
            </div>

            {wishlistCount > 0 && (
              <Link className="flex items-center gap-1.5 text-sm font-semibold text-rose-600" onClick={closeMenu} to="/dashboard#favorites">
                <Heart className="fill-rose-500" size={14} />
                <span>Favorites ({wishlistCount})</span>
              </Link>
            )}

            {user ? (
              <>
                <hr className="my-1 border-sand" />
                <Link className="text-base font-medium text-teal" onClick={closeMenu} to="/dashboard">
                  My Dashboard ({user.username})
                </Link>
                {isAdmin && (
                  <Link className="text-base font-medium text-warm-dark" onClick={closeMenu} to="/admin">
                    Admin Portal
                  </Link>
                )}
                <button
                  className="text-left text-sm text-muted"
                  onClick={async () => {
                    await logout();
                    closeMenu();
                  }}
                >
                  Log out
                </button>
              </>
            ) : (
              <Link className="text-base font-medium text-teal" onClick={closeMenu} to="/login">
                Sign In / Register
              </Link>
            )}

            <a
              className="mt-2 inline-flex items-center justify-center gap-2 rounded-full bg-teal py-3 text-xs font-semibold uppercase tracking-wider text-cream"
              href={whatsappUrl("Hi Yatreo! I’d like to plan a holiday.")}
              rel="noopener noreferrer"
              target="_blank"
            >
              <MessageCircle size={16} /> Plan on WhatsApp
            </a>
          </nav>
        </div>
      )}
    </header>
  );
}
