/**
 * Shape of one client's portal. Each client gets one file in this folder
 * (see everyday-order.ts) and an entry in index.ts.
 *
 * `link` fields are optional: put a Canva, Google Drive, Notion or Looker
 * Studio link there and the item opens it in a new tab.
 */

export type Status =
  | "ready"
  | "review"
  | "in-progress"
  | "scheduled"
  | "approved"
  | "changes"
  | "published";

export type ActivityItem = { title: string; status: Status; date?: string; link?: string };

export type CalendarItem = {
  /** ISO date, e.g. "2026-12-15". */
  date: string;
  title: string;
  /** e.g. "Instagram", "Facebook", "Email", "Blog". */
  channel: string;
  status: Status;
  link?: string;
};

export type ApprovalItem = {
  title: string;
  /** e.g. "Carousel", "Reel", "Email", "Blog post". */
  type: string;
  status: Status;
  /** ISO date the feedback is needed by. */
  due?: string;
  notes?: string;
  link?: string;
};

export type Metric = { label: string; value: string; change?: string };

export type Report = {
  title: string;
  period: string;
  summary: string;
  metrics?: Metric[];
  link?: string;
};

export type Keyword = {
  term: string;
  position?: number;
  /** Monthly searches. */
  volume?: number;
  /** e.g. "+3" or "-1" places since the last report. */
  change?: string;
};

export type Recommendation = {
  title: string;
  detail: string;
  priority: "high" | "medium" | "low";
};

export type PortalClient = {
  /** Used in PORTAL_CLIENTS to map emails to this client. Lowercase, no spaces. */
  slug: string;
  /** Shown as "Welcome, {name}." */
  name: string;
  activity: ActivityItem[];
  calendar: CalendarItem[];
  approvals: ApprovalItem[];
  reports: Report[];
  seo: { keywords: Keyword[]; recommendations: Recommendation[] };
};
