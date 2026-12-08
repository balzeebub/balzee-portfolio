import { NextResponse } from "next/server";
import { brevoConfigured, upsertContact } from "@/lib/brevo";

export const runtime = "nodejs";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function clean(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

/**
 * Popup sign-up. Adds the visitor to the LEADS list in Brevo, whose
 * automation sends the 14-day daily series and then the monthly emails.
 * Consent must be explicit: the request is refused without it.
 */
export async function POST(request: Request) {
  let body: Record<string, unknown>;
  try {
    body = (await request.json()) as Record<string, unknown>;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Honeypot: accept and drop.
  if (clean(body.website, 200)) return NextResponse.json({ ok: true });

  const email = clean(body.email, 200).toLowerCase();
  const name = clean(body.name, 80);
  const source = clean(body.source, 60) || "popup";

  if (!EMAIL_RE.test(email)) {
    return NextResponse.json(
      { error: "Please enter a valid email address." },
      { status: 422 },
    );
  }
  if (body.consent !== true) {
    return NextResponse.json(
      { error: "Please tick the box so I know it's OK to email you." },
      { status: 422 },
    );
  }

  if (!brevoConfigured()) {
    console.error("[subscribe] Brevo is not configured; sign-up not stored");
    return NextResponse.json(
      { error: "Sign-ups are paused for a moment. Please try again later." },
      { status: 503 },
    );
  }

  try {
    await upsertContact({
      email,
      lists: ["LEADS"],
      attributes: {
        ...(name ? { FIRSTNAME: name } : {}),
        SOURCE: source,
        CONSENT_AT: new Date().toISOString(),
      },
    });
  } catch (error) {
    console.error("[subscribe] failed", error);
    return NextResponse.json(
      { error: "That didn't go through. Please try again in a minute." },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
