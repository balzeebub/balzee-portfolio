/**
 * Every client portal, by slug. To add a client: copy everyday-order.ts to a
 * new file, change its slug, name and content, import it here and add it to
 * the list. Then add their email(s) to PORTAL_CLIENTS as `email:slug`.
 */
import type { PortalClient } from "./types";
import { everydayOrder } from "./everyday-order";

export type { PortalClient } from "./types";

const clients: PortalClient[] = [everydayOrder];

export function getClient(slug: string): PortalClient | null {
  return clients.find((client) => client.slug === slug) ?? null;
}
