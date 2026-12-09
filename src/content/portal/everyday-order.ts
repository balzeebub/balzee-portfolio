import type { PortalClient } from "./types";

/*
 * Sample content taken from the portal mockup. Replace it with the real
 * calendar, approvals, reports and SEO notes before sending Everyday Order
 * their link.
 */
export const everydayOrder: PortalClient = {
  slug: "everyday-order",
  name: "Everyday Order",

  activity: [
    { title: "December content batch", status: "ready", date: "2026-12-08" },
    { title: "January content strategy", status: "review", date: "2026-12-05" },
    { title: "Weekly marketing report", status: "ready", date: "2026-12-01" },
  ],

  calendar: [
    { date: "2026-12-12", title: "Holiday gift guide carousel", channel: "Instagram", status: "scheduled" },
    { date: "2026-12-15", title: "Behind the scenes reel", channel: "Instagram", status: "ready" },
    { date: "2026-12-18", title: "Last shipping day reminder", channel: "Email", status: "in-progress" },
    { date: "2026-12-22", title: "Customer story post", channel: "Facebook", status: "review" },
  ],

  approvals: [
    { title: "January content strategy", type: "Strategy doc", status: "review", due: "2026-12-14", notes: "Three themes for January. Pick the one you like best." },
    { title: "Customer story post", type: "Carousel", status: "review", due: "2026-12-16" },
    { title: "December content batch", type: "12 posts", status: "approved" },
  ],

  reports: [
    {
      title: "Weekly marketing report",
      period: "Nov 24 – Nov 30, 2026",
      summary: "Reach grew on Instagram after the reels push. Email open rate held steady.",
      metrics: [
        { label: "Reach", value: "18.4k", change: "+12%" },
        { label: "Engagement rate", value: "4.1%", change: "+0.6 pts" },
        { label: "Email open rate", value: "42%", change: "0%" },
        { label: "Website visits", value: "2,310", change: "+8%" },
      ],
    },
  ],

  seo: {
    keywords: [
      { term: "home organization services", position: 14, volume: 1900, change: "+3" },
      { term: "pantry organization ideas", position: 22, volume: 4400, change: "+5" },
      { term: "professional organizer near me", position: 31, volume: 8100, change: "-2" },
    ],
    recommendations: [
      { title: "Add a FAQ section to the services page", detail: "Answers common questions and targets question-style searches.", priority: "high" },
      { title: "Compress homepage images", detail: "The homepage loads slowly on mobile. Smaller images would help rankings.", priority: "medium" },
      { title: "Write one blog post a month", detail: "Start with pantry organization, which has the highest search volume.", priority: "low" },
    ],
  },
};
