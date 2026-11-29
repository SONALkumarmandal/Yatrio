import { useState, useRef } from "react";
import { Heart } from "lucide-react";
import { useWishlist } from "../../context/WishlistContext";
import { getDestinationWishlistRoasts } from "../../data/destinationRoasts";

export function SarcasticSaveButton({
  slug,
  destination,
  customRoasts,
  className = "",
  size = 17,
  alwaysShowText = false,
}) {
  const { isSaved, toggleWishlist } = useWishlist();
  const saved = isSaved(slug);
  const [hoverCount, setHoverCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef(null);

  const destinationSlug = slug || destination?.slug || "";
  const roasts = customRoasts || getDestinationWishlistRoasts(destinationSlug);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoverCount((prev) => prev + 1);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    timeoutRef.current = setTimeout(() => {
      setHoverCount(0);
    }, 7000);
  };

  const hasSarcasm = isHovered && hoverCount >= 2;
  const roastIndex = (hoverCount - 2) % roasts.length;
  const sarcasticText = roasts[roastIndex];

  return (
    <button
      aria-label={saved ? `Remove ${destination?.name || slug} from wishlist` : `Save ${destination?.name || slug} to wishlist`}
      className={`group relative z-10 flex items-center justify-center gap-1.5 overflow-hidden rounded-full backdrop-blur-md transition-all duration-300 active:scale-95 ${
        hasSarcasm
          ? "bg-[#112a2d] text-amber-100 px-3 py-1.5 shadow-xl border border-amber-300/40 ring-2 ring-amber-400/30"
          : saved
          ? "bg-white text-rose-500 shadow-md ring-2 ring-rose-400/40 px-2.5 py-2"
          : "bg-ink/65 text-white hover:bg-ink/85 hover:shadow-lg px-2.5 py-2"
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
        className={`shrink-0 transition-all duration-300 ${
          saved
            ? "fill-rose-500 text-rose-500 scale-110 drop-shadow-sm"
            : hasSarcasm
            ? "text-amber-300 fill-amber-300/20"
            : "text-white group-hover:scale-110"
        }`}
        size={size}
      />

      {/* Button changes its own content directly on repeat hover with ZERO tooltip */}
      {hasSarcasm ? (
        <span
          key={sarcasticText}
          className="whitespace-nowrap text-[11px] font-semibold text-amber-100 animate-in fade-in slide-in-from-right-2 duration-200"
        >
          {sarcasticText}
        </span>
      ) : alwaysShowText ? (
        <span className="whitespace-nowrap text-xs font-medium">
          {saved ? "Saved" : "Save"}
        </span>
      ) : null}
    </button>
  );
}
