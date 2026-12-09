import { NextResponse, after } from "next/server";
import { site } from "@/lib/site";
import { clientForEmail, createLinkToken, normalizeEmail } from "@/lib/portal/auth";
import { sendSignInLink } from "@/lib/portal/email";

export const runtime = "nodejs";

/** Same answer whether or not the email is a client, so emails can't be probed. */
const NEUTRAL = { ok: true, message: "If you're a client, a link is on its way. Check your inbox." };

/** One link per email per minute, per server instance. Stops accidental floods. */
const recent = new Map<string, number>();
const THROTTLE_MS = 60_000;

export async function POST(request: Request) {
  let body: { email?: unknown; website?: unknown };
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: real visitors never fill this in.
  if (typeof body.website === "string" && body.website.trim()) {
    return NextResponse.json(NEUTRAL);
  }

  const email = normalizeEmail(body.email);
  if (!email) {
    return NextResponse.json({ error: "Please enter a valid email address." }, { status: 422 });
  }

  const now = Date.now();
  const last = recent.get(email);
  if (last && now - last < THROTTLE_MS) return NextResponse.json(NEUTRAL);
  recent.set(email, now);
  if (recent.size > 1000) {
    for (const [key, at] of recent) if (now - at > THROTTLE_MS) recent.delete(key);
  }

  const client = clientForEmail(email);
  if (client) {
    const token = createLinkToken(email);
    if (token) {
      // Production links always point at the real domain, never at whatever
      // Host header the request arrived with.
      const base = process.env.NODE_ENV === "production" ? site.url : new URL(request.url).origin;
      const url = `${base}/portal/verify?token=${encodeURIComponent(token)}`;
      // Sent after the response, so clients and non-clients get answered
      // equally fast.
      after(() => sendSignInLink({ email, clientName: client.name, url }));
    }
  }

  return NextResponse.json(NEUTRAL);
}
