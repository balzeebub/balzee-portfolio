/**
 * Only figures Bal can stand behind: output delivered, not client outcomes.
 * `value` is animated as a count-up, `prefix`/`suffix` are rendered as-is.
 */
export type Stat = {
  value: number;
  prefix?: string;
  suffix?: string;
  decimals?: number;
  label: string;
  detail: string;
};

export const stats: Stat[] = [
  {
    value: 5,
    suffix: "+",
    label: "Years in marketing",
    detail: "Content, social media and video for clients",
  },
  {
    value: 500,
    suffix: "+",
    label: "Assets delivered",
    detail: "Videos, carousels, graphics and landing pages",
  },
  {
    value: 40,
    suffix: "+",
    label: "AI-produced episodes",
    detail: "Across two animated series, scripted to rendered",
  },
  {
    value: 24,
    suffix: "h",
    label: "Typical turnaround",
    detail: "On standard requests, same day for priorities",
  },
];

export const highlights: string[] = [
  "Same-day turnaround on priority requests",
  "Weekly reporting you can forward to a client",
  "Documented SOPs so nothing depends on memory",
  "Overlap with US business hours as standard",
];
