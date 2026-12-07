# Email pipeline: workwithbalzee.com

How leads get in, what they receive, and how to set it up. Brevo (free plan) stores the contacts and runs the long sequences; the site itself sends acknowledgements and meeting reminders.

## The flow

| Who | How they get in | What they receive | Runs in |
|---|---|---|---|
| Visitor | Signup card (bottom corner, after 12 s or half a scroll), ticks the consent box | Lessons 1–4 over two weeks (days 0, 3, 7, 10), then one email a month for six months | Brevo automation "Leads series" |
| Fills a form | Contact form or the `/book` questionnaire | Personal acknowledgement right away ("excited to meet you"), added to **Prospects** | Site (`lib/acknowledge.ts`) |
| Books a call | Picks a time in the Calendly step of `/book` | Reminder 24 h before and 1 h before (Calendly sends its own confirmation) | Site (`/api/booked`) via Brevo scheduled sends |
| Not a fit after the call | **You** move them to the **Not a fit** list in Brevo | Thank-you email, then the monthly emails for six months | Brevo automation "Not a fit" |

Free-plan limits to know: 300 emails a day, up to 2,000 contacts inside automations, and a small "Sent with Brevo" footer on marketing emails.

### Known limits
- Reminders only cover calls booked through the site's `/book` page. A call booked from your Calendly link directly gets Calendly's own emails only.
- If someone cancels or reschedules, the reminders already queued still go out (Calendly only notifies other tools on paid plans). The reminders include the reschedule link, and you can delete a queued email in Brevo under **Transactional → Logs** if needed.
- Nobody is emailed just for visiting. People enter the pipeline only by signing up or sending a form, which is what keeps these emails legal and out of spam.

## Setup (one time)

Steps marked **you** need your accounts or your keys. I can do the rest in your browser once you're signed in.

1. **You:** create a free Brevo account at brevo.com.
2. **Senders, domains & IPs → Domains → Add a domain:** `workwithbalzee.com`. Brevo shows DNS records (a Brevo code, DKIM and DMARC). Add them in Cloudflare (DNS for workwithbalzee.com). Then **Senders → Add sender:** name `Bal from Balzee`, email `hello@workwithbalzee.com`. Set the reply-to address on campaigns to your Gmail.
3. **Contacts → Settings → Contact attributes:** add these as *Text*: `SOURCE`, `CONSENT_AT`, `COMPANY`, `MEETING_AT`, `MEETING_EVENT` (`FIRSTNAME` exists already).
4. **Contacts → Lists:** create `Leads`, `Prospects`, `Booked`, `Not a fit`. Note each list's ID number.
5. **Automations → Create → Custom workflow**, twice:
   - **Leads series.** Entry: *contact added to list* `Leads`. Steps: Lesson 1 → wait 3 days → Lesson 2 → wait 4 days → Lesson 3 → wait 3 days → Lesson 4 → wait 20 days → Monthly 1 → wait 30 days → Monthly 2 … → Monthly 6. Exit condition: contact is in `Prospects` or `Booked` (they've raised their hand, so stop the sequence).
   - **Not a fit.** Entry: *contact added to list* `Not a fit`. Steps: Thank-you → wait 30 days → Monthly 1 → wait 30 days … → Monthly 6.
6. **You:** **SMTP & API → API keys → Generate** a key. In Vercel → balzee-portfolio → Settings → Environment Variables (Production), add:
   `BREVO_API_KEY`, `BREVO_SENDER_EMAIL=hello@workwithbalzee.com`, `BREVO_SENDER_NAME=Bal from Balzee`, `BREVO_LIST_LEADS`, `BREVO_LIST_PROSPECTS`, `BREVO_LIST_BOOKED` (the IDs from step 4).
7. **You:** Calendly → **Integrations → API & Webhooks → Personal access tokens → Generate**. Add it in Vercel as `CALENDLY_TOKEN`.
8. Redeploy (any push to `main` does it), then run one test of each path.

Until steps 6–7 are done, the signup card shows "Sign-ups are paused" instead of pretending to work, forms still reach you as before, and no acknowledgements or reminders are sent.

## Email copy (paste into Brevo)

Write like a person, not a brand: plain text style, one link per email, signed "Bal". Use `{{ contact.FIRSTNAME | default: "there" }}` for the name.

### Leads series

**Lesson 1 (day 0). Subject: The 3 marketing jobs you should stop doing yourself**
Hi {{name}}, thanks for signing up. Over the next two weeks I'll send four short lessons on getting your marketing done without it eating your evenings.
Lesson 1: most owners I work with spend their marketing hours on three jobs that don't need them: editing video, scheduling posts and replying to routine comments. They need your judgement for maybe 10 minutes a week, not five hours. This week, write down every marketing task you did and how long it took. Circle the ones where your personal input actually mattered. Everything else is a job you can hand off or systemise. Next lesson: turning one video into a week of posts.
Bal

**Lesson 2 (day 3). Subject: One video, a week of content**
Hi {{name}}, the fastest win in marketing is repurposing. One 3-minute video can become a reel, two short clips, a carousel of the key points, a caption-led post and an email. The trick is planning for it: when you film, say three clear points out loud, so each one can stand alone as a clip. I run this as a repeatable system for clients and my own brands, with AI doing the first drafts and a human editing pass before anything ships. Try it with your next video and count how many posts you get. Next: a content calendar that takes two hours a month.
Bal

**Lesson 3 (day 7). Subject: A content calendar that runs on 2 hours a month**
Hi {{name}}, consistency beats brilliance. Pick 3–4 content pillars (for example: proof, education, behind the scenes, offers), give each a weekday, and batch a month in one sitting. Fill the calendar with formats you can repeat, not one-off ideas. When the calendar is full, posting becomes a checklist instead of a daily decision. If you want a starting point, reply "calendar" and I'll send you the template I use.
Bal

**Lesson 4 (day 10). Subject: Handing off marketing without losing your voice**
Hi {{name}}, the fear I hear most: "nobody else will sound like me." The fix is writing your voice down once: words you use, words you never use, three posts you love and why. With that, a good assistant (and AI tools) can draft in your voice and you approve in minutes. That's the last lesson. If you'd like to see what handing off your marketing would look like for your business, book a free 30-minute call: {{site}}/book
Bal

### Monthly (days 30–180, one each)
1. **What actually worked this month**: one tactic from a real project and why it worked.
2. **The AI tools I really use** (and what I won't use them for).
3. **A 15-minute marketing audit** you can do on your own account.
4. **Before and after**: one piece of content, the edit, and what changed.
5. **The one metric worth checking weekly**, and the ones to ignore.
6. **Still thinking about handing off your marketing?** A short note with the booking link and an easy "no thanks" unsubscribe.

### Not a fit
**Thank-you. Subject: Thanks for the chat, {{name}}**
Hi {{name}}, thanks again for taking the time to talk. Even if now isn't the right time to work together, I really enjoyed hearing about your business. I'll send a useful email about once a month. If things change, just reply to any of them and I'll pick it straight back up. Wishing you a great quarter.
Bal
