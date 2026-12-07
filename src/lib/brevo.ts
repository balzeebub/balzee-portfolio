/**
 * Thin Brevo client over plain fetch (no SDK, so package-lock stays as it is).
 *
 * Brevo holds the leads (contacts in lists) and runs the long nurture
 * sequences as automations set up in its dashboard. This file only does the
 * two things the site itself needs: put a contact on a list, and send or
 * schedule a one-off email (acknowledgements and meeting reminders).
 *
 * Environment variables (Vercel → Settings → Environment Variables):
 *   BREVO_API_KEY          required
 *   BREVO_SENDER_EMAIL     an address on a domain verified in Brevo
 *   BREVO_SENDER_NAME      optional, defaults to "Bal from Balzee"
 *   BREVO_LIST_LEADS       list id for popup sign-ups (visitor sequence)
 *   BREVO_LIST_PROSPECTS   list id for people who filled a form
 *   BREVO_LIST_BOOKED      list id for people who booked a call
 */

const API = "https://api.brevo.com/v3";

export type ListName = "LEADS" | "PROSPECTS" | "BOOKED";

export class BrevoError extends Error {
  constructor(
    message: string,
    readonly status?: number,
  ) {
    super(message);
  }
}

function apiKey(): string {
  const key = process.env.BREVO_API_KEY?.trim();
  if (!key) throw new BrevoError("BREVO_API_KEY is not set");
  return key;
}

export function brevoConfigured(): boolean {
  return Boolean(
    process.env.BREVO_API_KEY?.trim() && process.env.BREVO_SENDER_EMAIL?.trim(),
  );
}

export function listId(name: ListName): number {
  const raw = process.env[`BREVO_LIST_${name}`]?.trim();
  const id = Number(raw);
  if (!raw || !Number.isInteger(id) || id <= 0) {
    throw new BrevoError(`BREVO_LIST_${name} is not set to a list id`);
  }
  return id;
}

async function call(path: string, init: RequestInit = {}): Promise<Response> {
  const response = await fetch(`${API}${path}`, {
    ...init,
    headers: {
      "api-key": apiKey(),
      accept: "application/json",
      "content-type": "application/json",
      ...init.headers,
    },
  });
  return response;
}

async function fail(response: Response, what: string): Promise<never> {
  const detail = await response.text().catch(() => "");
  throw new BrevoError(`${what}: ${response.status} ${detail}`, response.status);
}

/** Creates the contact, or updates it if it exists, and adds it to lists. */
export async function upsertContact(input: {
  email: string;
  lists: ListName[];
  attributes?: Record<string, string>;
}): Promise<void> {
  const response = await call("/contacts", {
    method: "POST",
    body: JSON.stringify({
      email: input.email,
      attributes: input.attributes ?? {},
      listIds: input.lists.map(listId),
      updateEnabled: true,
    }),
  });
  if (!response.ok) await fail(response, "brevo contact");
}

/** Returns the contact's attributes, or null when there is no such contact. */
export async function getContactAttributes(
  email: string,
): Promise<Record<string, unknown> | null> {
  const response = await call(`/contacts/${encodeURIComponent(email)}`);
  if (response.status === 404) return null;
  if (!response.ok) await fail(response, "brevo get contact");
  const body = (await response.json()) as { attributes?: Record<string, unknown> };
  return body.attributes ?? {};
}

/** Sends now, or at `scheduledAt` when given. Returns Brevo's message id. */
export async function sendEmail(input: {
  to: { email: string; name?: string };
  subject: string;
  html: string;
  text: string;
  scheduledAt?: Date;
  replyTo?: string;
}): Promise<string | undefined> {
  const senderEmail = process.env.BREVO_SENDER_EMAIL?.trim();
  if (!senderEmail) throw new BrevoError("BREVO_SENDER_EMAIL is not set");

  const response = await call("/smtp/email", {
    method: "POST",
    body: JSON.stringify({
      sender: {
        email: senderEmail,
        name: process.env.BREVO_SENDER_NAME?.trim() || "Bal from Balzee",
      },
      to: [input.to],
      subject: input.subject,
      htmlContent: input.html,
      textContent: input.text,
      ...(input.replyTo ? { replyTo: { email: input.replyTo } } : {}),
      ...(input.scheduledAt ? { scheduledAt: input.scheduledAt.toISOString() } : {}),
    }),
  });
  if (!response.ok) await fail(response, "brevo send");
  const body = (await response.json().catch(() => ({}))) as { messageId?: string };
  return body.messageId;
}
