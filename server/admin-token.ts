/*
 * The sessions of the admin (server/routes/site.ts): a token "<expiry in seconds>.<signature>", signed with a key made of the
 * secret of the server and the password of the admin. A new password closes every session opened with the old one.
 * mintAdminPass (15/12/2026): a short session for the checks of the live site, minted in the container (server/access-cli.ts
 * adminpass), so that the tests never need the password of the admin.
 */
import { createHmac } from "node:crypto";
import { serverSecret } from "./secret.js";

function adminKey(): string | null {
  const password = process.env.ADMIN_PASSWORD;
  if (!password) return null;
  return createHmac("sha256", serverSecret()).update("berete-admin:" + password).digest("hex");
}

export function adminToken(exp: number): string | null {
  const key = adminKey();
  return key === null ? null : exp + "." + createHmac("sha256", key).update("admin-session:" + exp).digest("base64url");
}

/** A session of a few minutes (2 hours at most), like the one the password opens. */
export function mintAdminPass(minutes: number): string | null {
  const m = Math.max(5, Math.min(120, Math.round(minutes)));
  return adminToken(Math.floor(Date.now() / 1000) + m * 60);
}
