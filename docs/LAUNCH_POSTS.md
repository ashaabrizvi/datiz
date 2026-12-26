# Launch posts (drafts)

For you to edit and post. Nothing here is posted automatically.

Before posting:

- Replace `[link]` with the live address: https://datizdaily.com once the domain works, or the workers.dev address until then.
- Open the link you are posting on your phone in a private window and play it once. Before 1 January that is `/sample`. From 1 January it is `/today`.
- Before any post, finish all of `docs/DOMAIN_SWITCH.md` 3.3 and raise the email limit. Until then, email sign up and password reset do not work for the public. If it is not ready, launch with Google sign in only.
- The first puzzle opens at midnight in each reader's own time zone. New York gets it at 10:30 in the morning India time, Los Angeles at 13:30.
- Link previews on LinkedIn and X use UTC time. If you post `/today` before 5:30 am India time on 1 January, the preview still says "Daily puzzles launch 1 January". Post after that.
- LinkedIn does not format code. Post the query as an image, with this alt text: SQL query that calculates a refund rate per store. Its WHERE clause keeps only orders with status refunded.
- `[...]` marks a line only you can write. Fill it in or delete it.

## Every day from 2 January: yesterday's puzzle

Open `[link]/daily-card`, after 13:30 India time. Save the image, copy the post text, and paste the image description as the alt text on LinkedIn.

## 1. LinkedIn, 30 or 31 December (teaser)

Say you ask an AI for the refund rate per store, and it writes this:

```
SELECT store_id,
       100.0 * SUM(CASE WHEN status = 'refunded' THEN 1 ELSE 0 END)
             / COUNT(*) AS refund_rate
FROM   orders
WHERE  status = 'refunded'
GROUP BY store_id;
```

It runs. No error. And every store in the result has a refund rate of 100%.

Can you see why?

I built a daily puzzle for spotting mistakes like this. It is called Datiz, and it starts on 1 January.

One query, one subtle bug, about 60 seconds a day. Free.

You can pick your answer and see the fix here: [link]/sample

Answer in the comments if you got it.

**First comment, a few hours later:** WHERE runs before the counts. It keeps only refunded orders, so the top and the bottom of the fraction count the same rows. Stores with no refunds disappear. Take the status filter out of WHERE and the rate is right.

## 2. LinkedIn, 1 January (launch)

Datiz is live today.

AI tools write a lot of SQL now. Some of it looks right, runs without an error, and still gives the wrong number.

Datiz is one short puzzle a day for catching that:

1. Read what the business asked for.
2. Read the query an AI wrote for it. There is one subtle bug.
3. Pick what is wrong. Then see the fix, and why AI tends to make that mistake.

Everyone gets the same puzzle each day. It takes about 60 seconds. You can play without signing up.

It starts with SQL. Python, Excel and business cases come later.

[One or two sentences on why you built it, in your own words. For example, a wrong number you once nearly sent. Keep employer and client details out.]

Today's puzzle: [link]/today

If you play, tell me your time, and tell me if a puzzle felt unfair. I read every reply.

## 3. X, 1 January

**Main post**

AI can write SQL that runs without errors and still gives the wrong number.

Datiz is a daily puzzle for catching it. One query, one subtle bug, about 60 seconds.

Free, no sign up needed. Today's puzzle:
[link]/today

**Reply 1**

How it works: you see the request, the tables and the query an AI wrote. Pick what is wrong with it. Then you get the fix and why AI makes that mistake.

**Reply 2**

It starts with SQL. Python, Excel and business cases come later. Tell me which one you want first.

## 4. Short message for friends and groups

I made a small daily puzzle for people who work with data. An AI wrote a SQL query with one bug, and you have to spot it. Takes about a minute, no sign up. Today's puzzle: [link]/today. Tell me if anything is confusing.

## 5. LinkedIn, 4 to 8 January (follow up)

Use only real numbers. Skip this post if you do not have them yet.

Datiz has been live for [number] days.

Puzzles have been answered [number] times so far. The hardest was puzzle [number]: only [number]% of answers were right.

[One sentence on the bug in that puzzle, once its day has passed.]

Today's puzzle: [link]/today

## Replies to have ready

- **Is it free?** Yes. The daily puzzle and your streak stay free.
- **I missed a day. Can I still play it?** Yes, for 7 days, at [link]/past. Late answers do not change your streak.
- **Do I need an account?** No. Without one, your streak stays in your browser. With a free account, your streak counts from the day you join and works on every device. Correct answers on the puzzle's own day also earn XP.
- **Does an AI check my answer?** No. Each puzzle has one correct answer, set in advance and tested on sample data. Your pick is checked against it.
- **Which SQL is it?** Standard SQL that reads like Postgres. You read queries, you do not write them yet.
- **When do Python and Excel come?** No date yet. SQL first.
