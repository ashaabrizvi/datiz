# Metrics
Target for 31 January 2027: **300 players**, and **25% coming back within 7 days**.

## How to run these
1. Supabase > project `datiz` > **SQL Editor** > new query.
2. Paste one block and press **Run**. Every query here only reads, so you cannot break anything.
3. Save it with its heading as the name, so next time it is one click.

Run query 1 once a week. Use the others when a number in it surprises you.

## What the words mean
- **Player**: a browser that has answered at least one daily or past puzzle, signed in or not. The sample puzzle at `/sample` does not count. Browsers that block storage are not counted.
- **Came back**: the same browser answered again on a later day, at most 7 days after its first day.
- **Day**: the player's own date in queries 1 to 3. India time in queries 4 to 6.

## 1. The target
The return rate only uses players whose 7 days are over. It stays empty until 5:30 pm India time on 9 January, when the first players' 7 days are over in every country. On 31 January it covers people who first played by 22 January, or by 23 January if you run it after 5:30 pm India time. `players` counts everyone so far.

```sql
with p as (
  select props->>'first_day' as first_day, props->'play_day' as play_day, props->'back_in_week' as back
  from public.events
  where name = 'puzzle_answered' and props->>'first_day' >= '2027-01-01'
),
done as (
  -- First days whose 7 days are over everywhere.
  select * from p where first_day <= to_char(now() at time zone 'UTC' - interval '8 days 12 hours', 'YYYY-MM-DD')
)
select
  (select count(*) from p where play_day = '1') as players,
  300 as players_target,
  (select count(*) from done where play_day = '1') as players_with_7_days_over,
  (select count(*) from done where play_day = '2' and back = 'true') as came_back,
  (select round(100.0 * count(*) filter (where play_day = '2' and back = 'true')
    / nullif(count(*) filter (where play_day = '1'), 0), 1) from done) as came_back_percent,
  25 as came_back_target;
```

## 2. People who played each day
`new_players` played for the first time that day. `returning` had played on an earlier day.

```sql
select
  props->>'day' as day,
  count(*) as players,
  count(*) filter (where props->'play_day' = '1') as new_players,
  count(*) filter (where props->'play_day' <> '1') as returning,
  count(*) filter (where props->'signed_in' = 'true') as signed_in
from public.events
where name = 'puzzle_answered' and props->>'day' >= '2027-01-01'
group by 1
order by 1 desc;
```

## 3. How many came back within 7 days, by first day
Read it as: of the people who first played on this day, how many came back. The newest rows are still growing until `week_over` is true.

```sql
select
  props->>'first_day' as first_day,
  count(*) filter (where props->'play_day' = '1') as new_players,
  count(*) filter (where props->'play_day' = '2' and props->'back_in_week' = 'true') as came_back,
  round(100.0 * count(*) filter (where props->'play_day' = '2' and props->'back_in_week' = 'true')
    / nullif(count(*) filter (where props->'play_day' = '1'), 0), 1) as came_back_percent,
  props->>'first_day' <= to_char(now() at time zone 'UTC' - interval '8 days 12 hours', 'YYYY-MM-DD') as week_over
from public.events
where name = 'puzzle_answered' and props->>'first_day' >= '2027-01-01'
group by 1
order by 1 desc;
```

## 4. Shares
A tap on Share, Copy or Save image. It does not prove that something was posted. If sharing fails, the site copies the text instead and the tap counts as both. `people` counts one browser tab once a day.

```sql
select
  (created_at at time zone 'Asia/Kolkata')::date as day,
  count(distinct session_id) as people,
  count(*) filter (where props->>'method' = 'share') as share_taps,
  count(*) filter (where props->>'method' = 'copy') as copy_taps,
  count(*) filter (where props->>'method' = 'save') as save_taps
from public.events
where name = 'share_clicked' and created_at >= '2027-01-01 00:00+05:30'
group by 1
order by 1 desc;
```

## 5. Sign ups
Accounts and the early access list, by day.

```sql
select day, sum(account) as accounts, sum(listed) as joined_the_list
from (
  select (created_at at time zone 'Asia/Kolkata')::date as day, 1 as account, 0 as listed from public.profiles
  union all
  select (created_at at time zone 'Asia/Kolkata')::date, 0, 1 from public.waitlist
) s
where day >= '2027-01-01'
group by 1
order by 1 desc;
```

## 6. Check: the same count from accounts
Signed in players per day from saved answers, by India date. This does not depend on the browser. It can be a little higher than `signed_in` in query 2, because someone who plays first and creates an account later that day may count only here. If it is much higher on most days, some browsers are probably blocking the counts.

```sql
select
  (a.attempted_at at time zone 'Asia/Kolkata')::date as day,
  count(distinct a.user_id) as signed_in_players
from public.user_attempts a
join public.challenges c on c.id = a.challenge_id
where c.kind = 'puzzle' and a.attempted_at >= '2027-01-01 00:00+05:30'
group by 1
order by 1 desc;
```

## What these numbers cannot tell you
- One person on a phone and a laptop counts as two players. Someone who clears their browser, or uses a private window, counts as new each time.
- Some browsers delete a site's storage after a week without a visit, so someone who comes back later can count as a new player. Ad blockers can stop the counts, so some players are missing.
- Because one person can count as several players, the real return rate is probably a little higher than shown.
- Your own visits count too.
- Anyone can send fake counts to the site. If `signed_in` looks too good, compare it with query 6. There is no such check for players who are not signed in.
- Counting starts with the first puzzle. Nothing before 1 January 2027 is included.
