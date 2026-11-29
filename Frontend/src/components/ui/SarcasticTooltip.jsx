import { useState, useRef } from "react";

const ACTION_ROASTS = [
  "Overthinking is not a destination. Click kar le 😉",
  "Bro, the mountains are calling, not your boss 🏔️",
  "Annual leaves bachake museum mein rakhoge? 🏖️",
  "Your bed will miss you, but this place needs you ✨",
  "4th time hovering? Pakka corporate burnout hai 💼",
  "Bas ek click door hai sukoon! Click already 🎒",
  "Still waiting for friends to agree? Solo trip is the way ✈️",
];

export function SarcasticTooltip({
  children,
  customRoasts = ACTION_ROASTS,
  tooltipPosition = "top", // "top" | "bottom" | "left" | "right"
  className = "",
}) {
  const [hoverCount, setHoverCount] = useState(0);
  const [showTooltip, setShowTooltip] = useState(false);
  const timeoutRef = useRef(null);

  const handleMouseEnter = () => {
    if (timeoutRef.current) clearTimeout(timeoutRef.current);
    setHoverCount((prev) => prev + 1);
    // Show tooltip if hovered at least once (or more intensely on subsequent hovers)
    setShowTooltip(true);
  };

  const handleMouseLeave = () => {
    timeoutRef.current = setTimeout(() => {
      setShowTooltip(false);
    }, 250);
  };

  const roastIndex = Math.min(hoverCount > 0 ? hoverCount - 1 : 0, customRoasts.length - 1);
  const currentRoast = customRoasts[roastIndex];

  // Tooltip position classes
  const positionClasses = {
    top: "bottom-full left-1/2 -translate-x-1/2 mb-3",
    bottom: "top-full left-1/2 -translate-x-1/2 mt-3",
    left: "right-full top-1/2 -translate-y-1/2 mr-3",
    right: "left-full top-1/2 -translate-y-1/2 ml-3",
  }[tooltipPosition] || "bottom-full left-1/2 -translate-x-1/2 mb-3";

  // Arrow position classes
  const arrowClasses = {
    top: "-bottom-1 left-1/2 -translate-x-1/2 border-b border-r",
    bottom: "-top-1 left-1/2 -translate-x-1/2 border-t border-l",
    left: "-right-1 top-1/2 -translate-y-1/2 border-r border-t",
    right: "-left-1 top-1/2 -translate-y-1/2 border-l border-b",
  }[tooltipPosition] || "-bottom-1 left-1/2 -translate-x-1/2 border-b border-r";

  // Micro jitter animation if hovered 3+ times
  const jitterClass = hoverCount >= 3 ? "animate-pulse" : "";

  return (
    <div
      className={`relative inline-flex items-center justify-center ${className}`}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
    >
      <div className={jitterClass}>{children}</div>

      {/* Floating Sarcastic Comic Bubble */}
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
                #{hoverCount}
              </span>
            )}
            <span className="font-sans font-medium text-amber-100">{currentRoast}</span>
          </div>
        </div>
      )}
    </div>
  );
}
