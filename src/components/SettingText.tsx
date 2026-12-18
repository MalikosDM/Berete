import { Fragment, type ReactNode } from "react";
import { settingBySlug, settingHref, settingMatches, speaksOfSettings, type Setting } from "@/data/artOfSetting";
import { Link } from "@/i18n";

/*
 * The names of the setting techniques in the texts of a piece, each a way to its own page in The Atelier (Yoni, Y copie 31,
 * 07/12/2026: « Clicking a setting name inside a creation must open that exact setting in the Atelier », in Composition &
 * Craftsmanship and in The Art of Detail). « Phantom Setting », « Phantom-set » anywhere; a name alone (« Pavé, channel, bezel and
 * reverse settings ») only on a line that speaks of settings, or in the row of its techniques (`label`).
 */
export default function SettingText({ text, label = "", href = settingHref }: { text: string; label?: string; href?: (s: Setting) => string }): ReactNode {
  const lines = text.split("\n");
  if (!lines.some((line) => settingMatches(line, speaksOfSettings(label, line)).length > 0)) return text;
  return lines.map((line, i) => {
    const found = settingMatches(line, speaksOfSettings(label, line));
    const parts: ReactNode[] = [];
    let at = 0;
    for (const m of found) {
      const setting = settingBySlug(m.slug);
      if (!setting) continue;
      parts.push(line.slice(at, m.start));
      parts.push(
        <Link key={m.start} to={href(setting)} data-setting-link={setting.slug} className="underline decoration-rose-light/55 decoration-1 underline-offset-[0.22em] transition-colors hover:text-rose-light hover:decoration-rose-light">
          {line.slice(m.start, m.end)}
        </Link>,
      );
      at = m.end;
    }
    parts.push(line.slice(at));
    return (
      <Fragment key={i}>
        {i > 0 ? "\n" : null}
        {parts}
      </Fragment>
    );
  });
}
