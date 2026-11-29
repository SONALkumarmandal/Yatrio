import { Compass } from "lucide-react";
import { Link } from "react-router-dom";
import { SarcasticButton } from "../components/ui/SarcasticButton";

export function NotFoundPage() {
  return (
    <div className="flex min-h-[65vh] flex-col items-center justify-center px-5 text-center">
      <div className="relative mb-2">
        <Compass className="text-teal/40" size={46} />
        <span className="absolute -bottom-1 -right-1 flex h-5 w-5 items-center justify-center rounded-full bg-gold text-deep text-[10px] font-bold shadow-xs">
          404
        </span>
      </div>
      <h1 className="mt-3 font-display text-3xl font-semibold text-teal sm:text-4xl">
        Congratulations, you took a scenic wrong turn! 🌲
      </h1>
      <p className="mt-2 max-w-md text-sm leading-6 text-muted">
        Like all true explorers, you wandered off the map. Don’t panic — the best yatras begin when you lose your way.
      </p>
      <div className="mt-6 flex flex-wrap items-center justify-center gap-3">
        <SarcasticButton
          as={Link}
          className="button-teal px-5 py-2.5 text-xs font-semibold"
          defaultText="Take me back to safety 🏠"
          roasts={[
            "Are you sure? It's peaceful here 🌲",
            "Real journeys start from getting lost 🧭",
            "One more hover & we book your flight ✈️",
            "Okay fine, heading back home! 🏠",
          ]}
          to="/"
        />
        <SarcasticButton
          as={Link}
          className="button-gold px-5 py-2.5 text-xs font-semibold"
          defaultText="Explore Real Destinations ✨"
          roasts={[
            "Mountains over error pages 🏔️",
            "Goa is better than 404 screens 🏖️",
            "Let's find a quiet backwater 🛶",
          ]}
          to="/destinations"
        />
      </div>
    </div>
  );
}
