import { Link } from "react-router-dom";
import {
  Check,
  Heart,
  MessageCircle,
  Plane,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { Eyebrow } from "../ui/Eyebrow";
import { TripPlanner } from "./TripPlanner";

export function WaveDivider() {
  return (
    <div aria-hidden="true" className="wave-divider">
      <svg preserveAspectRatio="none" viewBox="0 0 1440 150">
        <path d="M0 68C190 108 297 25 510 51s341 85 541 41 257-44 389-13v71H0Z" fill="#5DB7AE" />
        <path d="M0 94c204-35 331 25 530 8s316-70 521-39 257 30 389 10v77H0Z" fill="#0F5C5E" />
        <path d="M0 123c169-23 316 5 509 4s352-29 532-18 277 16 399 5v36H0Z" fill="#112A2D" />
      </svg>
    </div>
  );
}

function TrustItem({ icon: Icon, title }) {
  return (
    <div className="flex items-center gap-3 sm:justify-center sm:border-r sm:border-sand last:sm:border-0">
      <span className="trust-icon flex h-10 w-10 shrink-0 items-center justify-center rounded-full">
        <Icon size={18} strokeWidth={1.8} />
      </span>
      <span className="max-w-[190px] text-sm font-semibold leading-5 text-ink">{title}</span>
    </div>
  );
}

function FlightPathArc() {
  return (
    <div aria-hidden="true" className="hero-flight-arc">
      <svg
        className="overflow-visible"
        height="80"
        viewBox="0 0 260 80"
        width="260"
      >
        <path
          d="M 10 65 Q 130 8 242 38"
          fill="none"
          stroke="var(--color-teal)"
          strokeDasharray="5 5"
          strokeLinecap="round"
          strokeOpacity="0.45"
          strokeWidth="1.75"
        />
        <g transform="translate(242, 38) rotate(22)">
          <path
            d="M0 -6 L11 0 L0 6 L2 1.5 L-6 1.5 L-8 4 L-9 4 L-8 0 L-9 -4 L-8 -4 L-6 -1.5 L2 -1.5 Z"
            fill="var(--color-teal)"
          />
        </g>
      </svg>
    </div>
  );
}

export function HeroSection({ destinations = [] }) {
  return (
    <>
      <section className="hero-section">
        <div className="hero-inner">
          <div aria-hidden="true" className="hero-sun" />
          <FlightPathArc />

          <div className="hero-content">
            <div className="flex flex-col items-start gap-2.5">
              <Eyebrow>Holiday packages</Eyebrow>
              <h1 className="hero-title">
                Every yatra,
                <br />
                <span>your story.</span>
              </h1>
              <p className="hero-description">
                Holidays, handled. Tell us where you want to go, and our travel team shapes the rest on WhatsApp.
              </p>

              {/* Heritage Highlight Tag */}
              <Link
                className="mt-2 inline-flex w-fit items-center gap-2.5 rounded-full border border-gold/45 bg-white/95 px-4 py-2 text-xs sm:text-[13px] font-semibold text-teal shadow-[0_4px_20px_rgba(244,169,59,0.14)] backdrop-blur-md transition-all duration-300 hover:-translate-y-0.5 hover:border-gold/75 hover:shadow-[0_6px_25px_rgba(244,169,59,0.24)]"
                to="/about"
              >
                <span className="inline-flex h-6 w-6 items-center justify-center rounded-full bg-gradient-to-br from-gold/35 to-gold/15 border border-gold/40">
                  <Plane className="text-deep rotate-45" size={13} />
                </span>
                <span className="tracking-tight text-ink">
                  Flying high since <span className="font-bold text-teal">25+ years</span>
                </span>
                <span className="hidden sm:inline-flex items-center gap-1 rounded-full bg-teal/10 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-teal">
                  <Sparkles className="text-gold" size={10} />
                  Rishav Travels
                </span>
              </Link>
            </div>

            <div className="mt-4">
              <TripPlanner destinations={destinations} />
            </div>
          </div>
          <div className="hero-visual">
            <img
              alt="A quiet Kerala backwater, framed by coconut palms at golden hour"
              className="hero-photo"
              fetchpriority="high"
              src="https://images.unsplash.com/photo-1602216056096-3b40cc0c9944?auto=format&fit=crop&w=1300&q=90"
            />
            <div aria-label="Signature journey: Slow Mornings, Kerala" className="hero-stamp">
              <span className="font-accent text-lg">यात्रा</span>
              <span>Slow mornings</span>
              <span>Kerala · Since always</span>
            </div>
            <p className="hero-caption">
              Vembanad backwaters <span>·</span> Kerala
            </p>
          </div>
        </div>
        <WaveDivider />
      </section>

      <section aria-label="What makes Yatreo different" className="trust-bar">
        <div className="mx-auto grid max-w-[1240px] gap-5 px-5 py-6 sm:px-8 lg:grid-cols-4 lg:py-7">
          <TrustItem icon={MessageCircle} title="Dedicated 1-on-1 planning" />
          <TrustItem icon={Check} title="No hidden fees only, not ever" />
          <TrustItem icon={Heart} title="Plans built around you" />
          <TrustItem icon={ShieldCheck} title="Support before and during your trip" />
        </div>
      </section>
    </>
  );
}
