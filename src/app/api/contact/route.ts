import { NextResponse } from "next/server";
import { site } from "@/lib/site";
import { acknowledge } from "@/lib/acknowledge";

export const runtime = "nodejs";

const DEFAULT_FROM = "Balzee Contact <onboarding@resend.dev>";

type Payload = {
  name?: unknown;
  email?: unknown;
  company?: unknown;
  service?: unknown;
  message?: unknown;
  /** Honeypot — real users never fill this in. */
  website?: unknown;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

function str(value: unknown, max: number): string {
  return typeof value === "string" ? value.trim().slice(0, max) : "";
}

export async function POST(request: Request) {
  let body: Payload;

  try {
    body = (await request.json()) as Payload;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  // Silently accept bot submissions so they don't retry.
  if (str(body.website, 200)) {
    return NextResponse.json({ ok: true });
  }

  const name = str(body.name, 120);
  const email = str(body.email, 200);
  const company = str(body.company, 160);
  const service = str(body.service, 80);
  const message = str(body.message, 4000);

  const errors: Record<string, string> = {};
  if (name.length < 2) errors.name = "Please enter your name.";
  if (!EMAIL_RE.test(email)) errors.email = "Please enter a valid email address.";
  if (message.length < 10) errors.message = "Tell me a little more (10+ characters).";

  if (Object.keys(errors).length > 0) {
    return NextResponse.json({ errors }, { status: 422 });
  }

  // Uses the same Resend setup as /api/onboarding. ONBOARDING_TO and
  // ONBOARDING_FROM are optional overrides shared by both forms.
  const failed = () =>
    NextResponse.json(
      {
        error: `Your message couldn't be delivered. Please email me at ${site.email} instead.`,
      },
      { status: 502 },
    );

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[contact] RESEND_API_KEY is not set; message not delivered");
    return failed();
  }

  const text = [
    `Name: ${name}`,
    `Email: ${email}`,
    company && `Company: ${company}`,
    service && `Service: ${service}`,
    `\n${message}`,
  ]
    .filter(Boolean)
    .join("\n");

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: {
        Authorization: `Bearer ${apiKey}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        from: process.env.ONBOARDING_FROM?.trim() || DEFAULT_FROM,
        to: [process.env.ONBOARDING_TO?.trim() || site.email],
        reply_to: email,
        subject: `Contact form: ${name.replace(/\s+/g, " ")}`,
        text,
      }),
    });

    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[contact] resend responded", response.status, detail);
      return failed();
    }
  } catch (error) {
    console.error("[contact] resend request failed", error);
    return failed();
  }

  // Only reached after Bal has the message. The visitor's acknowledgement and
  // the PROSPECTS list are best effort and never turn this into a failure.
  await acknowledge({ kind: "contact", email, name, company });

  return NextResponse.json({ ok: true });
}
