# Client portal

A private workspace for clients at `workwithbalzee.com/portal`. Nothing on the
site links to it, it isn't in the sitemap, and every portal page is marked
`noindex` (meta tag and `X-Robots-Tag` header). The signup card is hidden there.

## How a client gets in

1. Bal emails the client the link `https://workwithbalzee.com/portal`.
2. The client enters their email. If it's on the allowlist, they get a sign-in
   link from hello@workwithbalzee.com (sent through Resend). It works for 15 minutes.
   Anyone else sees the same message ("If you're a client, a link is on its
   way"), so nobody can find out which emails are clients.
3. The link signs them in for 30 days (a signed, httpOnly cookie that only the
   `/portal` pages receive). "Sign out" ends it early.

## Setup (Vercel → Settings → Environment Variables)

| Variable | What to put |
| --- | --- |
| `PORTAL_SECRET` | A long random string. Generate one with `openssl rand -base64 32`, or use a password manager's generator (32+ characters). Changing it signs everyone out. |
| `PORTAL_CLIENTS` | Who may sign in: `email:client-slug` pairs, separated by commas. e.g. `owner@everydayorder.com:everyday-order, ops@everydayorder.com:everyday-order` |
| `PORTAL_FROM` | Optional. The sender name and address for the sign-in email. Defaults to `ONBOARDING_FROM`, then `Bal from Balzee <hello@workwithbalzee.com>`. |

`RESEND_API_KEY` is already set for the contact form; the portal reuses it.
After changing any of these, redeploy so the change takes effect.

### Why the allowlist is an env var and not a Brevo list

- Client emails stay out of the code repo, and out of the marketing tool.
  Putting clients on a Brevo list risks them landing in a nurture automation by
  mistake.
- Each email also needs to know *which* client portal it opens. An env var
  holds that in one line; in Brevo it would need a custom contact attribute.
- Sign-in doesn't depend on Brevo being reachable.

The trade-off: adding or removing a client means editing the variable and
redeploying (a minute in Vercel). Removing an email locks that person out at
once after the redeploy, even if they're still signed in.

## Updating a client's content

Each client has one file in `src/content/portal/`, e.g. `everyday-order.ts`.
Edit the lists there and push. Sections:

- `activity`: the "Recent activity" list on the welcome page.
- `calendar`: Content Calendar entries (date, title, channel, status).
- `approvals`: Approval Center items. Items with status `review` or `changes`
  show under "Waiting for you"; the rest under "Done".
- `reports`: Marketing Reports, each with a summary and optional metric tiles.
- `seo`: tracked keywords and recommendations.

Statuses: `ready`, `review`, `in-progress`, `scheduled`, `approved`,
`changes`, `published`. Any item can have a `link` (Canva, Drive, Notion,
Looker Studio...) that opens in a new tab, which is the easiest way to share
the actual files.

`everyday-order.ts` currently holds the sample content from the mockup.
Replace it before sending that client their link.

## Adding a new client

1. Copy `src/content/portal/everyday-order.ts` to `src/content/portal/<slug>.ts`,
   then change the `slug`, `name` and content.
2. Import it in `src/content/portal/index.ts` and add it to the `clients` list.
3. Add `their@email.com:<slug>` to `PORTAL_CLIENTS` in Vercel and redeploy.

## Local testing

Put `PORTAL_SECRET` and `PORTAL_CLIENTS` (with a test email) in `.env.local`
and run `npm run dev`. Outside production no email is sent: the sign-in link
is printed in the terminal running the dev server.

## Notes

- Sign-in links aren't single-use: one link can be reused until its 15 minutes
  run out. That keeps the setup free of a database, and it means email
  security scanners that open links can't use the link up first.
- Each email can request at most one link a minute.
