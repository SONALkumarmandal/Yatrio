import { useEffect, useState, useRef } from "react";
import {
  ROASTS_UPDATED_EVENT,
  getDestinationRoasts,
  getGlobalRoastLines,
} from "../../services/roastStore";

/**
 * SarcasticButton
 * When hovered repeatedly, the button text ITSELF changes dynamically to witty travel punchlines
 * without changing the size of the button or cutting off text.
 * Supports live Admin CRUD updates via placementKey or destinationSlug.
 */
export function SarcasticButton({
  as: Component = "button",
  defaultText,
  icon: Icon,
  roasts: explicitRoasts,
  placementKey,
  destinationSlug,
  className = "",
  onClick,
  showCountBadge = false,
  ...props
}) {
  const [hoverCount, setHoverCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const [, setRevision] = useState(0);
  const timeoutRef = useRef(null);

  useEffect(() => {
    const onUpdated = () => setRevision((r) => r + 1);
    window.addEventListener(ROASTS_UPDATED_EVENT, onUpdated);
    return () => window.removeEventListener(ROASTS_UPDATED_EVENT, onUpdated);
  }, []);

  const resolvedRoasts = destinationSlug
    ? getDestinationRoasts(destinationSlug).cta
    : placementKey
    ? getGlobalRoastLines(placementKey)
    : explicitRoasts && explicitRoasts.length > 0
    ? explicitRoasts
    : getGlobalRoastLines("default_cta");

  const activeList = resolvedRoasts.length > 0 ? resolvedRoasts : [defaultText];

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoverCount((prev) => prev + 1);
    setIsHovered(true);
  };

  const handleMouseLeave = () => {
    setIsHovered(false);
    timeoutRef.current = setTimeout(() => {
      setHoverCount(0);
    }, 8000);
  };

  const hasSarcasm = isHovered && hoverCount >= 2;
  const sarcasticIndex = (hoverCount - 2) % activeList.length;
  const displayText = hasSarcasm ? activeList[sarcasticIndex] : defaultText;

  return (
    <Component
      className={`relative inline-flex items-center justify-center gap-1.5 overflow-hidden transition-all duration-300 active:scale-95 text-center ${className} ${
        hasSarcasm ? "ring-2 ring-amber-400/40 shadow-sm" : ""
      }`}
      onClick={onClick}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      title={displayText}
      {...props}
    >
      {Icon && (
        <Icon
          className={`shrink-0 transition-transform duration-300 ${
            hasSarcasm ? "rotate-12 text-amber-200" : ""
          }`}
          size={14}
        />
      )}
      <span
        key={displayText}
        className={`truncate transition-all duration-200 animate-in fade-in zoom-in-95 ${
          hasSarcasm ? "text-[11px] font-bold tracking-tight" : ""
        }`}
      >
        {displayText}
      </span>
      {showCountBadge && hasSarcasm && (
        <span className="shrink-0 rounded-full bg-black/25 px-1 py-0.2 font-mono text-[9px] font-bold text-amber-200">
          x{hoverCount}
        </span>
      )}
    </Component>
  );
}
