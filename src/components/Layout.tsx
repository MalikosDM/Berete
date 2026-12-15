import { useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router";

import BrandMark from "@/components/BrandMark";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import SmoothScroll from "@/components/SmoothScroll";
import BrandIcon from "@/components/BrandIcon";
import Preloader from "@/components/Preloader";
import { prefetchOnIntent } from "@/lib/prefetch";
import { Link, LocaleSync, useI18n } from "@/i18n";
import { waLink } from "@/lib/site";
import { useWhatsAppMessage } from "@/lib/whatsapp";

export default function Layout() {
  const { t } = useI18n();
  // The photo of a piece starts loading as the visitor heads for its link (src/lib/prefetch.ts).
  useEffect(() => prefetchOnIntent(), []);
  const waMessage = useWhatsAppMessage();
  const [showBar, setShowBar] = useState(false);
  // The client space (/vip…) has its own bar at the foot of a phone (the tabs of a commission) and its own WhatsApp.
  const inSpace = /(^|\/)vip(\/|$)/.test(useLocation().pathname);

  useEffect(() => {
    const onScroll = () => setShowBar(window.scrollY > 120);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    // Isolated: the watermark BERETE (z-index -1) is drawn over its black and under all its content.
    <div className={"relative isolate min-h-svh bg-ink text-white md:pb-0 " + (inSpace ? "" : "pb-[calc(76px+env(safe-area-inset-bottom))]")}>
      <a
        href="#main"
        className="sr-only focus:not-sr-only focus:fixed focus:start-4 focus:top-4 focus:z-[100] focus:bg-white focus:px-5 focus:py-3 focus:text-ink"
      >
        {t.site.skip}
      </a>
      <LocaleSync />
      <Preloader />
      <SmoothScroll />
      <BrandMark />
      <Navbar />
      <main id="main" className="relative">
        <Outlet />
      </main>
      {/* The client space reads like an app (16/12/2026): its thin line at the top, no large footer of the site under it. */}
      {inSpace ? null : <Footer />}

      {/* Mobile: always-visible conversion bar */}
      {inSpace ? null : (
      <div
        data-mobile-bar
        className={
          "fixed inset-x-0 bottom-0 z-50 border-t border-white/15 bg-ink/95 px-3 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur-md transition-transform duration-300 md:hidden " +
          (showBar ? "visible translate-y-0" : "invisible translate-y-full")
        }
      >
        {/* WhatsApp as wide as its name; the invitation to create takes the rest (its words are long: one or two lines). */}
        <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-3">
          <a
            href={waLink(waMessage)}
            target="_blank"
            rel="noreferrer"
            data-cta
            data-wa-button
            className="flex min-h-[52px] items-center justify-center gap-2 px-4 text-base font-semibold text-rose-light"
          >
            <BrandIcon name="whatsapp" className="size-5 shrink-0" />
            {t.common.whatsapp}
          </a>
          <Link
            to="/contact"
            data-cta
            className="btn-primary !min-h-[52px] !px-3 !py-1 !text-base !leading-tight !tracking-[0.08em]"
          >
            {t.common.startPiece}
          </Link>
        </div>
      </div>
      )}
    </div>
  );
}
