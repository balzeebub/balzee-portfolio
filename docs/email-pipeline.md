# Email pipeline: workwithbalzee.com

How leads get in, what they receive, and how to set it up. Brevo (free plan) stores the contacts and runs the long sequences; the site itself sends acknowledgements and meeting reminders.

## The flow

| Who | How they get in | What they receive | Runs in |
|---|---|---|---|
| Visitor | Signup card (bottom corner, 1.5 s into every visit until they subscribe), ticks the consent box | Days 1–14, one short email a day, then one email a month for six months | Brevo automation "Leads series" |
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
   - **Leads series.** Entry: *contact added to list* `Leads`. Steps: Day 1 → wait 1 day → Day 2 → wait 1 day → … → Day 14 → wait 16 days → Monthly 1 → wait 30 days → Monthly 2 … → Monthly 6. Exit condition: contact is in `Prospects` or `Booked` (they've raised their hand, so stop the sequence).
   - **Not a fit.** Entry: *contact added to list* `Not a fit`. Steps: Thank-you → wait 30 days → Monthly 1 → wait 30 days … → Monthly 6.
6. **You:** **SMTP & API → API keys → Generate** a key. In Vercel → balzee-portfolio → Settings → Environment Variables (Production), add:
   `BREVO_API_KEY`, `BREVO_SENDER_EMAIL=hello@workwithbalzee.com`, `BREVO_SENDER_NAME=Bal from Balzee`, `BREVO_LIST_LEADS`, `BREVO_LIST_PROSPECTS`, `BREVO_LIST_BOOKED` (the IDs from step 4).
7. **You:** Calendly → **Integrations → API & Webhooks → Personal access tokens → Generate**. Add it in Vercel as `CALENDLY_TOKEN`.
8. Redeploy (any push to `main` does it), then run one test of each path.

Until steps 6–7 are done, the signup card shows "Sign-ups are paused" instead of pretending to work, forms still reach you as before, and no acknowledgements or reminders are sent.

## Email copy (paste into Brevo)

Write like a person, not a brand: plain text style, one link per email, signed "Bal". Use `{{ contact.FIRSTNAME | default: "there" }}` for the name.

### Leads series (14 days, one email a day)

Every email teaches one thing the reader can do today, with a real example to copy. The aim: by Day 14 they've fixed their profile, posted better content and spotted what to automate, for free, and they can see what having Bal do it would be like.

#### Part 1: Fix your profile (Days 1–3)

**Day 1. Subject: Your bio has 3 seconds. Here's the formula I use.**
Preview: Plus three before-and-after examples you can copy.
Hi {{name}},
Thanks for signing up. For the next 14 days I'll send you one practical marketing fix a day. Not theory: something you can open your phone and do in under 20 minutes, with an example to copy.
We start with your bio, because it's the first thing anyone reads after they tap your name. Most bios describe the business. A good bio tells a stranger why they should care.
Here's the formula I use. Four lines:
- Line 1: who you help and what you help them get
- Line 2: proof (years, results, reviews, a number)
- Line 3: where you work, if location matters
- Line 4: one clear next step, pointing at your link
Before: "Real estate agent. Love what I do! DM for inquiries."
After:
- Helping first-time buyers in Austin get the keys without the stress
- 140+ homes sold · 5.0 on Google
- Austin & Round Rock
- Free buyer checklist ↓
Before: "Homemade cakes and pastries 🍰"
After:
- Custom cakes for birthdays and weddings in Cebu
- Order 3 days ahead · 600+ happy parties
- Pickup or same-day delivery
- See prices & order ↓
Do this today: rewrite your bio with the four lines. If you can't fill in line 2 yet, use what you have: years in business, number of clients, a short review quote.
Tomorrow: the field most people waste, and the three posts that should sit at the top of your profile.

**Day 2. Subject: The profile field Instagram actually searches**
Preview: Your name field, your link, and your three pinned posts.
Hi {{name}},
Yesterday was your bio. Today, three quick fixes around it that most businesses skip.
1. Your name field. On Instagram, the name field (the bold line above your bio, not your @username) is searchable. Put what you do and where in it, not just your name.
- "Maria Santos" → "Maria | Austin Realtor"
- "Sweet Layers" → "Sweet Layers | Cebu Cakes"
Someone searching "Austin realtor" can now find you. It takes 30 seconds.
2. Your link. Have one main link and make it go somewhere that matches your bio's last line. If your bio says "Free buyer checklist ↓", the link should open the checklist, not your homepage. If you need several links, use a simple link page with three options at most: book / see prices / contact. More choices means fewer clicks.
3. Your pinned posts. You can pin three posts to the top of your grid. Most people leave whatever got the most likes. Pin these instead:
- Who you are: a short intro video or photo with "Hi, I'm..." and what you do
- Proof: a client result, a testimonial or a before-and-after
- How to work with you: your offer, prices or process, and how to get started
A new visitor now gets the whole story in three taps.
Do this today: update your name field, check where your link goes, and choose your three pins. If you don't have one of the three posts yet, note it. We'll make it later this week.
Tomorrow: your highlights, and the five every business should have.

**Day 3. Subject: The 5 highlights every business profile needs**
Preview: What goes in each one, in what order, with an example.
Hi {{name}},
Highlights sit right under your bio, and they're where curious visitors go next. They work like the menu of your website. The trouble is most are named "Random", "2023" or a row of emojis, so nobody taps them.
Here are the five I set up for clients, left to right:
- Start here: who you are, who you help, what makes you different. 3 to 5 slides.
- Services: what you offer, one slide each, with a price or "starting at" if you can.
- Results: reviews, screenshots of nice messages, before-and-afters, sold signs.
- FAQ: the questions people ask before buying, answered one per slide.
- Book: how to get started, step by step, ending with your link or "DM me START".
Example for a cleaning business: Start here → Services (regular, deep clean, move-out) → Results (before-and-after photos, 5-star reviews) → FAQ (Do I need to be home? What products do you use?) → Book.
Three tips that make them work:
- Keep names to one or two words so they don't get cut off
- Use plain covers in your brand colour with a simple icon, so the row looks tidy
- Put the newest and best slides first. People rarely tap past the third one
Do this today: rename or create your five highlights. You don't need perfect content in each yet. Two good slides per highlight is enough to start.
That's your profile fixed. Tomorrow we move to what you post, starting with the four types of content and what each one does for you.

#### Part 2: What to post (Days 4–7)

**Day 4. Subject: The 4 types of content (and why you need all of them)**
Preview: Entertaining, educational, proof and storytelling, with post ideas for each.
Hi {{name}},
If your posts feel random, it's usually because there's no mix. Each type of content does a different job, and a profile that only does one of them stalls.
1. Entertaining: gets you seen. People share things that make them laugh or nod.
- A relatable "things clients say" video, a trend with your own twist, a day-in-the-life with a funny moment.
2. Educational: makes you the expert. People save things that teach them something.
- "3 mistakes first-time buyers make", "How to store a cake overnight", "What a deep clean actually includes".
3. Proof (testimonials and results): makes people trust you.
- A client review on screen, a before-and-after, a short clip of a happy customer, a sold sign with the story behind it.
4. Storytelling: makes people like you and remember you.
- Why you started, a job that went wrong and how you fixed it, a client's journey from first message to finished result.
A simple weekly mix to start with: 1 entertaining, 2 educational, 1 proof, 1 story. Five posts, each with a clear job.
Do this today: write down one idea for each of the four types. That's next week's content started.
Tomorrow: the first line of every post, and 10 hooks you can copy.

**Day 5. Subject: 10 hooks you can steal for your next post**
Preview: The first line decides whether anyone reads the rest.
Hi {{name}},
Most good posts fail in the first second. The first line of a caption, or the first two seconds of a video, is the only part everyone sees. If it doesn't give a reason to stop, nothing after it matters.
Here are 10 hook templates. Fill in the blanks with your business:
- "Stop doing ___ if you want ___."
- "3 things I wish every ___ knew before ___."
- "This is what ___ actually costs in [your city]."
- "The biggest mistake I see ___ make."
- "Here's how we ___ in [short time]."
- "You don't need ___ to ___."
- "Before you ___, watch this."
- "What [price] gets you at [your business]."
- "A client asked me ___. Here's my honest answer."
- "POV: you finally ___."
Examples:
- Real estate: "Stop waiting for prices to drop if you want to buy this year."
- Bakery: "What ₱2,500 gets you in a custom cake."
- Cleaning: "The biggest mistake I see people make before a move-out clean."
For videos, put the hook as text on screen in the first frame too. Most people watch with the sound off.
Do this today: take the four ideas from yesterday and give each one a hook from this list.
Tomorrow: how to test your content so you know what works instead of guessing.

**Day 6. Subject: Stop guessing what to post. Run a 2-week test.**
Preview: The numbers to watch, and the ones to ignore.
Hi {{name}},
Likes feel good but tell you very little. To know what's working, run a small test and watch the right numbers.
The 2-week test:
- Post 3 times a week for 2 weeks, rotating the four content types from Day 4
- Keep everything else the same: similar times, similar length, same style of cover
- After 2 weeks, compare the posts side by side in your insights
What to look at, in this order:
- Shares: people sending it to a friend. Your best sign of reach.
- Saves: people keeping it for later. Your best sign of value.
- Profile visits and link taps: people wanting more. Your best sign of interest.
- DMs and enquiries: people ready to talk. The one that pays the bills.
How to read it:
- Lots of shares, few enquiries? Great for reach. Add a soft call to action (Day 9).
- Lots of saves? Make more of that topic. It's what your audience wants to learn.
- Profile visits but no enquiries? Your profile isn't converting. Go back to Days 1 to 3.
Then do more of what won and drop what didn't. Repeat every month and your content gets better on evidence, not feelings.
Do this today: open your insights, pick your three best posts from the last 90 days by shares and saves (not likes), and note what type each one was.
Tomorrow: how one video becomes five posts.

**Day 7. Subject: One video, five posts**
Preview: How to get a week of content out of a single recording.
Hi {{name}},
The fastest way to post consistently is to stop making every post from scratch. Record once, then cut it up.
Say you record a 3-minute video answering "What does buying your first home actually cost?" From that one recording:
- Reel 1: the hook and the biggest surprise cost, 20 to 30 seconds
- Reel 2: a second point from the same video, with a different hook
- Carousel: the full list of costs as 6 simple slides
- Story: a poll ("Did you know about closing costs?") linking to the reel
- Caption or email: the full answer written out, ending with your checklist link
Five pieces, one afternoon of filming. A few tips for the recording:
- Film in good window light, phone at eye level, in short sections so it's easy to cut
- Say each point as a complete sentence so every clip makes sense on its own
- Add on-screen captions. Most people watch on mute
This is most of what I do for clients: they record once, I turn it into a week or two of edited posts, captions included.
Do this today: pick your best-performing topic from yesterday and plan one recording that could become at least three posts.
Tomorrow: writing captions that people actually read to the end.

#### Part 3: Captions and reach (Days 8–10)

**Day 8. Subject: The caption structure I use for clients**
Preview: Hook, value, proof, next step. With a before and after.
Hi {{name}},
A caption has one job: get the right person to take one small step. Here's the structure I use for almost every post:
- Hook: the first line, from Day 5
- Value: the useful part, in short lines with space between them
- Proof: one line that shows you know what you're talking about
- Soft call to action: one small, easy next step
Before:
"New listing!! 🏡 Beautiful 3 bed home in a great neighbourhood. Contact us for more details. #realestate #home #dreamhome"
After:
"This 3-bed sold in 6 days. Here's why it didn't sit.
1. We priced it with recent sales on the same street, not the asking prices around it.
2. Photos were done before it went live, not after the first week.
3. We answered every enquiry within the hour.
We've used the same plan for 140+ homes in Austin.
Thinking of selling next year? Comment 'PLAN' and I'll send you the checklist."
Same house, same post. The second one gives a reason to read, teaches something, shows proof and asks for one easy thing.
Keep it skimmable: short lines, one idea per line, and a line break between sections. Emojis are fine as markers, not as decoration on every word.
Do this today: rewrite the caption of your last post with this structure, and use it for your next one.
Tomorrow: the soft call to action, and 10 you can copy.

**Day 9. Subject: 10 soft CTAs that don't sound salesy**
Preview: How to ask for the next step without "DM me now!!!"
Hi {{name}},
"DM for inquiries" and "Book now!" ask for too much too soon. Most people reading aren't ready to buy. A soft call to action asks for something small, which is why more people do it.
Here are 10 you can use:
- "Save this for your next ___."
- "Send this to a friend who's about to ___."
- "Comment 'GUIDE' and I'll send it to you."
- "Which one would you pick, 1 or 2?"
- "Questions about ___? Ask in the comments. I answer every one."
- "Full checklist is in my bio."
- "Want me to look at yours? Send me a message with the word 'CHECK'."
- "Follow for part 2 tomorrow."
- "If this is you, you'll like what's in my highlights under 'Start here'."
- "Prices and availability are in the link in my bio."
Which one to use depends on the post:
- Entertaining post: share or follow
- Educational post: save, or comment a keyword for the full guide
- Proof post: link in bio or send a message
- Story post: a question that invites a reply
The "comment a keyword" ones work especially well because each comment can trigger an automatic DM with your link. More on that in a few days.
Do this today: add a soft call to action to your next three posts, matched to the content type.
Tomorrow: hashtags, and why you need far fewer than you think.

**Day 10. Subject: You don't need 30 hashtags**
Preview: Use 3 to 5, and put your keywords where they actually count.
Hi {{name}},
Thirty hashtags under every post doesn't make it reach more people. It mostly makes the caption look spammy. Instagram's own advice has been to use 3 to 5 relevant hashtags, and what matters more now is keywords: search on Instagram and TikTok leans on the words in your caption and profile, much like Google reads a page.
How to pick your 3 to 5:
- 1 to 2 niche tags: what the post is about (#firsttimehomebuyer, #customcakes)
- 1 to 2 local tags: where you work (#austinrealestate, #cebucakes)
- 1 branded tag, if you use one (#sweetlayerscebu)
Skip huge tags like #love, #business or #realestate. Millions of posts go up under them every day, so yours disappears in minutes.
Where keywords matter more:
- In the first line of your caption: "First-time buyer tips for Austin" beats "Big news!!"
- In on-screen text on your videos
- On TikTok, in what you say out loud too
- In your name field (Day 2) and bio
Example. Instead of 25 hashtags under a cake photo:
"Custom 2-tier birthday cake in Cebu, buttercream with fresh flowers.
#customcakes #cebucakes #birthdaycake"
Do this today: go back to your last three posts. Swap the hashtag wall for 3 to 5 targeted tags, and add one keyword to the first line.
That's the content side done. Tomorrow we look at the work behind it, starting with the tasks that quietly eat your week.

#### Part 4: Work smarter, not with a bigger team (Days 11–14)

**Day 11. Subject: The tasks you do every week that a system could do for you**
Preview: A 10-minute audit that shows where your hours go.
Hi {{name}},
You've now got a better profile and a plan for content. The problem most owners hit next is time. Not because marketing is hard, but because it's buried under small, repeated tasks.
Here's a 10-minute audit. Write down everything you did this week that wasn't the actual work you're paid for. Then put each task into one of four groups:
- Automate: the same steps every time, no thinking needed. Replying "here are my prices", sending a booking link, reminders, posting at a set time, moving form entries into a spreadsheet.
- Template: almost the same every time. Quote emails, onboarding instructions, review requests, caption formats.
- Hand off: needs skill, but not you. Editing videos, designing posts, scheduling, reports.
- Keep: only you can do it. Sales calls, decisions, client relationships, your expertise.
Most owners find that half their list sits in the first two groups. Those hours don't need a person at all. They need a system set up once.
Do this today: do the audit. Count how many hours a week sit in "Automate" and "Template". Keep the list. Tomorrow I'll show you how to clear the first group.

**Day 12. Subject: 5 automations you can set up this week**
Preview: Simple ones, most of them free, that save hours every month.
Hi {{name}},
Here are five automations I set up for almost every client. None of them need code, and most work on free plans.
1. Instant replies to common questions. Instagram and Facebook let you save replies and set up frequently asked questions in the inbox. "How much is it?" gets your price guide in one tap. Meta Business Suite has this built in.
2. Comment-to-DM. When someone comments a keyword like "GUIDE" (Day 9), a tool like ManyChat sends them the link by DM automatically. Your post works for you while you sleep.
3. Booking without the back-and-forth. A Calendly or similar booking link instead of "when are you free?". It sends confirmations and reminders on its own, so fewer no-shows.
4. Every enquiry in one place. Connect your website form or lead form to a Google Sheet or CRM with Zapier or Make. Each new enquiry lands in a list and gets an instant "thanks, here's what happens next" email.
5. Review requests after every job. A message that goes out a few days after you finish, asking for a review with a direct link. More reviews, zero remembering.
Plus the obvious one: schedule your posts ahead in Meta Business Suite instead of posting live every day.
Set these up once and they run every day without you. That's the "Automate" group from yesterday's audit, mostly cleared.
Do this today: pick the one automation that would save you the most time and set it up. Most take under an hour.
Tomorrow: why this means you probably don't need a team of assistants.

**Day 13. Subject: You don't need 5 VAs. You need 1 who automates.**
Preview: How one person plus good systems covers what a whole team used to.
Hi {{name}},
When marketing and admin pile up, the usual answer is to hire more help: someone for the inbox, someone for posting, someone for follow-ups, someone for reports. That's a lot of people doing repetitive work, and a lot of time spent managing them.
Here's the same week, done differently:
- Inbox replies: saved replies and automatic answers take the common questions. A person handles the real conversations.
- Posting: content is batched and scheduled a week or two ahead. Nobody has to remember to post.
- Lead follow-up: form → spreadsheet → instant email → reminder if there's no reply. Nothing slips.
- Bookings: a booking link with automatic confirmations and reminders.
- Reviews: requested automatically after every job.
- Reports: insights pulled into one simple summary every month.
What's left needs a person who thinks: the content plan, filming direction, editing, writing captions that sound like you, spotting what's working, handling the tricky messages. That's the operator's job, and it's where a good assistant should spend their hours.
So the question isn't "how many people do I need?" It's "what can run on its own, and who's running the rest?" One skilled person with the right systems usually covers what three or four people did by hand, for less, with fewer mistakes.
Do this today: look at your audit from Day 11. Next to each "Hand off" task, write whether it really needs a person, or just a system plus a quick check.
Tomorrow is the last email. I'll show you how it all fits together.

**Day 14. Subject: What you've built in 14 days (and what I'd do next)**
Preview: The last email in the series, and an open invitation.
Hi {{name}},
This is the last email in the series. If you've followed along, look at what you've done in two weeks:
- A bio, name field, link, pinned posts and highlights that tell a stranger who you help and what to do next
- A content mix, hooks and a test to show what your audience actually wants
- A way to get five posts from one recording
- Captions with a clear structure and a soft call to action, and hashtags that make sense
- An audit of your week, and at least one automation running
That's the same groundwork I set up when I start with a new client. You've now seen exactly how I work.
The difference is time. Doing all of this every week, on top of running a business, is where most owners get stuck. That's the part I take off your plate: the content plan, editing, captions, scheduling, reporting and the automations that keep it running, so it happens whether or not you have a free afternoon.
If you'd like that, book a free 30-minute discovery call: https://workwithbalzee.com/book
Before we talk, I'll go through your profile myself and bring the first three things I'd fix. You'll leave the call with those, whether we work together or not.
Or just reply to this email and tell me which of the 14 fixes you're stuck on. I read every reply.
From here, I'll send one useful email a month.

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
