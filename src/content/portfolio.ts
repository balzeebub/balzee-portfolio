export type PortfolioCategory =
  | "Video Editing"
  | "Social Media"
  | "Graphic Design"
  | "Landing Pages"
  | "AI Workflow";

export const portfolioCategories: PortfolioCategory[] = [
  "Video Editing",
  "Social Media",
  "Graphic Design",
  "Landing Pages",
  "AI Workflow",
];

export type Project = {
  title: string;
  client: string;
  category: PortfolioCategory;
  description: string;
  tags: string[];
  metric: string;
  /** Aspect ratio of the preview tile. */
  ratio: "portrait" | "landscape" | "square";
  /**
   * Optional path to a real image in /public. Leave undefined to render the
   * generated placeholder artwork instead.
   */
  image?: string;
  /**
   * Optional YouTube link — accepts watch, youtu.be and shorts URLs. When set,
   * the card opens the video in a modal, and if no `image` is given the video's
   * thumbnail becomes the card artwork automatically.
   */
  video?: string;
};

export const projects: Project[] = [
  // ---------------------------------------------------------------- video --
  // No `image` on these three on purpose: the card falls back to the YouTube
  // thumbnail for the linked video.
  {
    title: "Luxury Listing Walkthroughs",
    client: "eXp Realty",
    category: "Video Editing",
    description:
      "A repeatable reel format for high-value listings — cold open on the best room, beat-matched cuts, on-screen specs and an agent sign-off.",
    tags: ["Premiere Pro", "Reels", "Real Estate"],
    metric: "Repeatable reel format",
    ratio: "portrait",
    video: "https://youtube.com/shorts/YqXlh7RhfYs?feature=share",
  },
  {
    title: "Agent Authority Series",
    client: "Pacific Realty Group",
    category: "Video Editing",
    description:
      "Weekly talking-head shorts turning market updates into scroll-stopping clips with dynamic captions and B-roll overlays.",
    tags: ["CapCut", "Shorts", "Captions"],
    metric: "12 videos / month",
    ratio: "portrait",
    video: "https://youtube.com/shorts/4LmOGRxOos0?feature=share",
  },
  {
    title: "Talking head sales",
    client: "Falcon Storage",
    category: "Video Editing",
    description:
      "An educational talking-head video explaining storage options, pricing, and best practices, edited with dynamic captions and clean visuals to keep viewers engaged.",
    tags: ["Colour grade", "Audio clean-up"],
    metric: "Educational explainer",
    ratio: "landscape",
    video: "https://youtube.com/shorts/qQBcT8dVGic",
  },

  // --------------------------------------------------------------- social --
  {
    title: "Full-Channel Management",
    client: "Everyday Order",
    category: "Social Media",
    description:
      "End-to-end management across Instagram and Facebook — calendar, publishing, community replies and a monthly performance readout.",
    tags: ["Instagram", "Meta Suite", "Reporting"],
    metric: "End-to-end channel ownership",
    ratio: "square",
    image: "/portfolio/images/Full-Channel Management.png",
  },
  {
    title: "30-Day Content Calendar",
    client: "Pacific Realty Group",
    category: "Social Media",
    description:
      "A pillar-based calendar mixing listings, market insight, testimonials and behind-the-scenes so the feed never reads as one long ad.",
    tags: ["Strategy", "Calendar", "Notion"],
    metric: "5 posts / week sustained",
    ratio: "landscape",
    image: "/portfolio/images/30-Day Content Calendar.png",
  },
  {
    title: "Engagement Sprint",
    client: "eXp Realty",
    category: "Social Media",
    description:
      "A two-week comment and DM push targeting local buyer conversations, with saved-reply templates handed over to the team.",
    tags: ["Community", "DM funnel"],
    metric: "Two-week sprint",
    ratio: "square",
    image: "/portfolio/images/Engagement Sprint.png",
  },

  // --------------------------------------------------------------- design --
  {
    title: "Listing Graphics System",
    client: "Realty of America",
    category: "Graphic Design",
    description:
      "A locked template kit — just-listed, open house, price drop and sold — so any agent can produce on-brand assets in minutes.",
    tags: ["Canva", "Templates", "Brand system"],
    metric: "18 reusable templates",
    ratio: "square",
    image: "/portfolio/images/Listing Graphics System.png",
  },
  {
    title: "Educational Carousels",
    client: "Everyday Order",
    category: "Graphic Design",
    description:
      "Ten-slide carousels breaking down buyer questions into plain language, designed for saves and shares rather than likes.",
    tags: ["Carousel", "Editorial layout"],
    metric: "10-slide carousels",
    ratio: "portrait",
    image: "/portfolio/images/Educational Carousels.png",
  },
  {
    title: "Paid Ad Creative Set",
    client: "Pacific Realty Group",
    category: "Graphic Design",
    description:
      "Six creative variants built for split-testing — hook, colour and proof rotated while the layout system stays consistent.",
    tags: ["Meta Ads", "A/B variants"],
    metric: "6 ad variants",
    ratio: "landscape",
    image: "/portfolio/images/Paid Ad Creative Set.png",
  },

  // -------------------------------------------------------------- landing --
  {
    title: "Buyer Lead Capture Page",
    client: "eXp Realty",
    category: "Landing Pages",
    description:
      "A single-purpose page pairing a neighbourhood guide offer with a short form — built to load fast and convert cold traffic.",
    tags: ["Lead magnet", "Copy", "Design"],
    metric: "Lead magnet page",
    ratio: "landscape",
    image: "/portfolio/images/Buyer Lead Capture Page.png",
  },
  {
    title: "Service Booking Page",
    client: "Everyday Order",
    category: "Landing Pages",
    description:
      "Clear offer, transparent pricing tiers and one obvious call to action, wired straight into the client's booking calendar.",
    tags: ["Booking flow", "Pricing"],
    metric: "Booking flow",
    ratio: "landscape",
    image: "/portfolio/images/Service Booking Page.png",
  },
  {
    title: "Open House Registration",
    client: "Realty of America",
    category: "Landing Pages",
    description:
      "A mobile-first RSVP page with automated reminder emails, replacing the clipboard-at-the-door sign-in sheet.",
    tags: ["Mobile-first", "Automation"],
    metric: "Mobile-first RSVP",
    ratio: "square",
    image: "/portfolio/images/Open House Registration.png",
  },
   // ---------------------------------------------------------- ai workflow --
  // Real outputs from systems that run today. The nutrition series is client
  // work (brand not named); the crypto series and ZentroOS are Bal's own.
  {
    title: "AI-Animated Nutrition Series",
    client: "Wellness brand",
    category: "AI Workflow",
    description:
      "A recurring animated host who explains nutrition science in under a minute. I turn the owner's topic ideas into scripts backed by two or three credible sources, then produce the AI voice, lip sync, motion graphics and captions through a scripted pipeline.",
    tags: ["AI voice", "Lip sync", "Scripted pipeline"],
    metric: "20 episodes produced",
    ratio: "portrait",
    image: "/portfolio/images/ai-nutrition-coffee.jpg",
    video: "/portfolio/videos/ai-nutrition-coffee.mp4",
  },
  {
    title: "Nutrition Series: Humor Format",
    client: "Wellness brand",
    category: "AI Workflow",
    description:
      "Same character and pipeline in a sketch format: a talking snack as the foil, a punchline, then one useful takeaway. One system, several content styles.",
    tags: ["Character animation", "Comedy", "Captions"],
    metric: "Education + humor formats",
    ratio: "portrait",
    image: "/portfolio/images/ai-nutrition-serving-size.jpg",
    video: "/portfolio/videos/ai-nutrition-serving-size.mp4",
  },
  {
    title: "AI Crypto-Education Series",
    client: "Balzeebub (my brand)",
    category: "AI Workflow",
    description:
      "A Taglish crypto-basics series hosted by an illustrated version of me. The narration is an AI clone of my own voice, lip-synced to 36 mouth shapes, with word-timed captions, sound effects and music. The whole toolchain is free to run.",
    tags: ["Voice cloning", "Lip sync", "Taglish"],
    metric: "20+ episodes produced",
    ratio: "portrait",
    image: "/portfolio/images/ai-crypto-ep001.jpg",
    video: "/portfolio/videos/ai-crypto-ep001.mp4",
  },
  {
    title: "Crypto Series: Trading From Zero",
    client: "Balzeebub (my brand)",
    category: "AI Workflow",
    description:
      "Part of a 30-day trading-from-zero calendar. Scripts are researched against a source library, and every diagram animates in time with the narration.",
    tags: ["Research", "Explainer", "Motion graphics"],
    metric: "30-day content calendar",
    ratio: "portrait",
    image: "/portfolio/images/ai-crypto-candlesticks.jpg",
    video: "/portfolio/videos/ai-crypto-candlesticks.mp4",
  },
  {
    title: "AI Marketing Operating System",
    client: "Zentro Visuals (my studio)",
    category: "AI Workflow",
    description:
      "Every Monday, Instagram, Facebook and Google Analytics data is collected into a local database and a weekly report is written automatically, with each figure labelled as platform data, a calculation or an AI interpretation. Nine AI skills cover planning, design, video, SEO and publishing, and each one waits for my approval before anything goes live.",
    tags: ["Claude", "Meta data", "Python", "Scheduled task"],
    metric: "Runs every Monday",
    ratio: "landscape",
    image: "/portfolio/images/zentro-weekly-report.jpg",
  },
  {
    title: "Client Intake & Booking Automation",
    client: "Balzee (this website)",
    category: "AI Workflow",
    description:
      "When a prospect fills in my intake or contact form, their answers are checked, formatted and emailed to my inbox within seconds, with reply-to set to them. Straight after the intake, my Calendly opens with their name and email already filled in, so booking a call takes one click. If delivery ever fails, the visitor sees an error instead of a fake confirmation.",
    tags: ["Resend", "Calendly", "Next.js"],
    metric: "Live on this site",
    ratio: "landscape",
    image: "/portfolio/images/intake-automation.jpg",
  },
  {
    title: "AI Workflow",
    client: "Balzeebub",
    category: "AI Workflow",
    description:
      "An AI-powered workflow designed to automate repetitive tasks, connect tools, and turn manual processes into streamlined systems.",
    tags: ["AI", "Automation", "Workflow"],
    metric: "33s workflow demo",
    ratio: "landscape",
    video: "https://www.youtube.com/watch?v=kJ9cZxq5j20",
  },
];


