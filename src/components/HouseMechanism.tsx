import type { CSSProperties } from "react";
import { Feature, HomeLoop, photoOf, useBlockText } from "@/components/HomeFeature";
import { MediaView } from "@/components/Media";
import { MECHANISM_PIECE } from "@/data/homeTexts";
import pages from "@/data/pages.generated.json" with { type: "json" };
import { cutoutSrc, cutoutSrcSet, fadeTop, resolveShowcase } from "@/data/showcase";
import type { MediaItem, Piece } from "@/data/types";
import { YONI } from "@/data/yoni2711";
import { YONI_MEDIA } from "@/data/yoniMedia";
import { Link, useContentText, useI18n } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { bigSizes } from "@/lib/responsive";

/*
 * « The Mechanism » (the Dragon Ball pendant, its sphere that turns, and the other mechanisms of the house). On the home page until
 * 10/12/2026; since then in The Atelier (Yoni, two video calls of 10/12/2026: « The Mechanism va dans l'Atelier »), as it was.
 */
/** The innovation: the Dragon Ball pendant and its Spirit Bomb that turns. */
const INNOVATION = MECHANISM_PIECE;

/** The other mechanisms of the house (Yoni's texts, word for word: its title and its sentence), after the Dragon Ball. */
type Mechanism = { piece: Piece; label?: string; text: string; photo?: MediaItem | null; loop?: { src: string; poster: string } };

/**
 * The other mechanisms (28/11/2026, Yoni: not only Dragon Ball): the ring of VfB Stuttgart whose top reveals the DFB-Pokal, the
 * ring of Inter Milan whose top becomes a pendant, the football that turns between the letters OKA, the signature MT that turns
 * at the heart of the cross of Malik Tillman, the centre of the clover of Eljero Elia under the finger. Each in a circle like the
 * sphere of the Dragon Ball, its title, its sentence; the card leads to its piece. A row on a computer; on a phone, side by side,
 * a gentle horizontal scroll.
 */
function OtherMechanisms() {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const find = (slug: string) => cat.pieces.find((p) => p.slug === slug);
  const VFB = "vfb-stuttgart-dfb-pokal-2025";
  const INTER = "campione-d-italia-2023-2024";
  const vfb = find(VFB);
  const inter = find(INTER);
  const oka = find("noah-okafor-oka-pendant");
  const cross = find("malik-tillman-cross-pendant");
  const clover = find("eljero-elia-clover-medallion");
  const spec = (slug: string, label: string) => YONI[slug]?.specs?.find(([l]) => l === label);
  const detail = (slug: string, title: string) => YONI[slug]?.details?.find(([l]) => l === title);
  const vfbSpec = spec(VFB, "HIDDEN MECHANISM");
  const interSpec = spec(INTER, "MECHANISM");
  const okaSpec = spec("noah-okafor-oka-pendant", "SPECIAL MECHANISM");
  const mt = detail("malik-tillman-cross-pendant", "02 · THE ROTATING MT SIGNATURE");
  const spin = YONI_MEDIA.tillmanSpin;
  const cloverLoop = (pages as { "clover-spin"?: { video: string; poster: string } })["clover-spin"];
  const list: (Mechanism | null)[] = [
    vfb && vfbSpec ? { piece: vfb, label: tc(vfbSpec[0]), text: tc(vfbSpec[1]), photo: photoOf(vfb, "p14") } : null,
    inter && interSpec ? { piece: inter, label: tc(interSpec[0]), text: tc(interSpec[1]), photo: photoOf(inter, "p05") } : null,
    oka && okaSpec ? { piece: oka, label: tc(okaSpec[0]), text: tc(okaSpec[1]), photo: photoOf(oka, "p03") } : null,
    // Its detail « 02 · The Rotating MT Signature »: its title without its number, its last sentence (the centre turns).
    cross && mt && spin ? { piece: cross, label: tc(mt[0]).replace(/^\s*\d+\s*·\s*/, ""), text: tc(mt[1]).split("\n").at(-1)!, loop: { src: spin.src, poster: spin.poster ?? "" } } : null,
    // Its own words (its page): the last sentence, the centre that turns under the finger.
    clover && cloverLoop ? { piece: clover, text: clover.story.trim().split(/(?<=[.!?。])\s+/).at(-1) ?? "", loop: { src: cloverLoop.video, poster: cloverLoop.poster } } : null,
  ];
  const cards = list.filter((m): m is Mechanism => m !== null && m.text !== "");
  if (cards.length === 0) return null;
  return (
    <ul data-mechanisms aria-label={t.feature.mechanism} className="-mx-5 mt-14 flex snap-x snap-mandatory gap-5 overflow-x-auto px-5 pb-2 [scrollbar-width:none] sm:-mx-8 sm:px-8 lg:mx-0 lg:mt-12 lg:grid lg:snap-none lg:grid-cols-5 lg:gap-6 lg:overflow-visible lg:px-0 lg:pb-0 [&::-webkit-scrollbar]:hidden">
      {cards.map((m) => (
        <li key={m.piece.slug} className="w-[68vw] max-w-[17rem] shrink-0 snap-center lg:w-auto lg:max-w-none">
          <Link to={"/pieces/" + m.piece.slug} data-mechanism={m.piece.slug} className="group flex h-full flex-col items-center text-center">
            {/* Its circle shows what the words say: hidden from screen readers (the words name the card). */}
            <span aria-hidden="true" className="relative block aspect-square w-32 overflow-hidden rounded-full border border-rose-light/40 bg-ink-soft shadow-[0_18px_50px_rgba(0,0,0,0.6)] lg:w-[7.5rem]">
              {m.loop ? (
                <HomeLoop src={m.loop.src} poster={m.loop.poster} label={m.piece.title} data={m.piece.slug} className="h-full w-full object-cover" />
              ) : m.photo ? (
                <MediaView item={{ ...m.photo, onBlack: false }} alt="" fit="cover" frame={1} sizes="9rem" className="transition-transform duration-700 group-hover:scale-[1.04]" />
              ) : null}
            </span>
            {m.label ? <span className="eyebrow mt-4 tracking-[0.2em]">{m.label}</span> : null}
            <span className={"title-caps text-base tracking-[0.06em] text-white [text-wrap:balance] " + (m.label ? "mt-1.5" : "mt-4")}>{m.piece.title}</span>
            <span className="mt-2 text-base leading-relaxed text-bone [text-wrap:pretty]">{m.text}</span>
          </Link>
        </li>
      ))}
    </ul>
  );
}

/**
 * The Mechanism (Yoni, 24/11/2026: "the immersive part is not for the home page" — its film stays on its own page): the Dragon
 * Ball pendant and, set on its corner, a circle where only its sphere turns, in a loop, silent, while it is on screen. Its name,
 * its short text, a sentence of Yoni, "Enter the World". (Yoni, 26/11/2026, understood on 27/11: the piece and the circle stay
 * where they are; what the circle shows goes up, its turning sphere in the middle.) Under it, since 28/11/2026, the other
 * mechanisms of the house.
 */
export default function Mechanism({ id = "innovation" }: { id?: string } = {}) {
  const { t } = useI18n();
  const tc = useContentText();
  const cat = useCatalogue();
  const textOf = useBlockText();
  const piece = cat.pieces.find((p) => p.slug === INNOVATION);
  const sphere = pages.sphere;
  if (!piece) return null;
  const view = resolveShowcase(piece.slug, piece.showcase).views[0];
  // « We therefore engineered the Spirit Bomb to rotate, transforming symbolism into movement. » (its story, word for word).
  const engineered = YONI[piece.slug]?.story.find((x) => /engineered the Spirit Bomb to rotate/.test(x));
  return (
    <Feature
      id={id}
      data="mechanism"
      side="end"
      bare
      attrs={{ "data-home-innovation": "" }}
      title={t.feature.mechanism}
      name={piece.title}
      block="mechanism"
      text={textOf("mechanism", piece)}
      more={engineered ? [tc(engineered)] : []}
      links={[{ to: "/pieces/" + piece.slug, label: t.common.enterWorld, attrs: { "data-innovation-link": "" } }]}
      after={<OtherMechanisms />}
      visual={
        // The frame of the piece (4:5) at the top; under its corner, the room of the circle: the circle is 36 % of the width
        // and the piece ends at 95 % of its frame (its cut-out keeps a margin), so 25:39 lets it end just above the circle.
        // (28/11/2026) On a computer smaller when the screen is low, so that the section with the other mechanisms under it
        // stays one screen high.
        <div data-innovation-visual className="relative mx-auto aspect-[4/5] w-full max-w-[24rem] lg:max-w-[min(21rem,calc((100svh-34rem)*0.8))]">
          {/* The piece whole in its frame (28/11/2026, Yoni: never hanging from the top any more): its chain melts above the bail. */}
          <Link to={"/pieces/" + piece.slug} tabIndex={-1} aria-hidden="true" data-innovation-frame className="absolute inset-0 block">
            {view ? (
              <span data-fade-top={fadeTop(piece.slug, view) ? "" : undefined} style={fadeTop(piece.slug, view) ? ({ "--fade": fadeTop(piece.slug, view) * 100 + "%", "--r": view.width / view.height } as CSSProperties) : undefined} className="block h-full w-full">
                <img src={cutoutSrc(piece.slug, view, view.widths[1] ?? view.widths[0]!)} srcSet={cutoutSrcSet(piece.slug, view)} sizes={bigSizes("(max-width: 1023px) 80vw, 24rem")} alt={piece.title} width={view.width} height={view.height} loading="lazy" decoding="async" draggable={false} data-innovation-photo className="h-full w-full object-contain" />
              </span>
            ) : (
              <MediaView item={piece.cover} alt={piece.title} fit="contain" sizes="(max-width: 1023px) 80vw, 24rem" />
            )}
          </Link>
          {/* Its sphere that turns, in a circle set on the corner of the piece, where it always was (back there on 27/11/2026: Yoni
              wanted only what the circle shows moved). Inside it, the film goes up: its turning sphere in the middle, whole, filling it,
              no black band at the top (the sphere is at 60 % of the height of its square: drawn 1.25 times from there, 9.5 % higher). */}
          <div data-innovation-loupe className="absolute -end-2 bottom-0 w-[36%] max-w-40 sm:-end-6">
            <div className="relative aspect-square overflow-hidden rounded-full border border-rose-light/40 bg-ink-soft shadow-[0_18px_50px_rgba(0,0,0,0.6)]">
              <HomeLoop src={sphere.video} poster={sphere.poster} label={t.home.innovation.film} data="sphere" attrs={{ "data-sphere-film": "" }} className="sphere-film h-full w-full origin-[50%_60%] -translate-y-[9.5%] scale-[1.25] object-cover" />
            </div>
          </div>
        </div>
      }
    />
  );
}

