import { useEffect, useState } from "react";
import { useLocation } from "react-router";
import { ArrowRight, ChevronDown, Menu, X } from "lucide-react";
import BrandIcon from "@/components/BrandIcon";
import { LanguageLinks, LanguageMenu } from "@/components/LanguageMenu";
import Logo from "@/components/Logo";
import { collectionPath, subcategoriesOf, visibleCollections } from "@/data/collections";
import { collectionWords, Link, NavLink, stripLocale, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { waLink } from "@/lib/site";
import { getLenis } from "@/lib/gsap";
import { useWhatsAppMessage } from "@/lib/whatsapp";
import { useAtelierPublic } from "@/lib/atelierPublic";

/** sub: a sub-category, under its collection (Jesus Pieces under Pendants). */
type NavLinkItem = { label: string; to: string; sub?: boolean };

function linkClass({ isActive }: { isActive: boolean }): string {
  return [
    // Never on two lines: the row of the menu has the whole width under the name of the house (from 900 px on a computer).
    // From 900 to 1280 px (a narrow window of a laptop) the letters are a little smaller and tighter, so every language fits.
    // (24/11/2026: a notch heavier and a franker ivory, read at once on a laptop; the same sizes and spaces.)
    "relative inline-flex min-h-10 items-center whitespace-nowrap text-[0.75rem] font-medium uppercase tracking-[0.06em] transition-colors xl:tracking-[0.12em] roomy:tracking-[0.18em]",
    "after:absolute after:inset-x-0 after:bottom-1.5 after:h-px after:origin-left rtl:after:origin-right after:bg-rose-light after:transition-transform after:duration-500",
    isActive ? "text-rose-light after:scale-x-100" : "text-bone hover:text-rose-light after:scale-x-0 hover:after:scale-x-100",
  ].join(" ");
}

export default function Navbar() {
  const { t } = useI18n();
  const atelier = useAtelierPublic();
  const clientAccess = atelier.server && atelier.clientAccess;
  const waMessage = useWhatsAppMessage();
  const cat = useCatalogue();
  const CREATION_LINKS: NavLinkItem[] = [
    { label: t.common.allCreations, to: "/creations" },
    ...visibleCollections(cat).flatMap(({ collection }) => [
      { label: collectionWords(t, collection.slug, collection).name, to: collectionPath(collection) },
      ...subcategoriesOf(cat, collection.type).map((s) => ({ label: collectionWords(t, s.slug, s).name, to: collectionPath(s), sub: true })),
    ]),
  ];
  const MAIN_LINKS: NavLinkItem[] = [
    { label: t.nav.atelier, to: "/atelier" },
    { label: t.nav.boxes, to: "/boxes" },
    { label: t.nav.process, to: "/process" },
    { label: t.nav.players, to: "/players" },
    { label: t.nav.about, to: "/about" },
    { label: t.nav.press, to: "/press" },
  ];
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);
  const location = useLocation();

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 40);
    const id = window.requestAnimationFrame(onScroll);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      window.cancelAnimationFrame(id);
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  // A new page closes the menu.
  const here = location.pathname + location.search;
  const [menuPage, setMenuPage] = useState(here);
  if (menuPage !== here) {
    setMenuPage(here);
    setOpen(false);
  }

  useEffect(() => {
    const lenis = getLenis();
    if (open) {
      lenis?.stop();
      document.body.style.overflow = "hidden";
    } else {
      lenis?.start();
      document.body.style.overflow = "";
    }
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  const creationsActive = stripLocale(location.pathname).startsWith("/creations");
  // The client space (/vip…, 16/12/2026): one thin line only, the monogram and the name of the house, then the bell, the security
  // of his access and signing out (put there by the space: data-space-actions) and the menu, which holds the whole site.
  const space = /^\/vip(\/|$)/.test(stripLocale(location.pathname));
  const menuButton = (
    <button
      type="button"
      onClick={() => setOpen((v) => !v)}
      aria-expanded={open}
      aria-controls="mobile-menu"
      aria-label={open ? t.nav.closeMenu : t.nav.openMenu}
      className={space ? "inline-flex size-11 items-center justify-center text-white" : "inline-flex size-12 items-center justify-center text-white desk:hidden"}
      data-menu-button
    >
      {open ? <X className="size-6" aria-hidden="true" /> : <Menu className="size-6" aria-hidden="true" />}
    </button>
  );

  return (
    <header
      className={[
        "fixed inset-x-0 top-0 z-50 border-b transition-[border-color] duration-500",
        scrolled || open || space ? "border-white/10" : "border-transparent",
      ].join(" ")}
      data-site-header={space ? "space" : "site"}
    >
      {/* The frosted background sits in its own layer: a blur on the header itself would make it the frame of the
          mobile menu (position: fixed), which would then open with no height. */}
      {/* Opaque black from the top of every page (Yoni, 24/11/2026): the header never lies over a photo. */}
      <div aria-hidden="true" className="absolute inset-0 -z-10 bg-ink" />
      {/* The mark of the house alone at the start, 1.6 times larger (Yoni, 15/12/2026: « enlève le Berete Jewellers ici et agrandis
          le logo »: the small BERETE JEWELLERS under it could not be read), and the name of the house, much larger, in
          the middle of the bar, always in view while the page scrolls (Yoni, 23/11/2026: computer and iPhone); then the
          language, WhatsApp and, on a phone or a tablet, the menu button. */}
      {/* The name of the house sits exactly in the middle of the width of the page (Yoni, 24/11/2026: it was off centre, set
          between the logo and the buttons, which are not as wide), smaller; the logo at the start, the buttons at the end. */}
      {space ? (
        <div className="relative mx-auto flex h-14 max-w-frame items-center justify-between gap-2 px-4 sm:px-8 lg:px-12" data-space-header>
          {/* The monogram alone at the start, as on the whole site (Yoni, 16/12/2026), the bar no higher; the name of the house in
              the middle where the bar has room for it (from a tablet), never against the buttons of the space. */}
          <Link to="/" data-brand className="relative z-10 flex min-h-11 shrink-0 items-center" aria-label={t.site.homeLabel}>
            <Logo variant="mark" className="h-[2.65rem] w-[3.6rem] shrink-0 desk:h-[3.1rem] desk:w-[4.2rem]" />
          </Link>
          <Link to="/" data-wordmark tabIndex={-1} aria-hidden="true" className="absolute top-1/2 left-1/2 hidden min-h-10 w-[9.5rem] -translate-x-1/2 -translate-y-1/2 items-center justify-center md:flex desk:w-[12.5rem]">
            <Logo variant="wordmark" position="center" className="aspect-[10.152] w-full" />
          </Link>
          <div className="relative z-10 flex shrink-0 items-center">
            <div className="flex items-center" data-space-actions />
            {menuButton}
          </div>
        </div>
      ) : (
      <div className="relative mx-auto flex h-16 max-w-frame items-center justify-between gap-3 px-5 sm:gap-4 sm:px-8 desk:h-15 lg:px-12">
        <Link to="/" data-brand className="group relative z-10 flex min-h-12 items-center" aria-label={t.site.homeLabel}>
          <Logo variant="mark" className="h-[2.65rem] w-[3.6rem] shrink-0 desk:h-[3.1rem] desk:w-[4.2rem]" />
        </Link>
        <Link to="/" data-wordmark tabIndex={-1} aria-hidden="true" className="absolute top-1/2 left-1/2 flex min-h-10 w-[min(9.5rem,42vw)] -translate-x-1/2 -translate-y-1/2 items-center justify-center desk:w-[12.5rem]">
          <Logo variant="wordmark" position="center" className="aspect-[10.152] w-full" />
        </Link>

        <div className="relative z-10 flex items-center gap-2 sm:gap-3">
          {/* « Client Access » (Yoni, 27/11/2026): discreet, the way to The Private Atelier (with the server, its switch on). */}
          {clientAccess ? (
            <Link to="/vip" data-client-access className="hidden min-h-10 items-center px-1 text-[0.6875rem] font-medium uppercase tracking-[0.2em] text-mist transition-colors hover:text-rose-light lg:inline-flex">
              {t.privateAtelier.nav}
            </Link>
          ) : null}
          <LanguageMenu className="hidden md:block" />
          <a
            href={waLink(waMessage)}
            target="_blank"
            rel="noreferrer"
            aria-label={t.common.whatsapp}
            data-wa-header
            className="hidden size-10 items-center justify-center rounded-full border border-rose-light/80 text-rose-light transition-colors hover:bg-rose-light/10 md:inline-flex"
          >
            <BrandIcon name="whatsapp" className="size-4" />
          </a>
          <Link
            to="/contact"
            data-cta
            className="hidden min-h-10 items-center gap-2 whitespace-nowrap bg-[linear-gradient(135deg,var(--champagne-light)_0%,var(--champagne)_45%,var(--champagne-deep)_100%)] px-4 text-[0.75rem] font-semibold uppercase tracking-[0.16em] text-ink transition-[filter] hover:brightness-110 roomy:inline-flex"
          >
            {t.common.startPiece}
          </Link>
          {menuButton}
        </div>
      </div>
      )}

      {/* The whole menu on every computer (Yoni, 23/11/2026: a laptop under Safari at a middle width showed the menu button):
          its own row under the name of the house, so the long names (The Berete Circle, The Bespoke Journey…) always fit. */}
      {space ? null : (
      <nav aria-label={t.nav.main} data-desktop-nav className="mx-auto hidden h-10 max-w-frame items-center justify-center gap-x-3 px-4 desk:flex xl:gap-x-5 xl:px-8 roomy:gap-x-8 wide:gap-x-10">
        <div className="group relative">
          <NavLink
            to="/creations"
            className={() => linkClass({ isActive: creationsActive }) + " gap-1.5"}
            aria-haspopup="true"
          >
            {t.nav.creations}
            <ChevronDown className="size-3.5 transition-transform duration-300 group-hover:rotate-180 group-focus-within:rotate-180" aria-hidden="true" />
          </NavLink>
          <div data-creations-menu className="invisible absolute start-1/2 top-full w-64 -translate-x-1/2 translate-y-2 pt-2 opacity-0 transition-all duration-300 group-hover:visible group-hover:translate-y-0 group-hover:opacity-100 group-focus-within:visible group-focus-within:translate-y-0 group-focus-within:opacity-100 rtl:translate-x-1/2">
            <ul className="border border-white/12 bg-ink/95 px-2 py-3 backdrop-blur-xl">
              {CREATION_LINKS.map((item) => (
                <li key={item.to}>
                  <Link
                    to={item.to}
                    data-nav-sub={item.sub ? "" : undefined}
                    className={"flex items-center justify-between font-medium uppercase transition-colors hover:text-rose-light focus-visible:text-rose-light " + (item.sub ? "min-h-8 ps-8 pe-3 text-[0.75rem] tracking-[0.14em] text-mist" : "mt-1 min-h-10 px-3 text-[0.75rem] tracking-[0.18em] text-bone first:mt-0")}
                  >
                    <span className="flex items-center gap-2.5">
                      {item.sub ? <span aria-hidden="true" className="bg-rose-gold h-px w-3" /> : null}
                      {item.label}
                    </span>
                    {item.sub ? null : <ArrowRight className="size-3.5 opacity-60 rtl:-scale-x-100" aria-hidden="true" />}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
        {MAIN_LINKS.map((item) => (
          <NavLink key={item.to} to={item.to} className={linkClass}>
            {item.label}
          </NavLink>
        ))}
      </nav>
      )}

      <div
        id="mobile-menu"
        data-lenis-prevent
        className={[
          "fixed inset-x-0 bottom-0 overflow-y-auto bg-ink transition-[opacity,visibility] duration-500 " + (space ? "top-14" : "top-16 desk:hidden"),
          open ? "visible opacity-100" : "invisible opacity-0",
        ].join(" ")}
      >
        <nav aria-label={t.nav.mobile} className="flex min-h-full flex-col px-6 pt-8 pb-36 sm:px-10">
          <p className="eyebrow mb-3">{t.nav.creations}</p>
          <ul className="mb-8 border-s border-rose-deep ps-5">
            {CREATION_LINKS.map((item) => (
              <li key={item.to}>
                <Link to={item.to} data-nav-sub={item.sub ? "" : undefined} className={"flex min-h-12 items-center gap-2.5 text-lg hover:text-rose-light " + (item.sub ? "ps-5 text-bone" : "text-white")}>
                  {item.sub ? <span aria-hidden="true" className="bg-rose-gold h-px w-3" /> : null}
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
          <ul className="space-y-1">
            {MAIN_LINKS.map((item, i) => (
              <li key={item.to}>
                <NavLink
                  to={item.to}
                  className={({ isActive }) =>
                    "flex min-h-12 items-baseline gap-4 font-display text-2xl font-light uppercase tracking-[0.12em] sm:text-3xl " +
                    (isActive ? "text-rose-light" : "text-white hover:text-rose-light")
                  }
                >
                  <span className="text-rose-gold font-sans text-sm font-medium tracking-[0.2em]">
                    {String(i + 1).padStart(2, "0")}
                  </span>
                  {item.label}
                </NavLink>
              </li>
            ))}
          </ul>
          {clientAccess ? (
            <Link to="/vip" data-client-access-mobile className="mt-6 inline-flex min-h-12 items-center text-base font-medium uppercase tracking-[0.16em] text-bone hover:text-rose-light">
              {t.privateAtelier.nav}
            </Link>
          ) : null}
          <div className="rule-rose my-10" />
          <p className="eyebrow mb-2">{t.language.label}</p>
          <LanguageLinks />
          <p className="mt-8 text-base text-mist">{t.site.baseLine}</p>
        </nav>
      </div>
    </header>
  );
}
