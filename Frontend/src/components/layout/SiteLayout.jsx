import { useLocation } from "react-router-dom";
import { Header } from "./Header";
import { Footer } from "./Footer";
import { WhatsAppConcierge } from "../common/WhatsAppConcierge";
import { FloatingContactRail } from "../common/FloatingContactRail";
import { PlaneCursor } from "../common/PlaneCursor";

export function SiteLayout({ children }) {
  const { pathname } = useLocation();
  const isAdminRoute = pathname.startsWith("/admin");

  if (isAdminRoute) {
    return (
      <div className="min-h-screen bg-[#f6f4ef] text-ink antialiased">
        {children}
      </div>
    );
  }

  return (
    <div className="site-shell flex flex-col overflow-x-clip bg-cream text-ink antialiased">
      <PlaneCursor />
      <Header />
      <main className="flex-1">{children}</main>
      <Footer />
      <FloatingContactRail />
      <WhatsAppConcierge />
    </div>
  );
}
