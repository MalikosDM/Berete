import { homedir } from "node:os";
import { join } from "node:path";

/**
 * Where the checks put their screenshots on the Mac of Malik (never in Git): one folder per day and subject,
 * ~/Site Yoni/05 Vérifications du site/Captures de Claude Code/AAAA-MM-JJ - sujet/ (BERETE_CAPTURES: another root).
 */
export const CAPTURES = process.env.BERETE_CAPTURES ?? join(homedir(), "Site Yoni", "05 Vérifications du site", "Captures de Claude Code");

/** The folder of today for a subject, then its subfolders: capturesDir("espace client", "tests"). */
export function capturesDir(subject: string, ...parts: string[]): string {
  const day = new Date().toLocaleDateString("sv-SE"); // AAAA-MM-JJ, the day of the Mac
  return join(CAPTURES, `${day} - ${subject}`, ...parts);
}
