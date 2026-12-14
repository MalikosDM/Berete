import { ChevronRight } from "lucide-react";
import PieceThumb from "@/components/PieceThumb";
import type { Piece } from "@/data/types";
import { SIGNATURE_PIECES } from "@/data/pieces";
import { Link, useI18n, useMadeFor } from "@/i18n";
import { useCatalogue } from "@/lib/catalogue";
import { KeepCase, keepDot } from "@/lib/pieceName";
import "@/styles/creations-1412.css";

/**
 * The gallery of The Creations as the archive of a house of high jewellery (14/12/2026, Yoni: his render 23.03.37 and his brief
 * « The Creations »; a layout and an atmosphere, never his images: only our photos and our names). Four cards on a row on a computer,
 * two on a tablet, one or two on a phone (src/styles/creations-1412.css). Each card: our photo of the piece on a very dark image area
 * lit softly from above (the jewel always the same share of it, whole: src/components/PieceThumb.tsx), an almost invisible border,
 * its name in the serif of the house, a short line under it only from our data (its type, and for whom or « A Berete Signature »),
 * a small rule of rose gold, a small « Enter the World ». The whole card opens its universe; no large button. The image area keeps
 * its shape before its photo arrives (no shift); the photos load as they come near.
 */
/** The name on its card: never broken before its « · », nor inside a word with a hyphen (« DFB-Pokal »). */
const whole = (text: string) =>
  keepDot(text)
    .split(/(\S+-\S+)/)
    .map((part, i) => (/\S+-\S+/.test(part) ? <span key={i} className="whitespace-nowrap">{part}</span> : part));

export default function ArchiveGrid({ pieces }: { pieces: Piece[] }) {
  const { t } = useI18n();
  const cat = useCatalogue();
  const madeFor = useMadeFor();
  return (
    <ul data-creations-grid data-card-row data-archive-grid className="archive-grid">
      {pieces.map((p, i) => {
        const line = lineOf(p, madeFor(cat, p), t);
        return (
          <li key={p.slug} className="flex">
            <Link to={"/pieces/" + p.slug} data-piece-card={p.slug} data-card data-archive-card className="archive-card group">
              <span data-thumb-frame className="archive-image">
                <span aria-hidden="true" className="archive-light" />
                <span className="archive-thumb">
                  <PieceThumb piece={p} frame={1} plain eager={i < 4} priority={i === 0} sizes="(max-width: 479px) 84vw, (max-width: 1023px) 46vw, 22vw" />
                </span>
              </span>
              <span className="archive-body">
                <span data-card-title data-piece-name className="archive-name title-caps">
                  <KeepCase title={p.title}>{whole}</KeepCase>
                </span>
                {line ? (
                  <span data-card-line className="archive-line">
                    {line}
                  </span>
                ) : null}
                <span aria-hidden="true" data-archive-rule className="archive-rule" />
                <span data-enter-world className="archive-enter">
                  {t.common.enterWorld}
                  <ChevronRight className="archive-chevron rtl:-scale-x-100" aria-hidden="true" />
                </span>
              </span>
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

/**
 * The line under the name, only from what the site already says of the piece: its type, then « · » and for whom it was made (or
 * « A Berete Signature »); a piece for a private collector: its type alone. Nothing written for the gallery.
 */
function lineOf(piece: Piece, who: string, t: ReturnType<typeof useI18n>["t"]): string {
  const type = t.types[piece.type] ?? "";
  const named = who !== t.common.privateCollector;
  const mention = SIGNATURE_PIECES.includes(piece.slug) ? t.common.signature : named ? t.common.madeFor(who, piece.type) : "";
  return [type, mention].filter(Boolean).join(" · ");
}
