/*
 * The private access of the site under construction, from the Terminal (deploy/vps.sh: npm run vps -- access …), run in
 * the container of the site:
 *   set      the new password, read from the standard input (never on a command line); the site stays under construction
 *   off      opens the site to everyone          on   puts it back under construction
 *   status   one line: the state of the site
 *   testpass [minutes]   a short pass for the checks of the site (the cookie bj_test, 90 minutes by default, 4 hours at most),
 *            printed on the standard output only; the password is never touched (server/access-state.ts, mintTestPass)
 *   adminpass [minutes]  a short session of the admin for the checks of the live site (2 hours at most), printed on the
 *            standard output only; the password of the admin is never shown (server/admin-token.ts)
 * The site in service sees the change within a few seconds (server/access-state.ts reads the base again).
 */
import { accessState, loadAccess, MIN_PASSWORD, mintTestPass, setConstruction, setPassword } from "./access-state.js";
import { mintAdminPass } from "./admin-token.js";
import { prisma } from "./db.js";
import { loadSecret } from "./secret.js";

const command = process.argv[2] ?? "status";

async function input(): Promise<string> {
  let text = "";
  for await (const chunk of process.stdin) text += String(chunk);
  return text.split(/\r?\n/)[0] ?? "";
}

let code = 0;
if (command === "adminpass") {
  // Nothing written: the token alone, for the one who runs the command in the container (he holds the server already).
  await loadSecret();
  const token = mintAdminPass(Number(process.argv[3] ?? 60) || 60);
  if (!token) {
    console.error("ADMIN_PASSWORD absent : pas d'admin sur ce serveur.");
    process.exit(1);
  }
  process.stdout.write(token + "\n");
  await prisma.$disconnect();
  process.exit(0);
}
if (command === "testpass") {
  // Nothing written: the pass alone (signed with the secret of the server), for the one who runs the command in the container.
  await loadSecret();
  process.stdout.write(mintTestPass(Number(process.argv[3] ?? 90) || 90) + "\n");
  await prisma.$disconnect();
  process.exit(0);
}
try {
  await loadAccess();
  if (command === "set") {
    const password = await input();
    if (password.trim().length < MIN_PASSWORD) {
      console.log("Le mot de passe doit avoir au moins " + MIN_PASSWORD + " caractères : rien n'a changé.");
      code = 1;
    } else {
      await setPassword(password);
      await setConstruction(true);
      console.log("Mot de passe d'accès privé enregistré (les appareils déjà entrés devront le retaper).");
    }
  } else if (command === "off") {
    await setConstruction(false);
  } else if (command === "on") {
    await setConstruction(true);
  } else if (command !== "status") {
    console.log("access [set | on | off | status | testpass [minutes] | adminpass [minutes]]");
    code = 1;
  }
  const s = accessState();
  console.log(!s.construction ? "Site ouvert à tous." : s.hasPassword ? "Site en construction, accès privé actif." : "Site en construction, en attente du mot de passe d'accès privé (admin → Accès au site).");
} finally {
  await prisma.$disconnect();
}
process.exit(code);
