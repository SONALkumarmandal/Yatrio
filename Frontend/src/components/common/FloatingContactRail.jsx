import { Phone } from "lucide-react";

export function FloatingContactRail() {
  return (
    <aside
      aria-label="Direct helpline numbers"
      className="fixed right-0 top-1/2 z-40 -translate-y-1/2"
    >
      <div className="flex flex-col items-center gap-2.5 rounded-l-2xl border border-r-0 border-gold/45 bg-deep/95 px-1.5 py-3 text-cream shadow-[-6px_10px_28px_rgba(15,92,94,0.24)] backdrop-blur-md sm:px-2 sm:py-3.5">
        {/* Main Number */}
        <a
          aria-label="Call main number +91 97119 27358"
          className="group flex flex-col items-center gap-1.5 rounded-xl px-0.5 py-1 transition-colors hover:text-gold"
          href="tel:+919711927358"
          title="Main Number: +91 97119 27358"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-gold/20 text-gold transition-transform group-hover:scale-110">
            <Phone size={11} />
          </span>
          <span className="rounded bg-gold px-1 py-0.5 text-[8px] font-extrabold uppercase tracking-wider text-deep [writing-mode:vertical-rl] rotate-180">
            Main
          </span>
          <span className="font-mono text-[10px] font-semibold tracking-wider text-cream transition-colors group-hover:text-gold [writing-mode:vertical-rl] rotate-180 sm:text-[11px]">
            +91 97119 27358
          </span>
        </a>

        <div aria-hidden="true" className="h-px w-4 bg-white/20" />

        {/* Secondary Number */}
        <a
          aria-label="Call alternate number +918076565415"
          className="group flex flex-col items-center gap-1.5 rounded-xl px-0.5 py-1 transition-colors hover:text-gold"
          href="tel:+918076565415"
          title="Call +918076565415"
        >
          <span className="flex h-5 w-5 items-center justify-center rounded-full bg-white/10 text-cream/85 transition-transform group-hover:scale-110 group-hover:text-gold">
            <Phone size={11} />
          </span>
          <span className="font-mono text-[10px] font-medium tracking-wider text-cream/85 transition-colors group-hover:text-gold [writing-mode:vertical-rl] rotate-180 sm:text-[11px]">
            +918076565415
          </span>
        </a>
      </div>
    </aside>
  );
}
