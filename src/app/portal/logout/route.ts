import { NextResponse } from "next/server";
import { SESSION_COOKIE, SESSION_PATH } from "@/lib/portal/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  const response = NextResponse.redirect(new URL("/portal", request.url), 303);
  response.cookies.set(SESSION_COOKIE, "", { path: SESSION_PATH, maxAge: 0 });
  return response;
}
