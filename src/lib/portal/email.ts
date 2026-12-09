/**
 * Sends the portal sign-in link through Resend (the same account the contact
 * form uses). Outside production the link is printed to the server console
 * instead, so local testing never sends a real email.
 */
import { site } from "@/lib/site";

const DEFAULT_FROM = "Bal from Balzee <hello@workwithbalzee.com>";

export async function sendSignInLink(input: {
  email: string;
  clientName: string;
  url: string;
}): Promise<void> {
  if (process.env.NODE_ENV !== "production") {
    console.info(`[portal] sign-in link for ${input.email} (not emailed in development):\n${input.url}`);
    return;
  }

  const apiKey = process.env.RESEND_API_KEY?.trim();
  if (!apiKey) {
    console.error("[portal] RESEND_API_KEY is not set; sign-in link not sent");
    return;
  }

  const subject = "Your sign-in link for the Balzee client portal";
  const text = `Hi ${input.clientName},\n\nHere's your link to the client portal. It works for 15 minutes:\n\n${input.url}\n\nIf you didn't ask for this, you can ignore this email.\n\nBal\n${site.role} · ${site.url.replace("https://", "")}`;
  const html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"></head><body style="margin:0;padding:24px 16px;background:#ffffff;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Arial,sans-serif"><div style="max-width:560px;margin:0 auto;font-size:15px;line-height:1.6;color:#1a1a1a"><p style="margin:0 0 16px">Hi ${escapeHtml(input.clientName)},</p><p style="margin:0 0 16px">Here's your link to the client portal. It works for 15 minutes.</p><p style="margin:8px 0 24px"><a href="${escapeHtml(input.url)}" style="display:inline-block;background:#22c55e;color:#0f0f0f;text-decoration:none;font-weight:600;padding:12px 20px;border-radius:999px">Open your portal</a></p><p style="margin:0 0 16px;color:#6b6b6b;font-size:13px">If you didn't ask for this, you can ignore this email.</p><p style="margin:24px 0 0">Bal<br><span style="color:#6b6b6b">${escapeHtml(site.role)} · ${escapeHtml(site.url.replace("https://", ""))}</span></p></div></body></html>`;

  try {
    const response = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { Authorization: `Bearer ${apiKey}`, "Content-Type": "application/json" },
      body: JSON.stringify({
        from: process.env.PORTAL_FROM?.trim() || process.env.ONBOARDING_FROM?.trim() || DEFAULT_FROM,
        to: [input.email],
        subject,
        text,
        html,
      }),
    });
    if (!response.ok) {
      const detail = await response.text().catch(() => "");
      console.error("[portal] resend responded", response.status, detail);
    }
  } catch (error) {
    console.error("[portal] resend request failed", error);
  }
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
