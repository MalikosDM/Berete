/*
 * The e-mails of The Private Atelier: the invitation, the codes and sign-in links, the notifications (a new message, a design
 * to approve, a quotation, a step of the making, a payment confirmed) and the receipts. Through the mailbox of the house
 * (SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS; sender ALERT_FROM or SMTP_USER), the same as the alerts (server/alerts.ts).
 * Every e-mail is also written in the outbox of the base (OutboxEmail): without a mailbox (development, tests) it is caught
 * there and nothing leaves; with one, the outbox keeps its trace (sent or its error). A notification never carries anything
 * sensitive: it says that something is waiting and gives the way to the secure space.
 */
import nodemailer, { type Transporter } from "nodemailer";
import { prisma } from "../db.js";

let transport: Transporter | null | undefined;

function mailer(): Transporter | null {
  if (transport !== undefined) return transport;
  const { SMTP_HOST, SMTP_PORT, SMTP_USER, SMTP_PASS } = process.env;
  if (!SMTP_HOST || !SMTP_USER || !SMTP_PASS) {
    transport = null;
    return null;
  }
  const port = Number(SMTP_PORT || 465);
  transport = nodemailer.createTransport({ host: SMTP_HOST, port, secure: port === 465, auth: { user: SMTP_USER, pass: SMTP_PASS } });
  return transport;
}

/** The public address of the site (the links of the e-mails). */
export function siteOrigin(): string {
  const domain = process.env.SITE_DOMAIN;
  if (domain && domain !== "localhost") return "https://" + domain;
  return process.env.SITE_URL?.replace(/\/$/, "") || "http://localhost:3001";
}

export type Attachment = { filename: string; content: Buffer; contentType: string };

/** Sends an e-mail (in the background for the caller: a failed e-mail never fails what asked for it). */
export async function sendMail(to: string, subject: string, text: string, kind: string, attachments: Attachment[] = []): Promise<void> {
  const clean = subject.replace(/[\r\n]+/g, " ").slice(0, 160);
  const row = await prisma.outboxEmail.create({ data: { to, subject: clean, text, kind } });
  const mail = mailer();
  if (!mail) return;
  try {
    await mail.sendMail({ from: process.env.ALERT_FROM || process.env.SMTP_USER, to, subject: clean, text, html: htmlOf(text), attachments });
    await prisma.outboxEmail.update({ where: { id: row.id }, data: { sentAt: new Date() } });
  } catch (e) {
    await prisma.outboxEmail.update({ where: { id: row.id }, data: { error: String(e instanceof Error ? e.message : e).slice(0, 300) } });
  }
}

const esc = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/**
 * The same e-mail in the colours of the house (15/12/2026): the deep black, the name BERETE in spaced capitals, a thin rose
 * gold line, the words in ivory, the way to the space as a rose gold button (the first link; the others as links), a code in
 * large spaced figures. Written from the text itself: nothing more is said in the HTML than in the text (never anything
 * sensitive, always a link). Tables and inline styles only: what every mailbox shows.
 */
export function htmlOf(text: string): string {
  const [body = "", sign = ""] = text.split(SIGN_SPLIT);
  let button = false;
  const blocks = body
    .split(/\n{2,}/)
    .map((block) => {
      const lines = block.split("\n").map((line) => {
        const url = /^(https?:\/\/\S+)$/.exec(line.trim());
        if (url) {
          if (!button) {
            button = true;
            return '<a href="' + esc(url[1]!) + '" style="display:inline-block;margin:6px 0;padding:14px 28px;background:#b76e79;background-image:linear-gradient(90deg,#9c5b4f,#e8b4a0,#b76e79);color:#0a0a0a;font-family:Helvetica,Arial,sans-serif;font-size:13px;font-weight:700;letter-spacing:0.18em;text-transform:uppercase;text-decoration:none">Open your Private Atelier</a>';
          }
          return '<a href="' + esc(url[1]!) + '" style="color:#e8b4a0;word-break:break-all">' + esc(url[1]!) + "</a>";
        }
        const code = /: (\d{6})$/.exec(line);
        if (code) return esc(line.slice(0, code.index + 1)) + '<br><span style="display:inline-block;margin-top:12px;font-family:Georgia,serif;font-size:34px;letter-spacing:0.32em;color:#ffffff">' + code[1] + "</span>";
        return esc(line);
      });
      return '<p style="margin:0 0 20px;font-family:Helvetica,Arial,sans-serif;font-size:16px;line-height:1.65;color:#f4f2ef">' + lines.join("<br>") + "</p>";
    })
    .join("");
  const motto = sign.split("\n").filter((l) => l && l !== "BERETE").join(" ");
  return (
    '<!doctype html><html><body style="margin:0;padding:0;background:#0a0a0a">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#0a0a0a"><tr><td align="center" style="padding:40px 16px">' +
    '<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px">' +
    '<tr><td align="center" style="padding-bottom:6px;font-family:Georgia,\'Times New Roman\',serif;font-size:22px;letter-spacing:0.5em;color:#ffffff">BERETE</td></tr>' +
    '<tr><td align="center" style="padding-bottom:28px;font-family:Helvetica,Arial,sans-serif;font-size:10px;letter-spacing:0.42em;color:#e8b4a0">THE PRIVATE ATELIER</td></tr>' +
    '<tr><td style="border-top:1px solid #b76e79;padding-top:32px">' + blocks + "</td></tr>" +
    '<tr><td align="center" style="border-top:1px solid #2a2a2a;padding-top:24px;font-family:Georgia,serif;font-style:italic;font-size:14px;color:#a8a29e">' + esc(motto) + "</td></tr>" +
    "</table></td></tr></table></body></html>"
  );
}

/** The team of the house (ALERT_TO), told of a payment, a message, a validation. */
export function teamAddress(): string | null {
  return process.env.ALERT_TO?.trim() || null;
}

const SIGN = "\n\nBERETE\nMade by us. Inspired by you.";
const SIGN_SPLIT = "\n\nBERETE\n";

/** The texts of the e-mails to the clients (English: the language of Berete's commissions). */
export const MAILS = {
  invite: (name: string, link: string, days: number) => ({
    subject: "Your invitation to the BERETE Private Atelier",
    text:
      "Dear " + name + ",\n\nBERETE invites you to your Private Atelier, the private space of your commission.\n\nCreate your access here (this personal link works once and expires in " +
      days +
      (days > 1 ? " days" : " day") +
      "):\n" +
      link +
      "\n\nIf you were not expecting this invitation, you can ignore this e-mail." +
      SIGN,
  }),
  code: (code: string) => ({
    subject: "Your BERETE sign-in code",
    text: "Your sign-in code for the BERETE Private Atelier: " + code + "\n\nIt expires in 10 minutes. If you did not try to sign in, you can ignore this e-mail." + SIGN,
  }),
  magic: (link: string) => ({
    subject: "Your BERETE sign-in link",
    text: "Sign in to your BERETE Private Atelier with this link (it works once and expires in 15 minutes):\n" + link + "\n\nIf you did not ask for it, you can ignore this e-mail." + SIGN,
  }),
  /** A notification: only that something waits, and the way to the secure space. */
  notice: (name: string, what: string, link: string) => ({
    subject: "BERETE Private Atelier · " + what,
    text: "Dear " + name + ",\n\n" + what + " in your Private Atelier.\n\nSign in to see it:\n" + link + SIGN,
  }),
  receipt: (name: string, number: string, link: string) => ({
    subject: "Your BERETE payment receipt " + number,
    text: "Dear " + name + ",\n\nThank you. Your payment is confirmed. Your receipt " + number + " is attached, and kept in your Private Atelier:\n" + link + SIGN,
  }),
};
