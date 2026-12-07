import { brevoConfigured, sendEmail, upsertContact } from "@/lib/brevo";
import { contactAcknowledgement, intakeAcknowledgement } from "@/lib/emails";
import { site } from "@/lib/site";

/**
 * After a form submission has reached Bal: put the person on the PROSPECTS
 * list and send them a personal acknowledgement.
 *
 * Best effort on purpose. The submission itself already succeeded and Bal has
 * it, so a Brevo hiccup is logged rather than shown to the visitor as a failure.
 */
export async function acknowledge(
  input:
    | { kind: "intake"; email: string; name: string; business: string }
    | { kind: "contact"; email: string; name: string; company?: string },
): Promise<void> {
  if (!brevoConfigured()) {
    console.info(`[acknowledge] Brevo not configured; skipped ${input.kind}`);
    return;
  }

  const email = input.email.trim().toLowerCase();
  const message =
    input.kind === "intake"
      ? intakeAcknowledgement({ name: input.name, business: input.business })
      : contactAcknowledgement({ name: input.name });

  const results = await Promise.allSettled([
    upsertContact({
      email,
      lists: ["PROSPECTS"],
      attributes: {
        FIRSTNAME: input.name.split(/\s+/)[0] ?? "",
        SOURCE: input.kind === "intake" ? "booking-form" : "contact-form",
        ...(input.kind === "intake"
          ? { COMPANY: input.business }
          : input.company
            ? { COMPANY: input.company }
            : {}),
      },
    }),
    sendEmail({ to: { email, name: input.name }, ...message, replyTo: site.email }),
  ]);

  for (const result of results) {
    if (result.status === "rejected") {
      console.error(`[acknowledge] ${input.kind} step failed`, result.reason);
    }
  }
}
