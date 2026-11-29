import { useState, useRef } from "react";

const DEFAULT_ROASTS = [
  "Still thinking? 😉",
  "Mountains calling 🏔️",
  "Annual leaves bache hain? 🏖️",
  "Overthinking won't book ✈️",
  "Click already! 🎒",
  "Bas ek click door sukoon ✨",
];

/**
 * SarcasticButton
 * When hovered repeatedly, the button text ITSELF changes dynamically to witty travel punchlines
 * without changing the size of the button or cutting off text.
 */
export function SarcasticButton({
  as: Component = "button",
  defaultText,
  icon: Icon,
  roasts = DEFAULT_ROASTS,
  className = "",
  onClick,
  showCountBadge = false,
  ...props
}) {
  const [hoverCount, setHoverCount] = useState(0);
  const [isHovered, setIsHovered] = useState(false);
  const timeoutRef = useRef(null);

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
  const sarcasticIndex = (hoverCount - 2) % roasts.length;
  const displayText = hasSarcasm ? roasts[sarcasticIndex] : defaultText;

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
