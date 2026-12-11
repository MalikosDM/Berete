import type { ReactNode } from "react";

/**
 * Never a long dash « — » in a name (Yoni, 10/12/2026: « horrible »). A name in two parts is written with the middle dot of the
 * house: « Losene Keita · Black Panther », « N°14 · Astralis », « SKP · The Butterfly Effect ». On one line (cards, menus,
 * lists, the tab, a shared link) it reads as written; in a big title (the opening of a piece) it is set on two lines, its first
 * part smaller above (`TitleLines`). A numbered heading, « 01 · THE SCULPTURAL LINK » or « 2020 · A beginning out of time »,
 * shows its number on its own small line above the title (`Numbered`).
 */
export const NAME_SEP = " · ";

/**
 * The names of pieces written with capitals on purpose: « AngeL Pendant » (Yoni, 27/11/2026: the A and the L in capitals, the L of
 * his daughter). Where the names are drawn in capitals, their words after « · » keep their own case: « DENIZ UNDAV · AngeL Pendant ».
 */
const OWN_CASE = /\bAngeL\b/;

export function hasOwnCase(title: string): boolean {
  return OWN_CASE.test(title);
}

/** The two parts of a name: « Losene Keita · Black Panther » → ["Losene Keita", "Black Panther"]; one part → null. */
export function nameParts(title: string): [string, string] | null {
  const i = title.indexOf(NAME_SEP);
  return i < 0 ? null : [title.slice(0, i), title.slice(i + NAME_SEP.length)];
}

/** A name that wraps never starts its second line with « · » (« Bosnia and Herzegovina · World Cup 2026 Ring »): the dot stays with the word before it. */
export const keepDot = (text: string): string => text.replace(/ · /g, "\u00a0· ");

export function KeepCase({ title, children }: { title: string; children?: (text: string) => ReactNode }) {
  const draw = children ?? ((text: string) => text);
  if (!hasOwnCase(title)) return <>{draw(title)}</>;
  const parts = nameParts(title);
  if (!parts) return <span data-own-case className="normal-case">{draw(title)}</span>;
  return (
    <>
      {/* The name of the one it was made for in capitals, even in a universe whose letters are small capitals (Marcellus SC). */}
      <span className="uppercase">{draw(parts[0] + NAME_SEP)}</span>
      <span data-own-case className="normal-case">{draw(parts[1])}</span>
    </>
  );
}

/**
 * A name in a big title: its first part on a small line above (« LOSENE KEITA »), then the name of the piece (« BLACK PANTHER »).
 * The space between the two lines keeps the words apart for a screen reader and when the title is copied.
 */
export function TitleLines({ title, children }: { title: string; children?: (text: string) => ReactNode }) {
  const parts = nameParts(title);
  if (!parts) return <KeepCase title={title}>{children}</KeepCase>;
  const draw = children ?? ((text: string) => text);
  return (
    <>
      <span data-title-lead className="mb-[0.35em] block text-[0.52em] leading-[1.3] tracking-[0.2em] text-bone">
        {hasOwnCase(parts[0]) ? <KeepCase title={parts[0]}>{children}</KeepCase> : draw(parts[0])}
      </span>{" "}
      <span data-title-main className="block">
        <KeepCase title={parts[1]}>{children}</KeepCase>
      </span>
    </>
  );
}

/** « 01 · THE SCULPTURAL LINK », « 2020 · A beginning out of time », « 01 · The Identity »: number, then title. */
const NUMBERED = /^(\d{1,4})\s·\s([\s\S]+)$/;

export function numberedParts(title: string): [string, string] | null {
  const m = NUMBERED.exec(title);
  return m ? [m[1]!, m[2]!] : null;
}

/** A numbered heading: its number on its own small line above the title. */
export function Numbered({ title, className = "" }: { title: string; className?: string }) {
  const parts = numberedParts(title);
  if (!parts) return <>{title}</>;
  return (
    <>
      <span data-title-number className={"mb-1.5 block text-[0.95em] tracking-[0.2em] text-rose-light [font-variant-numeric:lining-nums] " + className}>
        {parts[0]}
      </span>{" "}
      <span className="block">{parts[1]}</span>
    </>
  );
}
