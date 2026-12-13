import { useEffect, useRef, useState } from "react";

function detectCursorMode(targetEl) {
  if (!targetEl || typeof targetEl.closest !== "function") return "plane";

  const explicit = targetEl.closest("[data-cursor]")?.getAttribute("data-cursor");
  if (explicit) return explicit;

  const badgeOrControl = targetEl.closest("a, button, [role='button'], span, h3, h4, label");
  if (badgeOrControl) {
    const text = (badgeOrControl.textContent || "").trim();
    if (text.length > 0 && text.length <= 40) {
      if (/\b(train|trains)\b/i.test(text)) return "train";
      if (/\b(cab|cabs|taxi|chauffeur|driver)\b/i.test(text)) return "cab";
      if (/\b(hotel|hotels|homestay|homestays|resort|resorts|villa)\b/i.test(text)) return "hotel";
      if (/\b(cruise|cruises|ship|houseboat|shikara|boat)\b/i.test(text)) return "cruise";
      if (/\b(flight|flights|plane)\b/i.test(text)) return "plane";
    }
  }

  return "plane";
}

function CursorSprite({ mode }) {
  switch (mode) {
    case "train":
      return (
        <svg className="drop-shadow-[0_4px_8px_rgba(17,42,45,0.24)]" fill="none" height="38" viewBox="0 0 44 44" width="38">
          {/* Rails */}
          <path d="M12 37 L32 37 M15 39.5 L29 39.5" stroke="#0F5C5E" strokeLinecap="round" strokeWidth="1.8" />
          <path d="M16 35 L13 40 M28 35 L31 40" stroke="#C67D1E" strokeLinecap="round" strokeWidth="1.6" />
          {/* Train Body */}
          <rect fill="#0F5C5E" height="25" rx="7" stroke="#0A4446" strokeWidth="1.3" width="22" x="11" y="9" />
          {/* Roof Accent */}
          <path d="M15 9 C15 6.5, 29 6.5, 29 9 Z" fill="#F4A93B" />
          {/* Windshield */}
          <rect fill="#FAF6F0" height="8" rx="3" width="16" x="14" y="13" />
          <path d="M16 15 L20 15" stroke="#5DB7AE" strokeLinecap="round" strokeWidth="1.5" />
          {/* Gold Front Stripe */}
          <rect fill="#F4A93B" height="3" rx="1.5" width="22" x="11" y="23.5" />
          {/* Headlights */}
          <circle cx="16.5" cy="29.5" fill="#F4A93B" r="2.2" />
          <circle cx="27.5" cy="29.5" fill="#F4A93B" r="2.2" />
          <circle cx="16.5" cy="29.5" fill="#FAF6F0" r="1" />
          <circle cx="27.5" cy="29.5" fill="#FAF6F0" r="1" />
        </svg>
      );

    case "cab":
      return (
        <svg className="drop-shadow-[0_4px_8px_rgba(17,42,45,0.24)]" fill="none" height="38" viewBox="0 0 44 44" width="38">
          {/* Wheels */}
          <rect fill="#112A2D" height="6" rx="2" width="5" x="10" y="31" />
          <rect fill="#112A2D" height="6" rx="2" width="5" x="29" y="31" />
          {/* Taxi Roof Sign */}
          <rect fill="#0F5C5E" height="4.5" rx="1.5" width="10" x="17" y="8.5" />
          <circle cx="22" cy="10.7" fill="#FAF6F0" r="1" />
          {/* Cabin */}
          <path d="M13 13 L31 13 L34 21 L10 21 Z" fill="#0F5C5E" stroke="#0A4446" strokeLinejoin="round" strokeWidth="1.2" />
          <path d="M14.8 14.8 L29.2 14.8 L31.2 19.5 L12.8 19.5 Z" fill="#FAF6F0" />
          {/* Car Body */}
          <rect fill="#F4A93B" height="12" rx="4" stroke="#C67D1E" strokeWidth="1.3" width="28" x="8" y="20.5" />
          {/* Grille */}
          <rect fill="#112A2D" height="3.5" rx="1.5" width="10" x="17" y="25" />
          {/* Headlights */}
          <circle cx="12.5" cy="26.5" fill="#FAF6F0" r="2.1" />
          <circle cx="31.5" cy="26.5" fill="#FAF6F0" r="2.1" />
        </svg>
      );

    case "hotel":
      return (
        <svg className="drop-shadow-[0_4px_8px_rgba(17,42,45,0.24)]" fill="none" height="38" viewBox="0 0 44 44" width="38">
          {/* Building */}
          <rect fill="#0F5C5E" height="27" rx="3.5" stroke="#0A4446" strokeWidth="1.3" width="24" x="10" y="10" />
          {/* Top Sign Crown */}
          <rect fill="#F4A93B" height="4.5" rx="2" width="14" x="15" y="7" />
          {/* Windows Grid */}
          <rect fill="#FAF6F0" height="4" rx="1" width="4" x="14" y="14.5" />
          <rect fill="#FAF6F0" height="4" rx="1" width="4" x="20" y="14.5" />
          <rect fill="#FAF6F0" height="4" rx="1" width="4" x="26" y="14.5" />
          <rect fill="#F4A93B" height="4" rx="1" width="4" x="14" y="21" />
          <rect fill="#FAF6F0" height="4" rx="1" width="4" x="20" y="21" />
          <rect fill="#F4A93B" height="4" rx="1" width="4" x="26" y="21" />
          {/* Arch Door + Awning */}
          <path d="M18.5 37 V30.5 C18.5 28.5, 25.5 28.5, 25.5 30.5 V37 Z" fill="#F4A93B" />
          <path d="M8 37 H36" stroke="#112A2D" strokeLinecap="round" strokeWidth="2" />
        </svg>
      );

    case "cruise":
      return (
        <svg className="drop-shadow-[0_4px_8px_rgba(17,42,45,0.24)]" fill="none" height="38" viewBox="0 0 44 44" width="38">
          {/* Funnel / Smokestack */}
          <rect fill="#F4A93B" height="6.5" rx="1.5" stroke="#C67D1E" strokeWidth="1" width="6" x="19" y="8" />
          <rect fill="#112A2D" height="2" width="6" x="19" y="9.5" />
          {/* Upper Cabin */}
          <rect fill="#FAF6F0" height="8" rx="2.5" stroke="#0F5C5E" strokeWidth="1.2" width="18" x="13" y="14" />
          <circle cx="17.5" cy="18" fill="#0F5C5E" r="1.4" />
          <circle cx="22" cy="18" fill="#0F5C5E" r="1.4" />
          <circle cx="26.5" cy="18" fill="#0F5C5E" r="1.4" />
          {/* Hull */}
          <path d="M7 22 L37 22 L32.5 33.5 L11.5 33.5 Z" fill="#0F5C5E" stroke="#0A4446" strokeLinejoin="round" strokeWidth="1.3" />
          <path d="M9.5 25 H34.5" stroke="#F4A93B" strokeLinecap="round" strokeWidth="2" />
          {/* Ocean Wave */}
          <path d="M6 36.5 Q11 34, 16 36.5 T26 36.5 T38 36.5" stroke="#5DB7AE" strokeLinecap="round" strokeWidth="2.2" />
        </svg>
      );

    case "mountain":
      return (
        <svg className="drop-shadow-[0_4px_8px_rgba(17,42,45,0.24)]" fill="none" height="38" viewBox="0 0 44 44" width="38">
          {/* Sun */}
          <circle cx="31" cy="12" fill="#F4A93B" r="4" />
          {/* Back Peak */}
          <path d="M18 34 L29 14 L38 34 Z" fill="#176A6C" stroke="#0A4446" strokeLinejoin="round" strokeWidth="1.2" />
          {/* Main Peak */}
          <path d="M6 34 L19 10 L32 34 Z" fill="#0F5C5E" stroke="#0A4446" strokeLinejoin="round" strokeWidth="1.3" />
          {/* Snow Cap */}
          <path d="M19 10 L14.5 18.5 L17.5 17.2 L19.5 19.2 L22 17.2 L23.5 18.5 Z" fill="#FAF6F0" />
        </svg>
      );

    case "heart":
      return (
        <svg className="drop-shadow-[0_4px_8px_rgba(244,63,94,0.28)]" fill="none" height="36" viewBox="0 0 44 44" width="36">
          <path
            d="M22 36.5 C22 36.5 7 27.2 7 16.5 C7 11.8 10.6 8.5 14.8 8.5 C18 8.5 20.6 10.4 22 12.8 C23.4 10.4 26 8.5 29.2 8.5 C33.4 8.5 37 11.8 37 16.5 C37 27.2 22 36.5 22 36.5 Z"
            fill="#F43F5E"
            stroke="#FAF6F0"
            strokeLinejoin="round"
            strokeWidth="1.8"
          />
          <ellipse cx="14.5" cy="14.5" fill="#FAF6F0" opacity="0.65" rx="2.2" ry="1.3" transform="rotate(-30 14.5 14.5)" />
        </svg>
      );

    case "plane":
    default:
      return (
        <svg
          className="drop-shadow-[0_4px_8px_rgba(17,42,45,0.22)]"
          fill="none"
          height="38"
          viewBox="0 0 44 44"
          width="38"
          xmlns="http://www.w3.org/2000/svg"
        >
          <ellipse
            cx="22"
            cy="5.5"
            fill="rgba(255,255,255,0.4)"
            rx="9"
            ry="2"
            stroke="#0F5C5E"
            strokeDasharray="2 2"
            strokeWidth="0.8"
          >
            <animateTransform
              attributeName="transform"
              dur="0.18s"
              from="0 22 5.5"
              repeatCount="indefinite"
              to="360 22 5.5"
              type="rotate"
            />
          </ellipse>
          <path
            d="M7 23 C7 20, 15 20, 22 19 C29 20, 37 20, 37 23 C37 25.5, 29 25, 22 25 C15 25, 7 25.5, 7 23 Z"
            fill="#0F5C5E"
            stroke="#0A4446"
            strokeWidth="1.2"
          />
          <circle cx="8" cy="23" fill="#F4A93B" r="2.2" />
          <circle cx="36" cy="23" fill="#F4A93B" r="2.2" />
          <path
            d="M13 36 C13 34, 18 34.5, 22 34 C26 34.5, 31 34, 31 36 C31 37.8, 26 37.5, 22 37.5 C18 37.5, 13 37.8, 13 36 Z"
            fill="#0F5C5E"
          />
          <path
            d="M22 6.5 C26 6.5, 28.5 12, 28.5 21 C28.5 29, 26 38, 22 39 C18 38, 15.5 29, 15.5 21 C15.5 12, 18 6.5, 22 6.5 Z"
            fill="#F4A93B"
            stroke="#C67D1E"
            strokeLinejoin="round"
            strokeWidth="1.2"
          />
          <path
            d="M22 8 C23.8 8, 25 12, 25 18 C25 24, 23.8 28, 22 28 C20.2 28, 19 24, 19 18 C19 12, 20.2 8, 22 8 Z"
            fill="#FAF6F0"
            opacity="0.85"
          />
          <path
            d="M20 12 C20 10.5, 24 10.5, 24 12 C24.5 14, 24 15.5, 22 15.5 C20 15.5, 19.5 14, 20 12 Z"
            fill="#0F5C5E"
          />
          <ellipse cx="21.2" cy="12" fill="#FFFFFF" rx="1.2" ry="0.8" />
          <circle cx="17.2" cy="18" fill="#F43F5E" opacity="0.45" r="1.3" />
          <circle cx="26.8" cy="18" fill="#F43F5E" opacity="0.45" r="1.3" />
          <ellipse cx="22" cy="6" fill="#0F5C5E" rx="2" ry="1.4" />
          <circle cx="22" cy="5.5" fill="#FAF6F0" r="1.2" stroke="#0F5C5E" strokeWidth="0.6" />
          <path d="M21 32 L23 32 L22.5 38.5 L21.5 38.5 Z" fill="#112A2D" />
        </svg>
      );
  }
}

/**
 * Context-Aware Morphing Travel Cursor
 * - Defaults to the calibrated 360° banking Aeroplane with contrails
 * - Morphs smoothly into Train, Cab, Hotel, Cruise, Mountain, or Heart when hovering matching elements
 */
export function PlaneCursor() {
  const cursorRef = useRef(null);
  const planeRef = useRef(null);
  const badgeRef = useRef(null);
  const canvasRef = useRef(null);

  const pos = useRef({ x: -100, y: -100 });
  const target = useRef({ x: -100, y: -100 });
  const prevPos = useRef({ x: -100, y: -100 });
  const angle = useRef(45);
  const targetAngle = useRef(45);
  const tilt = useRef(0);
  const isHovering = useRef(false);
  const isActionButton = useRef(false);
  const isMouseDown = useRef(false);
  const isVisible = useRef(false);
  const modeRef = useRef("plane");
  const particles = useRef([]);
  const lastParticleTime = useRef(0);

  const [enabled, setEnabled] = useState(false);
  const [cursorMode, setCursorMode] = useState("plane");

  useEffect(() => {
    const isTouch = window.matchMedia("(hover: none) and (pointer: coarse)").matches;
    const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (isTouch || prefersReducedMotion) {
      return;
    }

    setEnabled(true);
    document.documentElement.classList.add("plane-cursor-enabled");

    const getZoomFactor = () => {
      return parseFloat(window.getComputedStyle(document.documentElement).zoom) || 1;
    };

    const onMouseMove = (e) => {
      const zoom = getZoomFactor();
      target.current.x = e.clientX / zoom;
      target.current.y = e.clientY / zoom;
      isVisible.current = true;

      const targetEl = e.target;
      const isActionBtn = Boolean(
        targetEl.closest("button") ||
          targetEl.closest('input[type="submit"]') ||
          targetEl.closest('input[type="button"]') ||
          targetEl.closest('[role="button"]') ||
          targetEl.closest("a.button-gold") ||
          targetEl.closest("a.button-teal") ||
          targetEl.closest("a.boarding-pass-book") ||
          targetEl.closest('a[href*="wa.me"]') ||
          targetEl.closest("[data-action-button]")
      );
      const isClickable =
        isActionBtn ||
        Boolean(
          targetEl.closest("a") ||
            targetEl.closest(".clickable") ||
            targetEl.closest(".filter-chip") ||
            targetEl.closest(".destination-card")
        );
      isActionButton.current = isActionBtn;
      isHovering.current = isClickable;

      const detected = detectCursorMode(targetEl);
      if (detected !== modeRef.current) {
        modeRef.current = detected;
        setCursorMode(detected);
      }
    };

    const onMouseDown = () => {
      isMouseDown.current = true;
    };

    const onMouseUp = () => {
      isMouseDown.current = false;
    };

    const onMouseLeave = () => {
      isVisible.current = false;
      target.current.x = -100;
      target.current.y = -100;
    };

    const onMouseEnter = () => {
      isVisible.current = true;
    };

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("mousedown", onMouseDown, { passive: true });
    window.addEventListener("mouseup", onMouseUp, { passive: true });
    document.addEventListener("mouseleave", onMouseLeave, { passive: true });
    document.addEventListener("mouseenter", onMouseEnter, { passive: true });

    const canvas = canvasRef.current;
    let ctx = null;
    const updateCanvasSize = () => {
      if (canvasRef.current) {
        const zoom = getZoomFactor();
        canvasRef.current.width = window.innerWidth / zoom;
        canvasRef.current.height = window.innerHeight / zoom;
      }
    };

    if (canvas) {
      ctx = canvas.getContext("2d");
      updateCanvasSize();
    }
    window.addEventListener("resize", updateCanvasSize, { passive: true });

    let animId;
    const lerp = (a, b, n) => a + (b - a) * n;

    const render = (time) => {
      pos.current.x = target.current.x;
      pos.current.y = target.current.y;

      const dx = target.current.x - prevPos.current.x;
      const dy = target.current.y - prevPos.current.y;
      const speed = Math.hypot(dx, dy);

      if (modeRef.current === "plane") {
        if (speed > 1.2) {
          const rad = Math.atan2(dy, dx);
          const deg = (rad * 180) / Math.PI + 90;
          const diff = ((deg - targetAngle.current + 180) % 360) - 180;
          targetAngle.current += diff;

          if (time - lastParticleTime.current > 40 && speed > 2.5) {
            lastParticleTime.current = time;
            const angleRad = ((angle.current - 90) * Math.PI) / 180;
            particles.current.push({
              x: pos.current.x - Math.cos(angleRad) * 28,
              y: pos.current.y - Math.sin(angleRad) * 28,
              size: Math.random() * 3 + 2.5,
              maxSize: Math.random() * 7 + 6,
              alpha: 0.65,
              decay: Math.random() * 0.02 + 0.022,
              vx: -Math.cos(angleRad) * 0.3 + (Math.random() - 0.5) * 0.4,
              vy: -Math.sin(angleRad) * 0.3 + (Math.random() - 0.5) * 0.4,
              hue: Math.random() > 0.45 ? "#FAF6F0" : "#F4A93B",
            });
          }
        }
        angle.current = lerp(angle.current, targetAngle.current, 0.22);
      } else {
        // Upright vehicle/icon with subtle horizontal velocity tilt
        const desiredTilt = Math.max(-12, Math.min(12, dx * 1.1));
        tilt.current = lerp(tilt.current, desiredTilt, 0.25);
      }

      prevPos.current.x = target.current.x;
      prevPos.current.y = target.current.y;

      if (cursorRef.current && planeRef.current) {
        if (!isVisible.current || pos.current.x < 0) {
          cursorRef.current.style.opacity = "0";
        } else {
          cursorRef.current.style.opacity = "1";
          const hoverScale = isHovering.current ? 1.18 : 1.0;
          const clickScale = isMouseDown.current ? 0.88 : 1.0;
          const scale = hoverScale * clickScale;

          cursorRef.current.style.transform = `translate3d(${pos.current.x}px, ${pos.current.y}px, 0)`;

          if (modeRef.current === "plane") {
            planeRef.current.style.transform = `translate(-50%, -12.5%) rotate(${angle.current}deg) scale(${scale})`;
            planeRef.current.style.transformOrigin = "50% 12.5%";
          } else {
            planeRef.current.style.transform = `translate(-50%, -25%) rotate(${tilt.current}deg) scale(${scale})`;
            planeRef.current.style.transformOrigin = "50% 25%";
          }
        }
      }

      if (badgeRef.current) {
        const showBadge = isVisible.current && pos.current.x >= 0 && isActionButton.current;
        if (showBadge) {
          const nearRight = pos.current.x > (window.innerWidth || 1200) - 135;
          badgeRef.current.style.opacity = "1";
          badgeRef.current.style.transform = nearRight
            ? "translate3d(-118%, 0, 0) scale(1)"
            : "translate3d(0, 0, 0) scale(1)";
        } else {
          badgeRef.current.style.opacity = "0";
          badgeRef.current.style.transform = "scale(0.88)";
        }
      }

      if (ctx && canvas) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);

        for (let i = particles.current.length - 1; i >= 0; i--) {
          const p = particles.current[i];
          p.x += p.vx;
          p.y += p.vy;
          p.size = lerp(p.size, p.maxSize, 0.07);
          p.alpha -= p.decay;

          if (p.alpha <= 0) {
            particles.current.splice(i, 1);
            continue;
          }

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size, 0, Math.PI * 2);
          ctx.fillStyle =
            p.hue === "#FAF6F0"
              ? `rgba(250, 246, 240, ${p.alpha * 0.65})`
              : `rgba(244, 169, 59, ${p.alpha * 0.4})`;
          ctx.fill();

          ctx.beginPath();
          ctx.arc(p.x, p.y, p.size + 1, 0, Math.PI * 2);
          ctx.strokeStyle = `rgba(255, 255, 255, ${p.alpha * 0.3})`;
          ctx.lineWidth = 0.8;
          ctx.stroke();
        }
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("mousedown", onMouseDown);
      window.removeEventListener("mouseup", onMouseUp);
      document.removeEventListener("mouseleave", onMouseLeave);
      document.removeEventListener("mouseenter", onMouseEnter);
      window.removeEventListener("resize", updateCanvasSize);
      document.documentElement.classList.remove("plane-cursor-enabled");
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <canvas
        aria-hidden="true"
        className="pointer-events-none fixed inset-0 z-[9998]"
        ref={canvasRef}
      />

      <div
        aria-hidden="true"
        className="pointer-events-none fixed left-0 top-0 z-[99999] will-change-transform"
        ref={cursorRef}
        style={{
          transform: "translate3d(-100px, -100px, 0)",
        }}
      >
        <div
          className="relative will-change-transform"
          ref={planeRef}
          style={{ width: 38, height: 38 }}
        >
          <div className="animate-in fade-in zoom-in-90 duration-150" key={cursorMode}>
            <CursorSprite mode={cursorMode} />
          </div>

          <span
            className="pointer-events-none absolute -right-0.5 -top-0.5 block h-2 w-2 rounded-full bg-warm transition-opacity duration-150"
            style={{
              opacity: isHovering.current ? 1 : 0,
              boxShadow: "0 0 6px #F4A93B",
            }}
          />
        </div>

        {/* Action Button Mini Chat Pill ("Click Karo Yrr") */}
        <div
          className="pointer-events-none absolute left-5 top-4 flex items-center gap-1 whitespace-nowrap rounded-full border border-gold/60 bg-deep/95 px-2.5 py-0.5 text-[10px] font-bold tracking-wide text-cream shadow-[0_6px_16px_rgba(17,42,45,0.28)] backdrop-blur-sm transition-all duration-150"
          ref={badgeRef}
          style={{
            opacity: 0,
            transform: "scale(0.88)",
          }}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-gold" />
          <span>Click Karo Yrr</span>
        </div>
      </div>
    </>
  );
}
