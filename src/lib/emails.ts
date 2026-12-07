/**
 * Copy for the emails the site sends itself: form acknowledgements and
 * meeting reminders. The long nurture sequences live in Brevo automations
 * (see docs/email-pipeline.md) so Bal can edit them without a deploy.
 */
import { site } from "@/lib/site";

export type Email = { subject: string; html: string; text: string };

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function firstName(name: string): string {
  return name.trim().split(/\s+/)[0] || "there";
}

/** Plain, personal-looking layout: these should read like Bal wrote them. */
function wrap(paragraphs: string[], link?: { href: string; label: string }): string {
  const body = paragraphs
    .map(
      (p) =>
        `<p style="margin:0 0 16px;font-size:15px;line-height:1.6;color:#1a1a1a">${p}</p>`,
    )
    .join("");
  const button = link
    ? `<p style="margin:8px 0 24px"><a href="${escapeHtml(link.href)}" style="display:inline-block;background:#22c55e;color:#0f0f0f;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:999px;font-size:15px">${escapeHtml(link.label)}</a></p>`
    : "";
  return `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 16px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif"><div style="max-width:560px;margin:0 auto">${body}${button}<p style="margin:24px 0 0;font-size:15px;line-height:1.6;color:#1a1a1a">Bal<br><span style="color:#6b6b6b">${escapeHtml(site.role)} · ${escapeHtml(site.url.replace("https://", ""))}</span></p></div></body></html>`;
}

const bookUrl = `${site.url}/book`;

export function intakeAcknowledgement(input: {
  name: string;
  business: string;
}): Email {
  const first = firstName(input.name);
  const paragraphs = [
    `Hi ${escapeHtml(first)},`,
    `Your answers came through, thank you for taking the time. I'm genuinely excited to meet you and hear more about ${escapeHtml(input.business)}.`,
    `I read every submission myself, and I'll look through your accounts before we talk so we can skip the background and get straight to what would help.`,
    `If you didn't get to pick a time on the page, you can book one here:`,
  ];
  return {
    subject: `Got it, ${first}. Looking forward to meeting you`,
    html: wrap(paragraphs, { href: bookUrl, label: "Pick a time" }),
    text: `Hi ${first},\n\nYour answers came through, thank you for taking the time. I'm genuinely excited to meet you and hear more about ${input.business}.\n\nI read every submission myself, and I'll look through your accounts before we talk so we can skip the background and get straight to what would help.\n\nIf you didn't get to pick a time on the page, you can book one here: ${bookUrl}\n\nBal`,
  };
}

export function contactAcknowledgement(input: { name: string }): Email {
  const first = firstName(input.name);
  const paragraphs = [
    `Hi ${escapeHtml(first)},`,
    `Thanks for your message. It landed in my inbox and I'll reply personally within one business day.`,
    `I'm excited to hear more about what you're working on. If it's easier to talk it through, you can grab a free 30-minute call:`,
  ];
  return {
    subject: `Thanks, ${first}. I'll be in touch shortly`,
    html: wrap(paragraphs, { href: bookUrl, label: "Book a discovery call" }),
    text: `Hi ${first},\n\nThanks for your message. It landed in my inbox and I'll reply personally within one business day.\n\nI'm excited to hear more about what you're working on. If it's easier to talk it through, you can grab a free 30-minute call: ${bookUrl}\n\nBal`,
  };
}

export type Meeting = {
  name: string;
  start: Date;
  timezone: string;
  joinUrl?: string;
  rescheduleUrl?: string;
  cancelUrl?: string;
};

function when(meeting: Meeting): string {
  try {
    return new Intl.DateTimeFormat("en-US", {
      weekday: "long",
      month: "long",
      day: "numeric",
      hour: "numeric",
      minute: "2-digit",
      timeZone: meeting.timezone,
      timeZoneName: "short",
    }).format(meeting.start);
  } catch {
    // Unknown timezone string from Calendly: fall back to UTC rather than fail.
    return `${meeting.start.toUTCString()}`;
  }
}

function meetingFooter(meeting: Meeting): { html: string; text: string } {
  const lines: { html: string; text: string }[] = [];
  if (meeting.joinUrl) {
    lines.push({
      html: `Join link: <a href="${escapeHtml(meeting.joinUrl)}">${escapeHtml(meeting.joinUrl)}</a>`,
      text: `Join link: ${meeting.joinUrl}`,
    });
  } else {
    lines.push({
      html: "The call link is in your Calendly confirmation email.",
      text: "The call link is in your Calendly confirmation email.",
    });
  }
  if (meeting.rescheduleUrl) {
    lines.push({
      html: `Need a different time? <a href="${escapeHtml(meeting.rescheduleUrl)}">Reschedule here</a>, no problem at all.`,
      text: `Need a different time? Reschedule here: ${meeting.rescheduleUrl}`,
    });
  }
  return {
    html: lines.map((l) => l.html).join("<br>"),
    text: lines.map((l) => l.text).join("\n"),
  };
}

export function reminderDayBefore(meeting: Meeting): Email {
  const first = firstName(meeting.name);
  const footer = meetingFooter(meeting);
  return {
    subject: `Tomorrow: our call, ${first}`,
    html: wrap([
      `Hi ${escapeHtml(first)},`,
      `Quick reminder that we're talking tomorrow, <strong>${escapeHtml(when(meeting))}</strong>. I'm looking forward to it.`,
      `Nothing to prepare. If there's a post, video or account you'd like me to look at, just reply with the link.`,
      footer.html,
    ]),
    text: `Hi ${first},\n\nQuick reminder that we're talking tomorrow, ${when(meeting)}. I'm looking forward to it.\n\nNothing to prepare. If there's a post, video or account you'd like me to look at, just reply with the link.\n\n${footer.text}\n\nBal`,
  };
}

export function reminderHourBefore(meeting: Meeting): Email {
  const first = firstName(meeting.name);
  const footer = meetingFooter(meeting);
  return {
    subject: `Starting in an hour, ${first}`,
    html: wrap([
      `Hi ${escapeHtml(first)},`,
      `We're on in about an hour, <strong>${escapeHtml(when(meeting))}</strong>. See you soon.`,
      footer.html,
    ]),
    text: `Hi ${first},\n\nWe're on in about an hour, ${when(meeting)}. See you soon.\n\n${footer.text}\n\nBal`,
  };
}
