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

#### Understand

**Day 1. Subject: Why good businesses still get overlooked online**
Preview: Being good at what you do is only half of it.
Hi {{name}},
Thanks for signing up. For the next 14 days I'll send you one short email a day about getting your marketing working properly, without it taking over your week. Each one has a single idea and something small you can do with it.
Today's idea: being good at what you do isn't enough on its own.
Plenty of excellent businesses get passed over online, and it's rarely because of the work itself. It's because someone scrolling past can't tell, in a few seconds, what you do, who it's for and why you're the better choice. If they have to work that out, most won't.
So here's a quick test. Open your website or main social profile and imagine you've never heard of your business. Can you answer these three questions within five seconds?
- What do they do?
- Who is it for?
- Why should I pick them over the next option?
If any answer is fuzzy, that's where your marketing is leaking. You don't need more content yet. You need those three answers to be obvious.
Tomorrow: making sure you're attracting the customers you actually want.

**Day 2. Subject: Are you attracting the right customers?**
Preview: Marketing gets easier once you know exactly who it's for.
Hi {{name}},
A lot of marketing feels hard because it's trying to speak to everyone. When you write for everyone, it ends up meaning very little to anyone.
The fix is to get specific about who you actually want to work with. Not just anyone who might pay, but the customers you enjoy serving, who value what you do and come back.
Think of your two or three favourite customers and write down:
- What kind of business or situation they were in
- What problem made them reach out
- What they cared about most when deciding (speed, quality, price, trust)
- What they said after working with you
Patterns show up fast. Maybe your best customers are busy owners who value reliability over the lowest price. Maybe they all found you after a bad experience somewhere else.
That's who your marketing should talk to. Every post, page and email gets easier to write once you're picturing one real person instead of a crowd.
Tomorrow: your customers are already telling you what to post.

**Day 3. Subject: Your customers are already telling you what to post**
Preview: The best content ideas are hiding in your inbox.
Hi {{name}},
"What should I post?" is one of the most common marketing questions I hear. The answer is usually sitting in your inbox, your DMs and your phone calls.
Every question a customer asks is a piece of content waiting to happen. If one person asked it, many others wondered the same thing and never got in touch.
This week, keep a simple running list of:
- Questions people ask before they buy
- Worries or objections they raise
- Things they're surprised to learn
- Mistakes you see them make before they come to you
Each item can become a short post, a video or a section of your website. "How long does this take?" becomes a quick explainer. "Is it worth the price?" becomes a post on what's included and why.
This kind of content works because it's useful to the people you want to reach, and it shows you understand their situation before they've even spoken to you.
Tomorrow: why people need a reason to trust you, and how to give them one.

**Day 4. Subject: People need a reason to trust your business**
Preview: Credibility is built on proof, not promises.
Hi {{name}},
Before someone contacts you, they're quietly asking one question: can I trust this business?
Saying you're reliable or experienced doesn't answer it. Everyone says that. What answers it is proof, and you probably have more of it than you're using.
A few simple ways to show it:
- Testimonials and reviews, ideally with a name and a specific result or detail
- Behind-the-scenes content that shows real people doing real work
- Your process, so people can see how you work and what to expect
- Examples of past work, with a line on what the customer needed
One easy step this week: ask two happy customers for a short review. Most people are glad to help. They just need to be asked, and given a direct link to leave it.
Then put that proof where people make decisions: your website, your profile and the places you talk about your services.
That wraps up the first part of this series. Tomorrow we move on to improving how you present your business, starting with features versus value.

#### Improve

**Day 5. Subject: Stop talking about features. Show people the value.**
Preview: People don't buy services. They buy what changes for them.
Hi {{name}},
Most businesses describe what they do. Customers want to know what they get.
Features are the what: "weekly social media posts", "same-day service", "three revisions included". Value is the so what: what's easier, faster, less stressful or more profitable because of it.
Here's a simple way to translate one into the other. Take any service you list and add "which means..." to the end.
- "We manage your social media, which means you stop worrying about what to post every week."
- "Same-day callouts, which means a problem in the morning is sorted by the evening."
The second half of each sentence is the part your customer actually cares about. That's the part to lead with.
Try it with your top three services today. Rewrite each description so it starts with the outcome and then explains how you deliver it. It's a small change, and it usually makes your offer much easier to understand.
Tomorrow: why showing what happens after someone hires you makes them more likely to do it.

**Day 6. Subject: Show people what happens after they hire you**
Preview: Uncertainty stops more sales than price does.
Hi {{name}},
One of the biggest reasons people hesitate to get in touch isn't price. It's not knowing what happens next.
What do I need to prepare? How long will it take? Will I be chased for things? Will I know what's going on? When those questions go unanswered, "I'll think about it" is the easy option.
You can remove most of that uncertainty by simply showing your process. For example:
- Step 1: a short call to understand what you need
- Step 2: a clear plan and quote, so you know the cost upfront
- Step 3: the work, with regular updates
- Step 4: delivery, review and any changes
It doesn't need to be fancy. A short section on your website, a carousel post or a quick video walking through it is enough.
When people can picture working with you, choosing you feels less risky. It also tells them you're organised, which is exactly what most customers are hoping for.
Tomorrow: the questions your website should answer before anyone has to ask.

**Day 7. Subject: The questions your website should answer before someone contacts you**
Preview: If they have to ask, some of them won't.
Hi {{name}},
Your website is often the last stop before someone decides whether to contact you. If it leaves them with unanswered questions, plenty will leave rather than ask.
Look at your site and check that it clearly covers:
- What you offer, in plain words
- Who it's for (and who it isn't for)
- Roughly what it costs, or what affects the price
- How long things usually take
- What the process looks like
- Where you work, if location matters
- How to get in touch, and what happens after they do
A simple FAQ section goes a long way here. Use the list of customer questions from Day 3 as your starting point.
You don't have to put everything on one page, but the answers should be easy to find. The goal is that by the time someone contacts you, they already feel fairly confident you're the right fit.
That makes for better enquiries and shorter conversations, which saves you time as well.
Tomorrow: making sure local customers can actually find you.

**Day 8. Subject: Are local customers able to find your business?**
Preview: A few small fixes can make a big difference locally.
Hi {{name}},
If you serve customers in a particular area, a lot of them will find you through a quick search on Google or Maps. Showing up there isn't luck. It's mostly about keeping a few things in order.
Start with these:
- Claim and complete your Google Business Profile: services, hours, photos and a clear description
- Keep your business name, address and phone number exactly the same everywhere they appear
- Ask happy customers for reviews regularly, and reply to them, good or bad
- Add fresh photos and updates now and then so your profile looks active
Reviews matter more than most people think. They help you show up, and they're often the first thing a potential customer reads.
Pick one of these and do it this week. If your profile hasn't been touched in a while, that's probably the place to start.
That's the end of part two. Tomorrow we look at turning attention into actual customers, starting with giving people a reason to stay connected.

#### Turn attention into customers

**Day 9. Subject: Give people a reason to stay connected with your business**
Preview: Not everyone is ready to buy today. Make it easy to stay in touch.
Hi {{name}},
Most people who visit your website or profile aren't ready to buy that day. If the only option you give them is "contact us now", the rest simply leave, and you may never see them again.
A better approach is to offer something useful in exchange for staying in touch. For example:
- A short checklist or guide related to your service
- A price guide or "what to expect" sheet
- A short email series, like this one
- A small first-time offer or free consultation
The key is that it's genuinely helpful on its own. It should solve a small problem or answer a question your customers often have.
Once someone has signed up, you have a way to keep showing up with useful information until they're ready. That's far more reliable than hoping they remember you months later.
Think about one simple resource you could offer. Often it's something you already explain to customers over and over.
Tomorrow: why your existing customers are still one of your best marketing channels.

**Day 10. Subject: Why your existing customers are still an important part of your marketing**
Preview: The easiest customer to win is one you already have.
Hi {{name}},
A lot of marketing effort goes into finding new customers. Meanwhile, the people who already know and trust you often hear nothing after the job is done.
Your existing customers can bring repeat business, referrals and reviews, and they're far easier to reach than strangers. They just need to be remembered.
A few simple ways to stay relevant after a sale:
- Follow up a week or two later to check everything is going well
- Ask for a review or referral while the experience is still fresh
- Send occasional useful updates, tips or reminders related to what they bought
- Let them know first about new services or offers
None of this needs to be pushy. It's simply staying in touch like a business that cares about how things turned out.
A lot of this can also be automated, such as a follow-up email a few days after a job. It goes out on time even when you're busy.
Tomorrow: what to say to people who aren't ready to buy yet.

**Day 11. Subject: What should your marketing say to someone who's not ready to buy yet?**
Preview: Helpful beats pushy, every time.
Hi {{name}},
Most of your audience isn't ready to buy right now. They might be researching, comparing options or waiting for the right time.
If all your marketing says is "buy now" or "book today", it'll feel irrelevant to them, and they'll tune out.
For people who aren't ready yet, your marketing should help them:
- Understand their problem better
- Know what good looks like and what to avoid
- See how others in their position solved it
- Get to know how you think and work
This is sometimes called nurturing, but really it's just being useful consistently. When they are ready, you're the business they already trust.
A good balance to aim for: most of what you share should help or educate, and only some of it should ask for something. You can still mention your services. Just let the useful content do most of the work.
That's the end of part three. Tomorrow we start the final part: how all of this works together as one marketing system.

#### Build a better marketing system

**Day 12. Subject: Your marketing should work together, not separately**
Preview: Social, video, website and email work best as one system.
Hi {{name}},
Many businesses treat each part of their marketing as its own project. Social media is one thing, the website is another, email happens occasionally and video is "something we should do more of".
The problem is that they end up pulling in different directions, and each one has to start from scratch.
When they work together, each piece supports the next:
- Social media and video get attention and build familiarity
- Your website answers questions and builds trust
- Email keeps people engaged until they're ready
- Reviews and customer stories back it all up
One idea can travel through all of them. A customer question becomes a short video, the video becomes a post, the answer goes into your website FAQ, and the tip goes into your next email.
That's how you get more from less. You're not creating more content, you're getting more use out of each piece.
Have a look at your own marketing this week: is there one goal all of it is pointing towards?
Tomorrow: what consistent marketing actually looks like behind the scenes.

**Day 13. Subject: What does consistent marketing actually look like behind the scenes?**
Preview: Consistency comes from a system, not motivation.
Hi {{name}},
Consistent marketing can look effortless from the outside. Behind the scenes, it almost always comes from a system rather than motivation.
Here's roughly what keeps it running:
- Planning: a content calendar built around your goals and seasons
- Production: filming, writing and designing in batches rather than every day
- Editing: turning raw material into clear, polished posts and videos
- Organisation: a place for files, ideas and approvals so nothing gets lost
- Systems: scheduling tools and automations that publish, follow up and remind on time
- Review: checking what worked each month and adjusting
When these pieces are in place, marketing stops being a daily decision and becomes a routine. You know what's going out, when, and why.
Most owners don't struggle because they lack ideas. They struggle because there's no system around those ideas, and the business always comes first.
That's normal. It's also why so many businesses get help with exactly this part.
Tomorrow is the last email in this series.

**Day 14. Subject: You don't have to figure out your marketing alone**
Preview: The last email in the series, and an open invitation.
Hi {{name}},
This is the last email in the series. Over the past two weeks we've covered understanding your customers, presenting your business clearly, turning attention into enquiries, and building a system that keeps it all running.
If you've tried even a few of these ideas, your marketing is already in a better place.
I also know that knowing what to do and having the time to do it are two very different things. Running a business takes most of your attention, and marketing is often the first thing to slip.
That's the part I help with. I work with business owners as a hands-on marketing partner: planning, social media, video editing, design, and the systems and automations that keep it consistent, so your marketing runs without you having to run it.
If you'd like to talk through where your marketing is now and what's getting in the way, you can book a free discovery call here: https://workwithbalzee.com/book
No pressure and no hard sell. Or just reply to this email and tell me your biggest marketing challenge. I read every reply.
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
