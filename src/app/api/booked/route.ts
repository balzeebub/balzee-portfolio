import { NextResponse } from "next/server";
import {
  brevoConfigured,
  getContactAttributes,
  sendEmail,
  upsertContact,
} from "@/lib/brevo";
import { reminderDayBefore, reminderHourBefore, type Meeting } from "@/lib/emails";
import { site } from "@/lib/site";

export const runtime = "nodejs";

/*
 * Called by the /book page when the embedded Calendly widget reports a new
 * booking. Calendly's webhooks need a paid plan; reading events with a
 * personal access token works on the free plan, so the browser tells us which
 * booking happened and we look the details up ourselves.
 *
 * Safe to expose: the token only sees Bal's own Calendly events, so a forged
 * request can at most re-trigger reminders for a real booking, and that is
 * de-duplicated through the contact's MEETING_EVENT attribute.
 *
 * Needs CALENDLY_TOKEN (Calendly → Integrations → API & Webhooks → personal
 * access token) plus the Brevo variables in lib/brevo.ts.
 */

const EVENT_RE =
  /^https:\/\/api\.calendly\.com\/scheduled_events\/[A-Za-z0-9-]+$/;
const INVITEE_RE =
  /^https:\/\/api\.calendly\.com\/scheduled_events\/[A-Za-z0-9-]+\/invitees\/[A-Za-z0-9-]+$/;

const HOUR = 60 * 60 * 1000;

async function calendly<T>(uri: string, token: string): Promise<T> {
  const response = await fetch(uri, {
    headers: { Authorization: `Bearer ${token}` },
    cache: "no-store",
  });
  if (!response.ok) {
    throw new Error(`calendly ${response.status} ${await response.text().catch(() => "")}`);
  }
  return ((await response.json()) as { resource: T }).resource;
}

export async function POST(request: Request) {
  let body: { event?: unknown; invitee?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ error: "Invalid request body." }, { status: 400 });
  }

  const eventUri = typeof body.event === "string" ? body.event : "";
  const inviteeUri = typeof body.invitee === "string" ? body.invitee : "";
  if (
    !EVENT_RE.test(eventUri) ||
    !INVITEE_RE.test(inviteeUri) ||
    !inviteeUri.startsWith(`${eventUri}/`)
  ) {
    return NextResponse.json({ error: "Unknown booking." }, { status: 422 });
  }

  const token = process.env.CALENDLY_TOKEN?.trim();
  if (!token || !brevoConfigured()) {
    console.error("[booked] CALENDLY_TOKEN or Brevo not configured; no reminders");
    return NextResponse.json({ error: "Reminders are not set up." }, { status: 503 });
  }

  try {
    const [event, invitee] = await Promise.all([
      calendly<{ start_time: string; location?: { join_url?: string } }>(eventUri, token),
      calendly<{
        email: string;
        name: string;
        timezone?: string;
        reschedule_url?: string;
        cancel_url?: string;
      }>(inviteeUri, token),
    ]);

    const email = invitee.email.trim().toLowerCase();
    const existing = await getContactAttributes(email);
    if (existing?.MEETING_EVENT === eventUri) {
      return NextResponse.json({ ok: true, duplicate: true });
    }

    const meeting: Meeting = {
      name: invitee.name,
      start: new Date(event.start_time),
      timezone: invitee.timezone || "UTC",
      joinUrl: event.location?.join_url,
      rescheduleUrl: invitee.reschedule_url,
      cancelUrl: invitee.cancel_url,
    };

    const now = Date.now();
    const scheduled: string[] = [];
    for (const [offset, build, label] of [
      [24 * HOUR, reminderDayBefore, "day"],
      [HOUR, reminderHourBefore, "hour"],
    ] as const) {
      const at = new Date(meeting.start.getTime() - offset);
      // Skip a reminder whose moment has passed (e.g. booked for this afternoon).
      if (at.getTime() < now + 5 * 60 * 1000) continue;
      const message = build(meeting);
      await sendEmail({
        to: { email, name: invitee.name },
        ...message,
        scheduledAt: at,
        replyTo: site.email,
      });
      scheduled.push(label);
    }

    // Recorded after the reminders are queued: a failure above leaves no
    // marker, so the page's retry can try again rather than silently skip.
    await upsertContact({
      email,
      lists: ["BOOKED"],
      attributes: {
        FIRSTNAME: invitee.name.split(/\s+/)[0] ?? "",
        MEETING_AT: meeting.start.toISOString(),
        MEETING_EVENT: eventUri,
      },
    });

    return NextResponse.json({ ok: true, scheduled });
  } catch (error) {
    console.error("[booked] failed", error);
    return NextResponse.json({ error: "Could not set reminders." }, { status: 502 });
  }
}
