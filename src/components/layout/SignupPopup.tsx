"use client";

import { useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowRight, Check, Loader2, X } from "lucide-react";

/*
 * Opt-in card for the email pipeline. Deliberately not a wall: it appears in
 * the corner once the visitor has shown some interest, never blocks the page,
 * closes with one click and stays closed. Consent is an explicit checkbox,
 * which is what makes the follow-up emails lawful (and keeps them out of spam).
 */

const STORAGE_KEY = "balzee:signup";
const SNOOZE_DAYS = 14;
const DELAY_MS = 12_000;
const HIDDEN_ON = ["/book", "/privacy"];

type Stored = { state: "dismissed" | "subscribed"; at: number };

function readStored(): Stored | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    return raw ? (JSON.parse(raw) as Stored) : null;
  } catch {
    return null;
  }
}

function store(state: Stored["state"]) {
  try {
    window.localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ state, at: Date.now() } satisfies Stored),
    );
  } catch {
    /* storage blocked: the card simply may show again next visit */
  }
}

export function SignupPopup() {
  const pathname = usePathname();
  const reduced = useReducedMotion();
  const [open, setOpen] = useState(false);
  const [status, setStatus] = useState<"idle" | "sending" | "done" | "error">(
    "idle",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (HIDDEN_ON.some((p) => pathname?.startsWith(p))) return;
    const stored = readStored();
    if (stored?.state === "subscribed") return;
    if (
      stored?.state === "dismissed" &&
      Date.now() - stored.at < SNOOZE_DAYS * 24 * 60 * 60 * 1000
    ) {
      return;
    }

    let shown = false;
    const show = () => {
      if (shown) return;
      shown = true;
      setOpen(true);
      cleanup();
    };
    const onScroll = () => {
      const max = document.documentElement.scrollHeight - window.innerHeight;
      if (max > 0 && window.scrollY / max > 0.45) show();
    };
    const timer = window.setTimeout(show, DELAY_MS);
    window.addEventListener("scroll", onScroll, { passive: true });
    function cleanup() {
      window.clearTimeout(timer);
      window.removeEventListener("scroll", onScroll);
    }
    return cleanup;
  }, [pathname]);

  function dismiss() {
    setOpen(false);
    if (status !== "done") store("dismissed");
  }

  async function onSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const form = event.currentTarget;
    const data = new FormData(form);
    setStatus("sending");
    setError("");
    try {
      const response = await fetch("/api/subscribe", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          email: data.get("email"),
          name: data.get("name"),
          website: data.get("website"),
          consent: data.get("consent") === "on",
          source: "popup",
        }),
      });
      const result = (await response.json().catch(() => ({}))) as {
        error?: string;
      };
      if (!response.ok) {
        setStatus("error");
        setError(result.error ?? "Something went wrong. Please try again.");
        return;
      }
      store("subscribed");
      setStatus("done");
    } catch {
      setStatus("error");
      setError("Couldn't reach the server. Please try again.");
    }
  }

  return (
    <AnimatePresence>
      {open ? (
        <motion.aside
          key="signup"
          role="dialog"
          aria-label="Free email series"
          initial={reduced ? false : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={reduced ? undefined : { opacity: 0, y: 16 }}
          transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-3 bottom-3 z-50 rounded-2xl border border-line-strong bg-ink-raised p-6 shadow-[0_30px_80px_-30px_rgba(0,0,0,1)] sm:inset-x-auto sm:bottom-6 sm:right-6 sm:w-[24rem]"
        >
          <button
            type="button"
            onClick={dismiss}
            aria-label="Close"
            className="absolute right-3 top-3 grid h-8 w-8 place-items-center rounded-full text-fg-subtle transition-colors hover:bg-white/5 hover:text-white"
          >
            <X className="h-4 w-4" />
          </button>

          {status === "done" ? (
            <div className="pr-6">
              <span className="grid h-10 w-10 place-items-center rounded-full bg-accent/15">
                <Check className="h-5 w-5 text-accent" strokeWidth={2.25} />
              </span>
              <p className="mt-4 text-[1.0625rem] text-white">You&apos;re in.</p>
              <p className="mt-2 text-[0.875rem] leading-relaxed text-fg-muted">
                The first lesson is on its way. If it isn&apos;t in your inbox in a
                few minutes, check Promotions or Spam.
              </p>
            </div>
          ) : (
            <form onSubmit={onSubmit} noValidate>
              <p className="pr-6 text-[0.75rem] font-medium uppercase tracking-[0.14em] text-accent">
                Free 2-week email series
              </p>
              <p className="mt-2 pr-6 text-[1.0625rem] leading-snug text-white">
                Get your marketing off your plate, without hiring a team.
              </p>
              <p className="mt-2 text-[0.8125rem] leading-relaxed text-fg-muted">
                Four short lessons over two weeks, then one useful email a
                month. Unsubscribe any time.
              </p>

              <div className="absolute left-[-9999px]" aria-hidden>
                <label htmlFor="signup-website">Website</label>
                <input id="signup-website" name="website" tabIndex={-1} autoComplete="off" />
              </div>

              <div className="mt-4 grid gap-2.5">
                <input
                  name="name"
                  autoComplete="given-name"
                  placeholder="First name (optional)"
                  aria-label="First name"
                  maxLength={80}
                  className="w-full rounded-xl border border-line bg-white/[0.02] px-3.5 py-2.5 text-[0.9375rem] text-white placeholder:text-fg-subtle focus:border-accent/60 focus:outline-none"
                />
                <input
                  name="email"
                  type="email"
                  required
                  autoComplete="email"
                  placeholder="you@company.com"
                  aria-label="Email"
                  maxLength={200}
                  className="w-full rounded-xl border border-line bg-white/[0.02] px-3.5 py-2.5 text-[0.9375rem] text-white placeholder:text-fg-subtle focus:border-accent/60 focus:outline-none"
                />
              </div>

              <label className="mt-3 flex items-start gap-2.5 text-[0.75rem] leading-relaxed text-fg-muted">
                <input
                  type="checkbox"
                  name="consent"
                  required
                  className="mt-0.5 h-4 w-4 shrink-0 accent-[#22c55e]"
                />
                <span>
                  Yes, email me the series and occasional updates. I&apos;ve read the{" "}
                  <a href="/privacy" className="underline underline-offset-2 hover:text-white">
                    privacy notice
                  </a>
                  .
                </span>
              </label>

              {status === "error" ? (
                <p role="alert" className="mt-3 text-[0.8125rem] text-red-400">
                  {error}
                </p>
              ) : null}

              <button
                type="submit"
                disabled={status === "sending"}
                className="mt-4 inline-flex h-10 w-full items-center justify-center gap-2 rounded-full bg-accent text-[0.9375rem] font-medium text-ink transition-colors hover:bg-accent-soft disabled:opacity-60"
              >
                {status === "sending" ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <>
                    Send me lesson one
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          )}
        </motion.aside>
      ) : null}
    </AnimatePresence>
  );
}
