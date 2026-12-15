/*
 * What the tests of The Private Atelier share (15/12/2026): the admin by its API (a short session minted on the server, or
 * the password from the environment, never written), the e-mails caught in its outbox, a client made, invited and signed in by the API in his own browser context.
 */
import { expect, test, type APIRequestContext, type Browser, type BrowserContext } from "../fixtures";
import { silence } from "../fixtures";

export type Admin = { req: APIRequestContext; token: string };

export async function admin(req: APIRequestContext): Promise<Admin> {
  // Online: a short session minted on the server (.local/scripts/adminpass.sh → ADMIN_TOKEN), the password never used.
  if (process.env.ADMIN_TOKEN) return { req, token: process.env.ADMIN_TOKEN };
  const r = await req.post("/api/admin/login", { data: { password: process.env.ADMIN_PASSWORD } });
  expect(r.ok(), "admin login").toBeTruthy();
  return { req, token: ((await r.json()) as { token: string }).token };
}

const auth = (a: Admin) => ({ Authorization: "Bearer " + a.token });

export async function call<T = Record<string, unknown>>(a: Admin, method: "GET" | "POST" | "PUT" | "DELETE", path: string, data?: unknown): Promise<T> {
  const r = await a.req.fetch(path, { method, headers: auth(a), data });
  const body = (await r.json().catch(() => ({}))) as T;
  if (!r.ok()) throw new Error(method + " " + path + " → " + r.status() + " " + JSON.stringify(body).slice(0, 300));
  return body;
}

export async function lastMail(a: Admin, to: string, kind?: string): Promise<{ subject: string; text: string; id: string }> {
  for (let i = 0; i < 30; i++) {
    const out = await call<{ items: { id: string; to: string; kind: string; subject: string; text: string }[] }>(a, "GET", "/api/admin/atelier/outbox");
    const m = out.items.find((x) => x.to === to && (!kind || x.kind === kind));
    if (m) return m;
    await new Promise((r) => setTimeout(r, 300));
  }
  throw new Error("no e-mail for " + to);
}

export const linkIn = (text: string) => /https?:\/\/\S+/.exec(text)![0].replace(/^https?:\/\/[^/]+/, "");

export async function readyModel(a: Admin): Promise<string> {
  const m = await call<{ items?: { id: string; status: string }[] } | { id: string; status: string }[]>(a, "GET", "/api/admin/models");
  const items = Array.isArray(m) ? m : (m.items ?? []);
  const ready = items.filter((x) => x.status === "ready");
  expect(ready.length).toBeGreaterThanOrEqual(1);
  return ready[0]!.id;
}

export function device(phone: boolean) {
  return phone ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true, deviceScaleFactor: 3 } : { viewport: { width: 1440, height: 900 } };
}

export async function clientContext(browser: Browser, phone: boolean): Promise<BrowserContext> {
  const c = await browser.newContext({ ...device(phone), baseURL: test.info().project.use.baseURL });
  await silence(c);
  return c;
}

/** A client made by the admin, invited, his access created by the API in his own context (signed in, no second factor). */
export async function signedClient(a: Admin, browser: Browser, phone: boolean, name: string, email: string, password: string): Promise<{ id: string; ctx: BrowserContext }> {
  const client = await call<{ id: string }>(a, "POST", "/api/admin/clients", { name, email, phone: "", modelIds: [] });
  const invited = await call<{ link: string }>(a, "POST", "/api/admin/atelier/clients/" + client.id + "/invite", {});
  const ctx = await clientContext(browser, phone);
  const accept = await ctx.request.post("/api/vip/atelier/invite/accept", { data: { token: linkIn(invited.link).split("/").pop(), password } });
  expect(((await accept.json()) as { state: string }).state).toBe("ok");
  return { id: client.id, ctx };
}

export const TINY_JPEG = Buffer.from(
  "/9j/4AAQSkZJRgABAQEASABIAAD/2wBDAP//////////////////////////////////////////////////////////////////////////////////////wgALCAABAAEBAREA/8QAFBABAAAAAAAAAAAAAAAAAAAAAP/aAAgBAQABPxA=",
  "base64",
);
