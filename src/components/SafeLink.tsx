import { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { ArrowRight } from "lucide-react";
import Lightbox from "@/components/Lightbox";
import { MediaView } from "@/components/Media";
import Reveal from "@/components/Reveal";
import { cleanSafeLink, SAFE_LINK_DEFAULTS, SAFE_LINK_LANGUAGE, SAFE_LINK_MOTION, safeLinkCrop, type SafeLinkSettings } from "@/data/safeLink";
import type { MediaItem, Piece } from "@/data/types";
import { Link, useContentText, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { afterLoad } from "@/lib/idle";
import { frameSizes } from "@/lib/responsive";
import { HAS_SERVER } from "@/lib/site";

/*
 * The sections of the page of the signature chain (brief « The Safe Link » of Yoni, 2/12/2026; src/data/safeLink.ts): its real
 * photo beside its vision, The Language of Links (three chains of one family, each card leading to its page), A Signature in
 * Motion. Compact, in the reading type of the pieces, never an animation that shouts.
 */

/** The settings of the admin (the pieces of its cards, the photo of its home block): the defaults until the server answers. */
export function useSafeLinkSettings(): SafeLinkSettings {
  const [settings, setSettings] = useState<SafeLinkSettings>(SAFE_LINK_DEFAULTS);
  useEffect(() => {
    if (!HAS_SERVER) return undefined;
    let alive = true;
    const cancel = afterLoad(() => {
      fetch("/api/safe-link", { headers: { Accept: "application/json" } })
        .then((res) => (res.ok ? res.json() : null))
        .then((json: unknown) => {
          if (alive && json) setSettings(cleanSafeLink(json));
        })
        .catch(() => undefined);
    });
    return () => {
      alive = false;
      cancel();
    };
  }, []);
  return settings;
}

/** Its real photo on the left of « The Vision Behind the Creation » (« Main creation visual… on the left »): whole, to open large. */
export function VisionPhoto({ item, title }: { item: MediaItem; title: string }) {
  const { t } = useI18n();
  const [open, setOpen] = useState(false);
  return (
    <div className="min-w-0 lg:col-span-5">
      <div className="lg:sticky lg:top-28">
        <button type="button" data-vision-photo onClick={() => setOpen(true)} className="block w-full cursor-zoom-in" aria-label={t.gallery.open(item.alt ?? title)}>
          <span className="relative mx-auto block aspect-[2/3] max-h-[min(78svh,46rem)] overflow-hidden border border-white/10 bg-black">
            <MediaView item={item} alt={item.alt ?? title} fit="cover" sizes="(max-width: 1023px) 92vw, 38vw" frame={2 / 3} />
          </span>
        </button>
      </div>
      {open ? createPortal(<Lightbox items={[{ ...item, caption: undefined }]} index={0} onIndex={() => undefined} onClose={() => setOpen(false)} />, document.body) : null}
    </div>
  );
}

/** A card of The Language of Links: a real photo of the chain, its name in the family, the way to its page (none on its own page). */
function LinkCard({ name, item, piece, here }: { name: string; item: MediaItem | null; piece: Piece | undefined; here?: boolean }) {
  const { t } = useI18n();
  if (!item) return null;
  const body = (
    <>
      <span className="block aspect-[4/5] overflow-hidden border border-white/10 bg-black transition-colors duration-500 group-hover:border-rose-light/60">
        <MediaView item={item} alt={item.alt ?? name} fit="cover" sizes={"(max-width: 639px) 72vw, (max-width: 1023px) 40vw, " + frameSizes(1 / 3, 60)} frame={4 / 5} />
      </span>
      <span data-link-card-name className="title-caps mt-4 block text-lg leading-snug tracking-[0.08em] text-white">
        {name}
      </span>
      {here ? null : (
        <span data-cta className="btn-secondary mt-1 text-rose-light group-hover:text-white">
          {t.common.enterWorld} <ArrowRight className="size-3.5 rtl:-scale-x-100" aria-hidden="true" />
        </span>
      )}
    </>
  );
  return (
    <li data-link-card={piece?.slug ?? ""} className="w-[72vw] max-w-[20rem] shrink-0 snap-start sm:w-auto sm:max-w-none">
      {here || !piece ? (
        <div aria-current={here ? "page" : undefined} className="group block">
          {body}
        </div>
      ) : (
        <Link to={"/pieces/" + piece.slug} className="group block">
          {body}
        </Link>
      )}
    </li>
  );
}

/** THE LANGUAGE OF LINKS: three creations of one family, side by side (a row to slide on a phone). */
export function LanguageOfLinks({ piece }: { piece: Piece }) {
  const tc = useContentText();
  const cat = useCatalogue();
  const settings = useSafeLinkSettings();
  const of = (slug: string) => cat.pieces.find((p) => p.slug === slug);
  const flower = of(settings.flower);
  const butterfly = of(settings.butterfly);
  return (
    <section aria-labelledby="language-title" data-language-of-links data-piece-section="language" className="wrap border-t border-white/10 py-14 lg:py-20">
      <div className="max-w-2xl">
        <h2 id="language-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{tc(SAFE_LINK_LANGUAGE.title)}</h2>
        {SAFE_LINK_LANGUAGE.paragraphs.map((p) => (
          <p key={p} className="piece-text mt-5">
            {tc(p)}
          </p>
        ))}
        <p data-language-closing className="piece-lead mt-6">{tc(SAFE_LINK_LANGUAGE.closing)}</p>
      </div>
      <Reveal>
        <ul data-link-cards className="-mx-5 mt-10 flex snap-x snap-mandatory gap-4 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:mx-0 sm:grid sm:grid-cols-3 sm:gap-5 sm:overflow-visible sm:px-0 lg:gap-8">
          <LinkCard name={tc(SAFE_LINK_LANGUAGE.flower)} item={flower?.cover ?? null} piece={flower} />
          <LinkCard name={tc(SAFE_LINK_LANGUAGE.butterfly)} item={butterfly?.cover ?? null} piece={butterfly} />
          <LinkCard name={piece.title} item={safeLinkCrop("card") ? { ...safeLinkCrop("card")!, alt: tc(safeLinkCrop("card")!.alt!) } : null} piece={piece} here />
        </ul>
      </Reveal>
    </section>
  );
}

/** A SIGNATURE IN MOTION: the first chapter, and nothing that says later ones exist. */
export function SignatureInMotion() {
  const tc = useContentText();
  return (
    <section aria-labelledby="motion-title" data-signature-motion data-piece-section="motion" className="wrap border-t border-white/10 py-14 lg:py-20">
      <div className="max-w-2xl">
        <h2 id="motion-title" className="title-caps tracking-[0.12em] t-title [text-wrap:balance]">{tc(SAFE_LINK_MOTION.title)}</h2>
        {SAFE_LINK_MOTION.paragraphs.map((p) => (
          <p key={p} className="piece-text mt-5">
            {tc(p)}
          </p>
        ))}
        <p data-motion-closing className="piece-lead mt-8 border-t border-white/12 pt-6">{tc(SAFE_LINK_MOTION.closing)}</p>
      </div>
    </section>
  );
}
