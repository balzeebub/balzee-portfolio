/**
 * Client portal sign-in: allowlist, magic links and the session cookie.
 *
 * No database. Both the emailed link and the session cookie are small signed
 * tokens (HMAC-SHA256 with PORTAL_SECRET), so the server can check them
 * without storing anything. Every request also re-checks the allowlist, so
 * removing an email from PORTAL_CLIENTS (and redeploying) locks that person
 * out even if they still hold a cookie.
 *
 * Environment variables (Vercel → Settings → Environment Variables):
 *   PORTAL_SECRET    required. A long random string, e.g. the output of
 *                    `openssl rand -base64 32`. Changing it signs everyone out.
 *   PORTAL_CLIENTS   required. Who may sign in, and which client's portal they
 *                    see: `email:client-slug` pairs separated by commas or new
 *                    lines. The slug must match a file in src/content/portal.
 *                    e.g. `owner@shop.com:everyday-order, ops@shop.com:everyday-order`
 *   PORTAL_FROM      optional sender for the sign-in email. Falls back to
 *                    ONBOARDING_FROM, then "Bal from Balzee <hello@workwithbalzee.com>".
 */
import { createHmac, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { getClient, type PortalClient } from "@/content/portal";

export const SESSION_COOKIE = "balzee_portal";
/** Cookie path: the session is never sent to the rest of the site. */
export const SESSION_PATH = "/portal";

const LINK_TTL_S = 15 * 60;
const SESSION_TTL_S = 30 * 24 * 60 * 60;

type Purpose = "link" | "session";
type Payload = { e: string; p: Purpose; x: number };

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function normalizeEmail(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const email = value.trim().toLowerCase().slice(0, 200);
  return EMAIL_RE.test(email) ? email : null;
}

function secret(): string | null {
  const value = process.env.PORTAL_SECRET?.trim();
  if (!value || value.length < 16) {
    console.error("[portal] PORTAL_SECRET is missing or shorter than 16 characters");
    return null;
  }
  return value;
}

/** Parses PORTAL_CLIENTS into email → client slug. */
function allowlist(): Map<string, string> {
  const map = new Map<string, string>();
  for (const entry of (process.env.PORTAL_CLIENTS ?? "").split(/[,\n;]/)) {
    const at = entry.lastIndexOf(":");
    if (at < 0) continue;
    const email = normalizeEmail(entry.slice(0, at));
    const slug = entry.slice(at + 1).trim().toLowerCase();
    if (email && slug) map.set(email, slug);
  }
  return map;
}

/** The client this email belongs to, or null if it isn't on the allowlist. */
export function clientForEmail(email: string): PortalClient | null {
  const slug = allowlist().get(email);
  if (!slug) return null;
  const client = getClient(slug);
  if (!client) {
    console.error(`[portal] PORTAL_CLIENTS maps an email to "${slug}", but src/content/portal has no client with that slug`);
  }
  return client;
}

function sign(body: string, key: string): string {
  return createHmac("sha256", key).update(body).digest("base64url");
}

function createToken(email: string, purpose: Purpose, ttl: number): string | null {
  const key = secret();
  if (!key) return null;
  const payload: Payload = { e: email, p: purpose, x: Math.floor(Date.now() / 1000) + ttl };
  const body = Buffer.from(JSON.stringify(payload)).toString("base64url");
  return `${body}.${sign(body, key)}`;
}

/** Returns the email inside a valid, unexpired token of the given purpose. */
function readToken(token: string | undefined, purpose: Purpose): string | null {
  const key = secret();
  if (!key || !token) return null;
  const [body, mac, extra] = token.split(".");
  if (!body || !mac || extra !== undefined) return null;

  const expected = Buffer.from(sign(body, key));
  const given = Buffer.from(mac);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;

  try {
    const payload = JSON.parse(Buffer.from(body, "base64url").toString()) as Payload;
    if (payload.p !== purpose || typeof payload.e !== "string") return null;
    if (typeof payload.x !== "number" || payload.x < Date.now() / 1000) return null;
    return payload.e;
  } catch {
    return null;
  }
}

export const createLinkToken = (email: string) => createToken(email, "link", LINK_TTL_S);
export const readLinkToken = (token: string | undefined) => readToken(token, "link");
export const createSessionToken = (email: string) =>
  createToken(email, "session", SESSION_TTL_S);

export const sessionCookieOptions = {
  httpOnly: true,
  secure: process.env.NODE_ENV === "production",
  sameSite: "lax" as const,
  path: SESSION_PATH,
  maxAge: SESSION_TTL_S,
};

/** The signed-in client, or null. Use in server components under /portal. */
export async function getSession(): Promise<{ email: string; client: PortalClient } | null> {
  const store = await cookies();
  const email = readToken(store.get(SESSION_COOKIE)?.value, "session");
  if (!email) return null;
  const client = clientForEmail(email);
  return client ? { email, client } : null;
}

/** Like getSession, but sends signed-out visitors to the sign-in page. */
export async function requireSession() {
  const session = await getSession();
  if (!session) redirect("/portal");
  return session;
}
