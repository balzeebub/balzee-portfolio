import { ArrowUpRight, Check } from "lucide-react";
import { site } from "@/lib/site";
import { Section } from "@/components/ui/Section";
import { SectionHeading } from "@/components/ui/SectionHeading";
import { Reveal, Stagger, StaggerItem } from "@/components/ui/Reveal";
import { ButtonLink } from "@/components/ui/Button";

/*
 * Systems that run today. Keep every line here true: the nutrition series is
 * the only client AI work so far, the rest runs Bal's own brands. The point of
 * the section is to show working systems instead of claiming results.
 */
const systems = [
  {
    name: "AI video production",
    where: "Client wellness brand + my crypto brand",
    steps: [
      "Topic idea",
      "Script with sources",
      "AI voice",
      "Lip-synced character",
      "Captions & music",
      "Finished video",
    ],
    proof: "40+ episodes across two animated series",
    href: "#work",
    hrefLabel: "Watch episodes",
  },
  {
    name: "Marketing data & reporting",
    where: "Zentro Visuals, my design studio",
    steps: [
      "Meta + Google data",
      "Local database",
      "Weekly report",
      "AI interpretation",
      "Owner approves priorities",
    ],
    proof: "Runs automatically every Monday",
    href: "#work",
    hrefLabel: "See the report",
  },
  {
    name: "Lead intake & booking",
    where: "This website",
    steps: [
      "Six-step questionnaire",
      "Answers checked",
      "Formatted email to inbox",
      "Calendar with details pre-filled",
    ],
    proof: "Live now, try it yourself",
    href: site.calendly,
    hrefLabel: "Open the intake",
  },
];

const offers = [
  "AI video and voiceover production for your brand",
  "Content repurposing: one long video into a week of posts",
  "Weekly marketing reports that write themselves",
  "AI scripting with your brand voice and compliance rules built in",
  "Lead intake forms that land in your inbox, organised",
  "Prompt libraries and SOPs your team can run without me",
];

export function AiSystems() {
  return (
    <Section id="ai">
      <SectionHeading
        layout="split"
        index="04"
        eyebrow="AI systems"
        title="I don't just use AI. I build systems with it."
        description="Each of these started as a manual job and became something that runs on its own. They power my own brands and a client series today, and they're the same systems I'd set up for your business."
      />

      <Stagger
        spotlight
        className="mt-20 grid gap-5 lg:mt-24 lg:grid-cols-3 lg:gap-6"
      >
        {systems.map((system) => (
          <StaggerItem
            key={system.name}
            as="article"
            spotlight
            className="surface group relative flex flex-col overflow-hidden rounded-2xl border border-line bg-ink-raised p-8 transition-[border-color,translate,scale,box-shadow] duration-500 ease-[cubic-bezier(0.22,1,0.36,1)] hover:-translate-y-1 hover:border-line-strong hover:shadow-[0_28px_64px_-36px_rgba(0,0,0,0.95)] motion-reduce:hover:translate-y-0"
          >
            <p className="text-[0.75rem] font-medium uppercase tracking-[0.14em] text-accent">
              {system.where}
            </p>
            <h3 className="mt-3 text-[1.375rem] text-white">{system.name}</h3>

            <ol className="mb-8 mt-7 space-y-2.5">
              {system.steps.map((step, i) => (
                <li
                  key={step}
                  className="flex items-center gap-3 text-[0.9375rem] text-fg-muted"
                >
                  <span className="grid h-6 w-6 shrink-0 place-items-center rounded-full border border-line text-[0.6875rem] text-fg-subtle transition-colors duration-500 group-hover:border-accent/40 group-hover:text-accent">
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>

            <div className="mt-auto flex flex-wrap items-center justify-between gap-3 border-t border-line pt-6">
              <span className="rounded-full bg-accent/12 px-2.5 py-1 text-[0.75rem] font-medium text-accent">
                {system.proof}
              </span>
              <a
                href={system.href}
                className="inline-flex items-center gap-1 text-[0.875rem] text-fg-muted underline-offset-4 transition-colors hover:text-white hover:underline"
              >
                {system.hrefLabel}
                <ArrowUpRight className="h-3.5 w-3.5" strokeWidth={2} />
              </a>
            </div>
          </StaggerItem>
        ))}
      </Stagger>

      <Reveal delay={0.1}>
        <div className="mt-6 grid gap-10 rounded-2xl border border-line bg-ink-raised p-8 lg:grid-cols-[1.2fr_1fr] lg:gap-16 lg:p-10">
          <div>
            <h3 className="text-[1.375rem] text-white">
              What I can set up for you
            </h3>
            <ul className="mt-6 grid gap-x-8 gap-y-3.5 sm:grid-cols-2">
              {offers.map((offer) => (
                <li
                  key={offer}
                  className="flex items-start gap-3 text-[0.9375rem] leading-relaxed text-fg-muted"
                >
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent/14">
                    <Check className="h-3 w-3 text-accent" strokeWidth={2.5} />
                  </span>
                  {offer}
                </li>
              ))}
            </ul>
          </div>

          <div className="flex flex-col justify-between gap-8 border-t border-line pt-8 lg:border-l lg:border-t-0 lg:pl-16 lg:pt-0">
            <p className="type-body text-fg-muted">
              Straight answer: most of these systems run my own businesses,
              which means I paid for every mistake before a client could. You
              get a setup that has already been tested and documented, plus a
              person who checks every output before it ships.
            </p>
            <div>
              <ButtonLink href={site.calendly} size="lg">
                Talk about an AI project
                <ArrowUpRight
                  className="h-4.5 w-4.5 transition-[transform,translate,scale] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] group-hover/btn:translate-x-0.5 group-hover/btn:-translate-y-0.5"
                  strokeWidth={2}
                />
              </ButtonLink>
            </div>
          </div>
        </div>
      </Reveal>
    </Section>
  );
}
