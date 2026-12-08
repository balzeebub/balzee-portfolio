import type { Metadata } from "next";
import { site } from "@/lib/site";
import { Container } from "@/components/ui/Container";

export const metadata: Metadata = {
  title: "Privacy notice",
  description: `How ${site.brand} handles the details you share through this site.`,
  alternates: { canonical: "/privacy" },
};

const updated = "December 2026";

const sections: { heading: string; body: React.ReactNode }[] = [
  {
    heading: "Who I am",
    body: (
      <>
        This site is run by {site.name}, a marketing virtual assistant based in
        the {site.location}. Questions about your data go to{" "}
        <a href={`mailto:${site.email}`}>{site.email}</a>.
      </>
    ),
  },
  {
    heading: "What I collect",
    body: (
      <ul>
        <li>
          <strong>Email sign-up:</strong> your email address, first name if you
          give it, and when you agreed to receive emails.
        </li>
        <li>
          <strong>Contact and booking forms:</strong> what you type in, such as
          your name, business, email and answers about your marketing.
        </li>
        <li>
          <strong>Booked calls:</strong> the time of your call and the name and
          email you gave Calendly.
        </li>
      </ul>
    ),
  },
  {
    heading: "Why, and what you’ll receive",
    body: (
      <ul>
        <li>
          If you sign up: a free 14-day email series (one short email a day), then about
          one email a month for six months.
        </li>
        <li>
          If you send a form: a reply from me and a short confirmation email.
        </li>
        <li>
          If you book a call: reminders the day before and an hour before.
        </li>
        <li>
          After a call, if we don&apos;t end up working together, I may send an
          occasional follow-up. Every marketing email has an unsubscribe link.
        </li>
      </ul>
    ),
  },
  {
    heading: "Who processes it",
    body: (
      <>
        Your details are stored and emails are sent through Brevo (email
        platform). Form notifications reach me through Resend, calls are
        scheduled with Calendly, and the site is hosted on Vercel. I don&apos;t sell
        or share your details with anyone else.
      </>
    ),
  },
  {
    heading: "How long I keep it",
    body: (
      <>
        Until you unsubscribe or ask me to delete it. Inactive contacts are
        removed after the email sequence ends and a further 12 months with no
        contact.
      </>
    ),
  },
  {
    heading: "Your rights",
    body: (
      <>
        You can unsubscribe at any time from the link in any email. You can
        also ask me to show, correct or delete what I hold about you by
        emailing <a href={`mailto:${site.email}`}>{site.email}</a>. I follow
        the Philippine Data Privacy Act of 2012 and respond within 30 days.
      </>
    ),
  },
];

export default function PrivacyPage() {
  return (
    <div className="pt-32 pb-28 md:pt-40">
      <Container>
        <div className="mx-auto max-w-[44rem]">
          <p className="type-label text-accent">Privacy notice</p>
          <h1 className="mt-4 text-[clamp(2rem,4vw,3rem)] leading-tight text-white">
            What happens to your details
          </h1>
          <p className="mt-4 text-[0.875rem] text-fg-subtle">Last updated {updated}</p>

          <div className="mt-12 space-y-10 type-body text-fg-muted [&_a]:text-white [&_a]:underline [&_a]:underline-offset-4 [&_li]:mt-2 [&_strong]:text-white [&_ul]:list-disc [&_ul]:pl-5">
            {sections.map((section) => (
              <section key={section.heading}>
                <h2 className="text-[1.25rem] text-white">{section.heading}</h2>
                <div className="mt-3">{section.body}</div>
              </section>
            ))}
          </div>
        </div>
      </Container>
    </div>
  );
}
