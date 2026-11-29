import { useState, useRef } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";

const WISHLIST_ROASTS = [
  "Save to Wishlist ❤️",
  "Saving again? Trip kab karoge? 🧐",
  "Wishlist is getting heavy bro... 📝",
  "Manifesting won't book flights bestie ✈️",
  "Overthinking level: 999 💀 Just click & plan!",
  "HR approved your leaves in a parallel universe 🧳",
  "Bas save hi karte rahoge ya ghoomne bhi chaloge? 🏔️",
];

export function SarcasticSaveButton({
  slug,
  destination,
  className = "",
  size = 17,
  tooltipPosition = "left", // "left" | "top" | "bottom" | "right"
}) {
  const { isSaved, toggleWishlist } = useWishlist();
  const saved = isSaved(slug);
  const [hoverCount, setHoverCount] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoverCount((prev) => prev + 1);
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowTooltip(false);
    }, 250);
  };

  const roastIndex = Math.min(hoverCount > 0 ? hoverCount - 1 : 0, WISHLIST_ROASTS.length - 1);
  const currentRoast = saved && hoverCount === 1 ? "Saved in your Wishlist ❤️" : WISHLIST_ROASTS[roastIndex];

  // Tooltip position classes
  const positionClasses = {
    left: "right-full top-1/2 -translate-y-1/2 mr-3",
    right: "left-full top-1/2 -translate-y-1/2 ml-3",
    top: "bottom-full left-1/2 -translate-x-1/2 mb-3",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-3",
  }[tooltipPosition] || "right-full top-1/2 -translate-y-1/2 mr-3";

  // Arrow position classes
  const arrowClasses = {
    left: "-right-1 top-1/2 -translate-y-1/2 border-r border-t",
    right: "-left-1 top-1/2 -translate-y-1/2 border-l border-b",
    top: "-bottom-1 left-1/2 -translate-x-1/2 border-b border-r",
    bottom: "-top-1 left-1/2 -translate-x-1/2 border-t border-l",
  }[tooltipPosition] || "-right-1 top-1/2 -translate-y-1/2 border-r border-t";

  return (
    <div className="relative inline-flex items-center justify-center">
      <button
        aria-label={saved ? `Remove ${destination?.name || slug} from wishlist` : `Save ${destination?.name || slug} to wishlist`}
        className={`group relative z-10 flex items-center justify-center rounded-full backdrop-blur-md transition-all duration-300 hover:scale-115 active:scale-95 ${
          saved
            ? "bg-white text-rose-500 shadow-md ring-2 ring-rose-400/40"
            : "bg-ink/60 text-white hover:bg-ink/85 hover:shadow-lg"
        } ${className}`}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          void toggleWishlist(slug, destination);
        }}
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
        type="button"
      >
        <Heart
          className={`transition-all duration-300 ${
            saved
              ? "fill-rose-500 text-rose-500 scale-110 drop-shadow-sm"
              : "text-white group-hover:scale-110"
          }`}
          size={size}
        />
      </button>

      {/* Floating Sarcastic Comic Speech Bubble */}
      {showTooltip && (
        <div
          className={`pointer-events-none absolute z-50 whitespace-nowrap rounded-2xl border border-amber-300/40 bg-[#112a2d] px-3.5 py-1.5 text-[11px] font-medium text-cream shadow-[0_12px_30px_rgba(15,92,94,0.35)] transition-all duration-200 animate-in fade-in zoom-in-95 ${positionClasses}`}
          style={{ willChange: "transform, opacity" }}
        >
          {/* Arrow */}
          <div className={`absolute h-2 w-2 rotate-45 border-amber-300/40 bg-[#112a2d] ${arrowClasses}`} />

          <div className="relative z-10 flex items-center gap-1.5">
            {hoverCount > 1 && (
              <span className="rounded-full bg-amber-400/20 px-1.5 py-0.2 font-mono text-[9px] font-bold text-amber-300">
                x{hoverCount}
              </span>
            )}
            <span className="font-sans font-medium text-amber-100">{currentRoast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
