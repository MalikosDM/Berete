import type { HTMLAttributes, ReactNode } from "react";
import { useScrollRow } from "@/lib/scrollRow";
import "@/styles/space-1612.css";

/**
 * A row of tabs or links that scrolls sideways when it is wider than its place, with a fade on the side where there is more
 * (src/lib/scrollRow.ts), its active item kept in view; on a wider screen its className may let it pass to the line (sm:flex-wrap).
 * The tabs of the admin (16/12/2026: « Textes de l'accu… », « Actior » were cut).
 */
export default function ScrollRow({ active, activeKey, children, ...rest }: { active?: string; activeKey?: unknown; children: ReactNode } & HTMLAttributes<HTMLDivElement>) {
  const ref = useScrollRow<HTMLDivElement>(active, activeKey);
  return (
    <div ref={ref} {...rest}>
      {children}
    </div>
  );
}
