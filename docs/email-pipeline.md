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

**Monthly 1. Subject: A small marketing fix you can make this week**
Preview: Make it easier for potential customers to understand what you offer.
Hi {{name}}, here's a small marketing task you can do this week: make your main offer easier to understand. Pick one service you want more people to ask about. Look at how you describe it on your website or social media. Does it explain who it's for, what problem it helps with, and what someone should do next? If it only lists the service, try adding those missing details. For example, instead of simply saying "Social Media Management," you could write: "I help busy small business owners stay active online through planned, consistent social media content." Then check whether the next step is obvious. Should someone send you a message, fill out a form, or book a consultation? Make that action easy to find. You don't need to redo your entire website. Start with one offer and make it clearer. Small improvements like this can make it easier for the right people to understand how you can help.
Bal

**Monthly 2. Subject: The AI tools I actually use (and where I don't)**
Hi {{name}}, people ask what's in my AI toolkit, so here's the honest version. I use AI for first drafts of scripts and captions, voiceover for explainer content, rough cuts and b-roll ideas, and turning one long piece into several short ones. I don't use it for anything that needs your judgement: what to promise customers, replies to complaints, or final approval of anything public. Every AI draft gets a human edit before it ships. If you're curious what that would look like for your business, just reply and ask.
Bal

**Monthly 3. Subject: A 15-minute audit of your own account**
Hi {{name}}, set a timer for 15 minutes and open your main social account. 1) Read your bio: would a stranger know what you sell and who it's for? 2) Look at your last 9 posts: how many tell someone what to do next? 3) Find your three best posts of the year: what do they have in common? 4) Check when you last posted. Write down one fix for each. That's your marketing to-do list for the month, and it's usually more useful than any new tactic.
Bal

**Monthly 4. Subject: How much time is slipping through the cracks?**
Preview: A few simple automations can help you stay on top of enquiries and follow-ups.
Hi {{name}}, running a small business means wearing a lot of hats. Sometimes, a new enquiry comes in while you're busy with a customer, or someone books a call and the reminder gets forgotten. It's easy for these little things to slip through the cracks. That's where automation helps. It takes care of repetitive steps so you spend less time chasing tasks and more time running your business. For example, when someone fills out a contact form on your website, an automatic email can confirm you've received their enquiry and let them know what happens next. You can also set up an automatic reminder before a scheduled call, so both you and the potential customer know when it's coming up. These are simple systems, but they help reduce missed enquiries, forgotten follow-ups, and unnecessary admin. You still handle the personal conversations. Automation just makes sure the important steps don't get overlooked. Have a task you wish would take care of itself? Reply and tell me about it.
Bal

**Monthly 5. Subject: The one number worth checking weekly**
Hi {{name}}, most dashboards show you twenty numbers. The one I'd check every week is how many people took the next step: clicked the link, sent a message, booked a call. Followers, likes and views are useful for spotting what to make more of, but they don't pay the bills on their own. Pick your "next step" number, write it down every Friday, and judge your content by whether it moves.
Bal

**Monthly 6. Subject: Last one from me, {{name}}**
Hi {{name}}, this is the last email in this series. If handing off your marketing has been on your mind, I'd be glad to talk it through on a free 30-minute call, no pitch deck, just your situation and what I'd do: {{site}}/book. If now's not the time, no problem at all. You can unsubscribe with the link below, or just ignore this and I won't keep emailing. Thanks for reading these.
Bal

### Not a fit
**Thank-you. Subject: Thanks for the chat, {{name}}**
Hi {{name}}, thanks again for taking the time to talk. Even if now isn't the right time to work together, I really enjoyed hearing about your business. I'll send a useful email about once a month. If things change, just reply to any of them and I'll pick it straight back up. Wishing you a great quarter.
Bal
