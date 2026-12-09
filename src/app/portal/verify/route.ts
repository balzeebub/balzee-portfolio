import { NextResponse } from "next/server";
import {
  SESSION_COOKIE,
  clientForEmail,
  createSessionToken,
  readLinkToken,
  sessionCookieOptions,
} from "@/lib/portal/auth";

export const runtime = "nodejs";

/** The emailed link lands here: swap the short-lived token for a session cookie. */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const email = readLinkToken(url.searchParams.get("token") ?? undefined);
  const session = email && clientForEmail(email) ? createSessionToken(email) : null;

  if (!session) {
    return NextResponse.redirect(new URL("/portal?link=expired", url), 303);
  }

  const response = NextResponse.redirect(new URL("/portal", url), 303);
  response.cookies.set(SESSION_COOKIE, session, sessionCookieOptions);
  return response;
}
