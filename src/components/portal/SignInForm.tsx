"use client";

import { useState } from "react";
import { ArrowRight, Loader2, Mail } from "lucide-react";

type State =
  | { kind: "idle" }
  | { kind: "sending" }
  | { kind: "sent"; message: string }
  | { kind: "error"; message: string };

export function SignInForm() {
  const [state, setState] = useState<State>({ kind: "idle" });

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const data = new FormData(event.currentTarget);
    setState({ kind: "sending" });
    try {
      const response = await fetch("/api/portal/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: data.get("email"), website: data.get("website") }),
      });
      const body = (await response.json().catch(() => ({}))) as {
        message?: string;
        error?: string;
      };
      if (!response.ok) {
        setState({ kind: "error", message: body.error ?? "Something went wrong. Please try again." });
        return;
      }
      setState({ kind: "sent", message: body.message ?? "If you're a client, a link is on its way." });
    } catch {
      setState({ kind: "error", message: "Couldn't reach the server. Please try again." });
    }
  }

  if (state.kind === "sent") {
    return (
      <div role="status" className="flex items-start gap-3 rounded-2xl border border-accent/25 bg-accent/[0.06] p-5">
        <Mail className="mt-0.5 h-5 w-5 shrink-0 text-accent" strokeWidth={1.75} />
        <p className="text-[0.9375rem] text-fg">{state.message}</p>
      </div>
    );
  }

  return (
    <form onSubmit={onSubmit} noValidate className="space-y-4">
      <label htmlFor="portal-email" className="block text-[0.875rem] text-fg-muted">
        Your email
      </label>
      <div className="flex flex-col gap-3 sm:flex-row">
        <input
          id="portal-email"
          name="email"
          type="email"
          required
          autoComplete="email"
          placeholder="you@company.com"
          className="h-12 flex-1 rounded-full border border-line-strong bg-white/[0.035] px-5 text-[0.9375rem] text-white placeholder:text-fg-subtle focus:border-accent/60 focus:outline-none"
        />
        <button
          type="submit"
          disabled={state.kind === "sending"}
          className="inline-flex h-12 items-center justify-center gap-2 rounded-full bg-accent px-6 text-[0.9375rem] font-medium text-ink transition-colors hover:bg-accent-soft disabled:opacity-60"
        >
          {state.kind === "sending" ? (
            <Loader2 className="h-4 w-4 animate-spin" />
          ) : (
            <ArrowRight className="h-4 w-4" />
          )}
          Email me a link
        </button>
      </div>
      {/* Honeypot, hidden from people and screen readers. */}
      <input type="text" name="website" tabIndex={-1} autoComplete="off" aria-hidden className="hidden" />
      {state.kind === "error" && (
        <p role="alert" className="text-[0.875rem] text-orange-300">
          {state.message}
        </p>
      )}
    </form>
  );
}
