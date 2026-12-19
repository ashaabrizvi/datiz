-- Applies the wording fixes from the first puzzle review to puzzles already loaded by 008.
-- Generated from puzzles/sql. Only touches puzzles that are still drafts.
-- On a fresh database 008 already loads the new text, so this is a no-op there.

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$Revenue from finished orders$p$,
  question = $p$Finance wants revenue per customer from orders that are completed or shipped, placed on or after 1 Nov 2026. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","customer_id","order_date","status","amount"]}]$p$::jsonb,
  code_snippet = $p$SELECT customer_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  status = 'completed'
   OR  status = 'shipped'
  AND  order_date >= '2026-11-01'
GROUP BY customer_id;$p$,
  options = $p$[{"label":"A","text":"The date check should be > '2026-10-31', since >= on text dates also matches October.","is_correct":false},{"label":"B","text":"AND binds before OR, so completed orders from any date are counted.","is_correct":true},{"label":"C","text":"GROUP BY must also list amount, or the SUM is not allowed.","is_correct":false},{"label":"D","text":"Nothing. The filter and the grouping both match the request.","is_correct":false}]$p$::jsonb,
  explanation = $p$SQL evaluates AND before OR. The WHERE clause reads as: completed on any date, OR shipped on or after 1 Nov. Old completed orders slip in and inflate revenue. Wrapping the two status checks in parentheses, or using IN, applies the date filter to both.$p$,
  fixed_query = $p$SELECT customer_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  status IN ('completed', 'shipped')
  AND  order_date >= '2026-11-01'
GROUP BY customer_id;$p$,
  why_ai = $p$Models write conditions in the order the request lists them. "Completed or shipped, after a date" turns into A OR B AND C, which looks right when read aloud but is grouped differently by SQL.$p$
WHERE kind = 'puzzle' AND puzzle_number = 1 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$December sessions per tutor$p$,
  question = $p$The tutoring service wants every tutor with their number of sessions in December 2026, showing 0 for tutors who had none. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"tutors","columns":["tutor_id","tutor_name"]},{"name":"sessions","columns":["session_id","tutor_id","session_date"]}]$p$::jsonb,
  code_snippet = $p$SELECT t.tutor_name,
       COUNT(s.session_id) AS sessions
FROM   tutors t
LEFT JOIN sessions s ON s.tutor_id = t.tutor_id
WHERE  s.session_date >= '2026-12-01'
  AND  s.session_date <  '2027-01-01'
GROUP BY t.tutor_id, t.tutor_name;$p$,
  options = $p$[{"label":"A","text":"The date filter sits in WHERE, which removes tutors with no December sessions.","is_correct":true},{"label":"B","text":"COUNT(s.session_id) should be COUNT(*), so tutors with no sessions still appear.","is_correct":false},{"label":"C","text":"The end bound should be '2026-12-31', or the last day of the year is lost.","is_correct":false},{"label":"D","text":"Nothing. A LEFT JOIN already keeps tutors who have no sessions.","is_correct":false}]$p$::jsonb,
  explanation = $p$WHERE runs after the join. A tutor with no sessions at all gets NULL session columns, and a tutor whose sessions all fall outside December keeps only non-December dates. Both fail the date test, so those tutors are dropped and the LEFT JOIN acts like an INNER JOIN. Moving the date conditions into the ON clause keeps every tutor and still counts only December sessions.$p$,
  fixed_query = $p$SELECT t.tutor_name,
       COUNT(s.session_id) AS sessions
FROM   tutors t
LEFT JOIN sessions s
       ON  s.tutor_id = t.tutor_id
      AND  s.session_date >= '2026-12-01'
      AND  s.session_date <  '2027-01-01'
GROUP BY t.tutor_id, t.tutor_name;$p$,
  why_ai = $p$Models build the join first and then add filters in WHERE, because that is where filters usually go. They rarely check how a WHERE condition on the right table interacts with the NULL rows the LEFT JOIN creates.$p$
WHERE kind = 'puzzle' AND puzzle_number = 3 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$Late returns by station$p$,
  question = $p$The bike rental team wants the percentage of rentals returned late at each station, rounded to one decimal place. is_late is 1 for a late return and 0 otherwise. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"rentals","columns":["rental_id","station","bike_id","is_late"]}]$p$::jsonb,
  code_snippet = $p$SELECT station,
       ROUND(100 * SUM(is_late) / COUNT(*), 1) AS late_pct
FROM   rentals
GROUP BY station;$p$,
  options = $p$[{"label":"A","text":"COUNT(*) should be COUNT(is_late), so only flagged rentals form the base.","is_correct":false},{"label":"B","text":"ROUND should keep two decimal places, or small stations lose detail.","is_correct":false},{"label":"C","text":"GROUP BY should also list is_late, so late rentals are kept apart.","is_correct":false},{"label":"D","text":"Integer division drops the fraction before ROUND ever runs.","is_correct":true}]$p$::jsonb,
  explanation = $p$100 * SUM(is_late) and COUNT(*) are both integers, so the division throws away the remainder before ROUND ever sees it. One late rental out of three gives 33 instead of 33.3. Multiplying by 100.0 makes the division happen in decimals.$p$,
  fixed_query = $p$SELECT station,
       ROUND(100.0 * SUM(is_late) / COUNT(*), 1) AS late_pct
FROM   rentals
GROUP BY station;$p$,
  why_ai = $p$Models write the formula the way a person would on paper, where division always keeps the fraction. The ROUND call makes it look like decimals were handled, so the integer step is easy to miss.$p$
WHERE kind = 'puzzle' AND puzzle_number = 4 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'hard',
  title = $p$Latest order per cafe$p$,
  question = $p$The bakery chain wants every wholesale order listed next to that cafe's most recent order size, to spot cafes that are cutting back. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"wholesale_orders","columns":["order_id","cafe_id","order_date","loaves"]}]$p$::jsonb,
  code_snippet = $p$SELECT order_id,
       cafe_id,
       loaves,
       LAST_VALUE(loaves) OVER (
         PARTITION BY cafe_id
         ORDER BY order_date
       ) AS latest_loaves
FROM   wholesale_orders;$p$,
  options = $p$[{"label":"A","text":"ORDER BY order_date should be DESC, so the latest order lands last in the window.","is_correct":false},{"label":"B","text":"LAST_VALUE should be MAX, since the latest order has the highest date.","is_correct":false},{"label":"C","text":"With ORDER BY, the default frame stops at the current date, so it never sees later orders.","is_correct":true},{"label":"D","text":"ORDER BY needs order_id as a tie breaker, or LAST_VALUE picks a random row.","is_correct":false}]$p$::jsonb,
  explanation = $p$When a window has ORDER BY and no frame, the frame runs from the start of the partition to the current row and any rows with the same order_date. LAST_VALUE then returns the current order (or its last same-day peer), so each order is compared with itself instead of the cafe's latest order. Adding ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING lets it see the whole partition and return the true latest order.$p$,
  fixed_query = $p$SELECT order_id,
       cafe_id,
       loaves,
       LAST_VALUE(loaves) OVER (
         PARTITION BY cafe_id
         ORDER BY order_date
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS latest_loaves
FROM   wholesale_orders;$p$,
  why_ai = $p$The default frame is invisible in the query text, and LAST_VALUE reads like it means "last in the partition". Models copy the short form because it is far more common in examples than the version with an explicit frame.$p$
WHERE kind = 'puzzle' AND puzzle_number = 7 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Customers with no grooming visits$p$,
  question = $p$The dog grooming salon wants a list of registered customers who have never booked an appointment, for a welcome offer. Walk-in appointments are saved with no customer_id. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"customers","columns":["customer_id","name"]},{"name":"appointments","columns":["appointment_id","customer_id","pet_name","appt_date"]}]$p$::jsonb,
  code_snippet = $p$SELECT customer_id,
       name
FROM   customers
WHERE  customer_id NOT IN (
  SELECT customer_id
  FROM   appointments
);$p$,
  options = $p$[{"label":"A","text":"NOT IN compares only the first matching row, so repeat customers slip through.","is_correct":false},{"label":"B","text":"The subquery needs DISTINCT, or repeat bookings cause duplicate checks.","is_correct":false},{"label":"C","text":"It should INNER JOIN appointments so customers and bookings line up.","is_correct":false},{"label":"D","text":"The subquery can return NULL, so every NOT IN check fails.","is_correct":true}]$p$::jsonb,
  explanation = $p$Walk-in appointments are stored with a NULL customer_id. When the subquery returns a NULL, every NOT IN check becomes unknown instead of true, so the query returns no rows at all. NOT EXISTS, or filtering NULLs out of the subquery, gives the customers with no bookings.$p$,
  fixed_query = $p$SELECT c.customer_id,
       c.name
FROM   customers c
WHERE  NOT EXISTS (
  SELECT 1
  FROM   appointments a
  WHERE  a.customer_id = c.customer_id
);$p$,
  why_ai = $p$NOT IN is the most literal translation of "not in the list of people who booked", so models reach for it first. They seldom ask whether the key column can be NULL, because the schema alone does not say.$p$
WHERE kind = 'puzzle' AND puzzle_number = 8 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$November class revenue$p$,
  question = $p$The yoga studio wants total revenue from class bookings made in November 2026. booked_at stores the date and time of each booking. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"bookings","columns":["booking_id","member_id","booked_at","price"]}]$p$::jsonb,
  code_snippet = $p$SELECT SUM(price) AS revenue
FROM   bookings
WHERE  booked_at BETWEEN '2026-11-01' AND '2026-11-30';$p$,
  options = $p$[{"label":"A","text":"BETWEEN leaves out the first day, so the start should be '2026-10-31'.","is_correct":false},{"label":"B","text":"The end bound '2026-11-30' means 00:00 that day, so later 30 Nov bookings are lost.","is_correct":true},{"label":"C","text":"SUM(price) should be SUM(DISTINCT price), so repeat bookings count once.","is_correct":false},{"label":"D","text":"Nothing. BETWEEN includes both ends, so all of November is counted.","is_correct":false}]$p$::jsonb,
  explanation = $p$booked_at holds a date and a time. The end value '2026-11-30' means the very start of 30 Nov, so any booking later that day falls outside the range. Using booked_at >= '2026-11-01' AND booked_at < '2026-12-01' covers the whole month.$p$,
  fixed_query = $p$SELECT SUM(price) AS revenue
FROM   bookings
WHERE  booked_at >= '2026-11-01'
  AND  booked_at <  '2026-12-01';$p$,
  why_ai = $p$Models map "in November" to BETWEEN the first and last day because it reads naturally. They do not always check whether the column is a date or a timestamp, and the difference only shows on the last day.$p$
WHERE kind = 'puzzle' AND puzzle_number = 9 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Orders on the first of December$p$,
  question = $p$The flower delivery shop in New York wants the number of orders and revenue for 1 Dec 2026, by New York local time. Timestamps are stored in UTC. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","created_at_utc","amount"]}]$p$::jsonb,
  code_snippet = $p$SELECT COUNT(*)    AS orders,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-12-01'
  AND  created_at_utc <  '2026-12-02';$p$,
  options = $p$[{"label":"A","text":"The end bound should be '2026-12-01 23:59:59' to keep the range inside one day.","is_correct":false},{"label":"B","text":"Both bounds should move back 5 hours, starting at '2026-11-30 19:00:00'.","is_correct":false},{"label":"C","text":"The bounds are UTC midnights, not New York midnights.","is_correct":true},{"label":"D","text":"Nothing. Text timestamps compare correctly with >= and <.","is_correct":false}]$p$::jsonb,
  explanation = $p$The query uses midnight to midnight in UTC, which is 7 pm to 7 pm in New York. Late evening orders from 30 Nov are counted and late evening orders from 1 Dec are missed. In December New York is 5 hours behind UTC, so the local day is 05:00 on 1 Dec to 05:00 on 2 Dec in UTC.$p$,
  fixed_query = $p$SELECT COUNT(*)    AS orders,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-12-01 05:00:00'
  AND  created_at_utc <  '2026-12-02 05:00:00';$p$,
  why_ai = $p$Models turn "1 Dec" into the calendar bounds of that date and treat the time zone note as background. When they do convert, they often shift the wrong way, since the sign of the offset is easy to flip.$p$
WHERE kind = 'puzzle' AND puzzle_number = 10 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$Billed print jobs$p$,
  question = $p$The print shop wants the total amount of all jobs that were not refunded, including jobs still in progress. status stays NULL while a job is in progress. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"print_jobs","columns":["job_id","customer_id","status","amount"]}]$p$::jsonb,
  code_snippet = $p$SELECT SUM(amount) AS total
FROM   print_jobs
WHERE  status <> 'refunded';$p$,
  options = $p$[{"label":"A","text":"Jobs in progress have a NULL status, and the <> check drops NULL rows.","is_correct":true},{"label":"B","text":"The check should use != instead of <>, which some databases reject.","is_correct":false},{"label":"C","text":"SUM(amount) should be SUM(COALESCE(amount, 0)) so blanks count as zero.","is_correct":false},{"label":"D","text":"The check should be NOT LIKE 'refund%' to catch other spellings.","is_correct":false}]$p$::jsonb,
  explanation = $p$Jobs that are still in progress have no status yet, so status is NULL. NULL <> 'refunded' is unknown, not true, and WHERE keeps only rows where the condition is true. Adding OR status IS NULL brings those jobs back.$p$,
  fixed_query = $p$SELECT SUM(amount) AS total
FROM   print_jobs
WHERE  status <> 'refunded'
   OR  status IS NULL;$p$,
  why_ai = $p$In most programming languages, null != "refunded" is true, and models carry that habit into SQL. The query reads exactly like the request, so nothing looks off unless you know the column has NULLs.$p$
WHERE kind = 'puzzle' AND puzzle_number = 11 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Rental fees with add-ons$p$,
  question = $p$A bike rental shop wants total rental fees per station, counting only rentals that included at least one extra such as a helmet or lock. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"rentals","columns":["rental_id","station","fee"]},{"name":"rental_extras","columns":["rental_id","extra"]}]$p$::jsonb,
  code_snippet = $p$SELECT r.station,
       SUM(r.fee) AS total_fees
FROM   rentals r
JOIN   rental_extras e ON e.rental_id = r.rental_id
GROUP BY r.station;$p$,
  options = $p$[{"label":"A","text":"It needs a LEFT JOIN, so rentals without extras keep their fees.","is_correct":false},{"label":"B","text":"A rental with several extras matches several rows, so its fee is summed once per extra.","is_correct":true},{"label":"C","text":"Blank extras still match the join, so those rentals are counted by mistake.","is_correct":false},{"label":"D","text":"It should group by r.rental_id as well, since fees belong to rentals.","is_correct":false}]$p$::jsonb,
  explanation = $p$The join returns one row per extra, not one row per rental. A rental with a helmet and a lock appears twice, so its fee is summed twice. Use EXISTS to keep rentals that have an extra without repeating them.$p$,
  fixed_query = $p$SELECT r.station,
       SUM(r.fee) AS total_fees
FROM   rentals r
WHERE  EXISTS (
         SELECT 1 FROM rental_extras e
         WHERE  e.rental_id = r.rental_id
       )
GROUP BY r.station;$p$,
  why_ai = $p$Models reach for a JOIN whenever two tables are mentioned. They rarely check whether the joined table has one row or many per key before summing.$p$
WHERE kind = 'puzzle' AND puzzle_number = 12 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'hard',
  title = $p$Payments from active gym members$p$,
  question = $p$A gym wants the total amount each member has paid (all payments, any date), but only for members who came to at least one class in December 2026. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"payments","columns":["payment_id","member_id","paid_on","amount"]},{"name":"class_visits","columns":["visit_id","member_id","visit_date"]}]$p$::jsonb,
  code_snippet = $p$SELECT member_id,
       SUM(amount) AS total_paid
FROM (
  SELECT DISTINCT p.member_id, p.amount
  FROM   payments p
  JOIN   class_visits v ON v.member_id = p.member_id
  WHERE  v.visit_date >= '2026-12-01'
    AND  v.visit_date <  '2027-01-01'
) t
GROUP BY member_id;$p$,
  options = $p$[{"label":"A","text":"The join already gives one row per payment, so DISTINCT only hides real rows.","is_correct":false},{"label":"B","text":"DISTINCT belongs inside the sum, as SUM(DISTINCT amount) on the join.","is_correct":false},{"label":"C","text":"It needs a LEFT JOIN so payments from members without visits stay.","is_correct":false},{"label":"D","text":"DISTINCT also merges two real payments of the same amount into one.","is_correct":true}]$p$::jsonb,
  explanation = $p$The join repeats each payment once per December visit, and DISTINCT was added to undo that. But DISTINCT works on member_id and amount only, so a member who paid 40 twice is counted as paying 40 once. Filter members with EXISTS instead, so payments are never repeated and never merged.$p$,
  fixed_query = $p$SELECT p.member_id,
       SUM(p.amount) AS total_paid
FROM   payments p
WHERE  EXISTS (
         SELECT 1 FROM class_visits v
         WHERE  v.member_id = p.member_id
           AND  v.visit_date >= '2026-12-01'
           AND  v.visit_date <  '2027-01-01'
       )
GROUP BY p.member_id;$p$,
  why_ai = $p$When a join produces duplicate rows, models often add DISTINCT as a quick patch. It makes the output look clean without checking which columns actually make a row unique.$p$
WHERE kind = 'puzzle' AND puzzle_number = 14 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Plants to reorder$p$,
  question = $p$A plant shop wants a reorder list: active products in the indoor or succulent category with fewer than 5 units in stock. active is 1 for active and 0 for inactive. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"products","columns":["product_id","name","category","stock","active"]}]$p$::jsonb,
  code_snippet = $p$SELECT product_id,
       name
FROM   products
WHERE  active = 1
  AND  stock < 5
  AND  category = 'indoor'
   OR  category = 'succulent';$p$,
  options = $p$[{"label":"A","text":"AND binds before OR, so any succulent passes, whatever its stock or status.","is_correct":true},{"label":"B","text":"stock < 5 misses items with exactly 5 left, which also need reordering.","is_correct":false},{"label":"C","text":"active = 1 should be active = 'true', since the flag is a yes or no value.","is_correct":false},{"label":"D","text":"The category checks need UPPER() on both sides to match reliably.","is_correct":false}]$p$::jsonb,
  explanation = $p$SQL groups A AND B AND C OR D as (A AND B AND C) OR D. The active and stock checks only apply to indoor plants, so a well stocked or inactive succulent still lands on the list. Put the category check in parentheses, or use IN, so all conditions apply to both categories.$p$,
  fixed_query = $p$SELECT product_id,
       name
FROM   products
WHERE  active = 1
  AND  stock < 5
  AND  category IN ('indoor', 'succulent');$p$,
  why_ai = $p$Models tend to add the filters one by one and tack the second category on at the end. Each line looks correct on its own, so the missing parentheses are easy to overlook.$p$
WHERE kind = 'puzzle' AND puzzle_number = 15 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$Students per tutor$p$,
  question = $p$A tutoring service wants to know how many different students each tutor has taught. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"sessions","columns":["session_id","tutor_id","student_id","session_date"]}]$p$::jsonb,
  code_snippet = $p$SELECT tutor_id,
       COUNT(*) AS students
FROM   sessions
GROUP BY tutor_id;$p$,
  options = $p$[{"label":"A","text":"COUNT(*) also counts rows with an empty student_id, so totals run high.","is_correct":false},{"label":"B","text":"COUNT(*) counts sessions, so a student seen every week counts many times.","is_correct":true},{"label":"C","text":"It should group by student_id, so each student is counted once.","is_correct":false},{"label":"D","text":"Nothing. One row per tutor with a count is what was asked.","is_correct":false}]$p$::jsonb,
  explanation = $p$COUNT(*) counts rows, and each row is a session. A student who came three times is counted three times. COUNT(DISTINCT student_id) counts each student once per tutor.$p$,
  fixed_query = $p$SELECT tutor_id,
       COUNT(DISTINCT student_id) AS students
FROM   sessions
GROUP BY tutor_id;$p$,
  why_ai = $p$COUNT(*) is the default way models write "how many". The word "different" in the request is easy to skip when the table looks like one row per student.$p$
WHERE kind = 'puzzle' AND puzzle_number = 16 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Coffee sold by origin$p$,
  question = $p$A coffee roaster wants total kilograms sold per origin country. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"products","columns":["product_id","product_name","origin"]},{"name":"sales","columns":["sale_id","product_id","kg"]}]$p$::jsonb,
  code_snippet = $p$SELECT p.origin,
       SUM(s.kg) AS total_kg
FROM   sales s
JOIN   products p ON p.product_id = s.product_id
GROUP BY p.product_id, p.origin;$p$,
  options = $p$[{"label":"A","text":"SUM(s.kg) should be COUNT(s.kg) to measure how much each origin sold.","is_correct":false},{"label":"B","text":"Products with no sales are dropped, so their country goes missing.","is_correct":false},{"label":"C","text":"It needs ORDER BY origin, or rows for one country end up apart.","is_correct":false},{"label":"D","text":"It groups by product too, so a country with two blends gets two rows.","is_correct":true}]$p$::jsonb,
  explanation = $p$GROUP BY decides what one output row means. Grouping by product_id makes one row per product, so a country with two products shows up twice with partial totals. Group by origin alone to get one total per country.$p$,
  fixed_query = $p$SELECT p.origin,
       SUM(s.kg) AS total_kg
FROM   sales s
JOIN   products p ON p.product_id = s.product_id
GROUP BY p.origin;$p$,
  why_ai = $p$Models often add the join key to GROUP BY out of habit, to be safe with strict databases. The extra column quietly changes the grain of the result.$p$
WHERE kind = 'puzzle' AND puzzle_number = 17 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$November gym check-ins$p$,
  question = $p$A gym wants the number of check-ins per member during November 2026. checkin_at stores a date and a time. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"checkins","columns":["checkin_id","member_id","checkin_at"]}]$p$::jsonb,
  code_snippet = $p$SELECT member_id,
       COUNT(*) AS checkins
FROM   checkins
WHERE  checkin_at BETWEEN '2026-11-01' AND '2026-11-30'
GROUP BY member_id;$p$,
  options = $p$[{"label":"A","text":"The range stops at 00:00 on 30 Nov, so later check-ins that day are lost.","is_correct":true},{"label":"B","text":"The dates need an explicit time, like '2026-11-01 00:00:00', to compare with timestamps.","is_correct":false},{"label":"C","text":"Two check-ins at the same moment are counted twice, so totals run high.","is_correct":false},{"label":"D","text":"Nothing. BETWEEN includes both ends, so all of November is covered.","is_correct":false}]$p$::jsonb,
  explanation = $p$A date with no time means midnight, so the range stops at 30 Nov 00:00 and drops every check-in later that day. Use checkin_at >= '2026-11-01' AND checkin_at < '2026-12-01'.$p$,
  fixed_query = $p$SELECT member_id,
       COUNT(*) AS checkins
FROM   checkins
WHERE  checkin_at >= '2026-11-01'
  AND  checkin_at <  '2026-12-01'
GROUP BY member_id;$p$,
  why_ai = $p$BETWEEN with the first and last day reads exactly like "during November". Models write it that way without checking whether the column also holds a time of day.$p$
WHERE kind = 'puzzle' AND puzzle_number = 18 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'hard',
  title = $p$Bakery sales and waste$p$,
  question = $p$A bakery chain wants one row per store with total sales and total cost of thrown away stock, showing 0 where a store has none. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"stores","columns":["store_id","store_name"]},{"name":"sales","columns":["sale_id","store_id","amount"]},{"name":"waste","columns":["waste_id","store_id","cost"]}]$p$::jsonb,
  code_snippet = $p$SELECT st.store_id,
       COALESCE(SUM(s.amount), 0) AS total_sales,
       COALESCE(SUM(w.cost), 0)   AS total_waste
FROM   stores st
LEFT JOIN sales s ON s.store_id = st.store_id
LEFT JOIN waste w ON w.store_id = st.store_id
GROUP BY st.store_id;$p$,
  options = $p$[{"label":"A","text":"Both joins should be INNER JOIN, so stores with no waste add no blank rows.","is_correct":false},{"label":"B","text":"The totals should use SUM(DISTINCT ...) on both columns to drop the repeats.","is_correct":false},{"label":"C","text":"Every sale row is paired with every waste row, so both totals get multiplied.","is_correct":true},{"label":"D","text":"COALESCE sits outside SUM, so blank rows turn the whole total into NULL.","is_correct":false}]$p$::jsonb,
  explanation = $p$Sales and waste are both many rows per store, and joining both to stores pairs every sale with every waste entry. A store with 2 sales and 3 waste entries gets 6 rows, so sales are tripled and waste is doubled. Total each table on its own first, then join the totals to stores.$p$,
  fixed_query = $p$WITH s AS (
  SELECT store_id, SUM(amount) AS total_sales
  FROM   sales
  GROUP BY store_id
),
w AS (
  SELECT store_id, SUM(cost) AS total_waste
  FROM   waste
  GROUP BY store_id
)
SELECT st.store_id,
       COALESCE(s.total_sales, 0) AS total_sales,
       COALESCE(w.total_waste, 0) AS total_waste
FROM   stores st
LEFT JOIN s ON s.store_id = st.store_id
LEFT JOIN w ON w.store_id = st.store_id;$p$,
  why_ai = $p$Models build one query with a join per table the request names, then aggregate at the end. With two one to many joins, the row count multiplies, and the query still looks tidy.$p$
WHERE kind = 'puzzle' AND puzzle_number = 19 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$Late meal kit deliveries$p$,
  question = $p$A meal kit company wants each driver's share of late deliveries, as a decimal between 0 and 1 rounded to two places. was_late is 1 for late and 0 for on time. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"deliveries","columns":["delivery_id","driver_id","was_late"]}]$p$::jsonb,
  code_snippet = $p$SELECT driver_id,
       ROUND(SUM(was_late) / COUNT(*), 2) AS late_share
FROM   deliveries
GROUP BY driver_id;$p$,
  options = $p$[{"label":"A","text":"SUM(was_late) adds up flag values instead of counting the late rows.","is_correct":false},{"label":"B","text":"ROUND(..., 2) should be ROUND(..., 4), since two places loses detail.","is_correct":false},{"label":"C","text":"COUNT(*) should be COUNT(DISTINCT driver_id) to divide per driver.","is_correct":false},{"label":"D","text":"Both sides are whole numbers, so the division drops the fraction.","is_correct":true}]$p$::jsonb,
  explanation = $p$SUM of an integer column divided by COUNT(*) is integer division, so 1 / 4 becomes 0 before ROUND ever sees it. Every driver with some on time deliveries shows 0. Multiply by 1.0 first so the division keeps its decimals.$p$,
  fixed_query = $p$SELECT driver_id,
       ROUND(SUM(was_late) * 1.0 / COUNT(*), 2) AS late_share
FROM   deliveries
GROUP BY driver_id;$p$,
  why_ai = $p$In many languages dividing two numbers gives a decimal, and models carry that habit into SQL. The ROUND makes the query look careful about decimals, which hides the problem.$p$
WHERE kind = 'puzzle' AND puzzle_number = 20 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Total billed per plant shop customer$p$,
  question = $p$The plant shop wants the total billed per customer: item price plus shipping. Orders picked up in store have shipping_fee left empty (NULL). The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","customer_id","price","shipping_fee"]}]$p$::jsonb,
  code_snippet = $p$SELECT customer_id,
       SUM(price + shipping_fee) AS total_billed
FROM   orders
GROUP BY customer_id;$p$,
  options = $p$[{"label":"A","text":"Pickup orders should be filtered out with WHERE shipping_fee IS NOT NULL.","is_correct":false},{"label":"B","text":"It needs SUM(price) + SUM(shipping_fee), as SUM should not take an expression.","is_correct":false},{"label":"C","text":"price + shipping_fee is NULL when the fee is NULL, so SUM skips the whole order, price and all.","is_correct":true},{"label":"D","text":"Nothing. SUM skips NULLs, so a missing fee simply counts as zero.","is_correct":false}]$p$::jsonb,
  explanation = $p$Any arithmetic with NULL gives NULL, so price + shipping_fee is NULL for every pickup order. SUM then ignores those rows entirely, dropping the item price too. A customer with only pickup orders gets NULL instead of a total. Wrapping the fee in COALESCE(shipping_fee, 0) keeps the price in the sum.$p$,
  fixed_query = $p$SELECT customer_id,
       SUM(price + COALESCE(shipping_fee, 0)) AS total_billed
FROM   orders
GROUP BY customer_id;$p$,
  why_ai = $p$Models know that SUM skips NULLs and assume that makes the expression safe. They miss that the NULL is created inside the row, before SUM ever sees it.$p$
WHERE kind = 'puzzle' AND puzzle_number = 22 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'hard',
  title = $p$Revenue per store on 1 December$p$,
  question = $p$A coffee roaster with cafes in Tokyo (UTC+9) wants revenue per store for 1 Dec 2026 as a Tokyo calendar day (midnight to midnight, Tokyo time). Timestamps are stored in UTC. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","store_id","created_at_utc","amount"]}]$p$::jsonb,
  code_snippet = $p$SELECT store_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-12-01 00:00:00'
  AND  created_at_utc <  '2026-12-02 00:00:00'
GROUP BY store_id;$p$,
  options = $p$[{"label":"A","text":"It uses the UTC day. Tokyo 1 Dec runs from 15:00 UTC on 30 Nov to 15:00 UTC on 1 Dec.","is_correct":true},{"label":"B","text":"The upper bound should be <= '2026-12-01 23:59:59' so the last second of the day is kept.","is_correct":false},{"label":"C","text":"Tokyo is nine hours ahead, so both bounds move nine hours later: 09:00 UTC to 09:00 UTC.","is_correct":false},{"label":"D","text":"Nothing. The timestamps share one format, so the text comparison is exact.","is_correct":false}]$p$::jsonb,
  explanation = $p$The filter selects the UTC calendar day, but the request is for the Tokyo calendar day. Midnight in Tokyo is 15:00 UTC the day before, so the local day 1 Dec is 30 Nov 15:00 to 1 Dec 15:00 in UTC. The AI query misses early morning Tokyo orders and picks up orders from the next local day.$p$,
  fixed_query = $p$SELECT store_id,
       SUM(amount) AS revenue
FROM   orders
WHERE  created_at_utc >= '2026-11-30 15:00:00'
  AND  created_at_utc <  '2026-12-01 15:00:00'
GROUP BY store_id;$p$,
  why_ai = $p$Models turn a date in the request straight into midnight bounds on whatever timestamp column exists. The time zone in the prompt is noted but rarely applied, and when it is, the shift often goes the wrong way.$p$
WHERE kind = 'puzzle' AND puzzle_number = 23 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Students who never booked$p$,
  question = $p$The tutoring service wants a list of students who have never booked a session, to send them a welcome offer. Trial bookings have no student_id yet. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"students","columns":["student_id","name"]},{"name":"bookings","columns":["booking_id","student_id","booked_on"]}]$p$::jsonb,
  code_snippet = $p$SELECT student_id,
       name
FROM   students
WHERE  student_id NOT IN (SELECT student_id FROM bookings);$p$,
  options = $p$[{"label":"A","text":"The subquery should skip rows with no booked_on date, as those are not real bookings.","is_correct":false},{"label":"B","text":"A NULL student_id in bookings makes NOT IN return no rows at all.","is_correct":true},{"label":"C","text":"The subquery needs DISTINCT, or repeat bookings confuse the check.","is_correct":false},{"label":"D","text":"Nothing. NOT IN is the standard way to find rows with no match.","is_correct":false}]$p$::jsonb,
  explanation = $p$x NOT IN (list) means x differs from every value in the list. When the list holds a NULL, x <> NULL is unknown, so the condition is never true for any student and no one is returned. NOT EXISTS, or filtering NULLs out of the subquery, gives the right list.$p$,
  fixed_query = $p$SELECT s.student_id,
       s.name
FROM   students s
WHERE  NOT EXISTS (
  SELECT 1 FROM bookings b WHERE b.student_id = s.student_id
);$p$,
  why_ai = $p$NOT IN with a subquery is the most direct translation of "never booked", and most training examples use columns without NULLs. The model does not check whether the subquery column can be NULL.$p$
WHERE kind = 'puzzle' AND puzzle_number = 25 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Average order value for the bakery chain$p$,
  question = $p$The bakery chain wants its average order value across all orders in all stores, rounded to 2 decimals. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","store","amount"]}]$p$::jsonb,
  code_snippet = $p$WITH per_store AS (
  SELECT store,
         AVG(amount) AS avg_amount
  FROM   orders
  GROUP BY store
)
SELECT ROUND(AVG(avg_amount), 2) AS avg_order_value
FROM   per_store;$p$,
  options = $p$[{"label":"A","text":"It averages the store averages, so a small store counts as much as a big one.","is_correct":true},{"label":"B","text":"AVG should be SUM(amount) / COUNT(*) in the CTE, since AVG skips NULL amounts.","is_correct":false},{"label":"C","text":"ROUND should use 0 places, as every order amount is a whole number.","is_correct":false},{"label":"D","text":"Nothing. Grouping by store first keeps each store weighted fairly.","is_correct":false}]$p$::jsonb,
  explanation = $p$The outer AVG gives each store one vote, no matter how many orders it had. A store with a single large order pulls the result as hard as a store with many orders. The chain-wide average order value is total revenue over total orders, which is AVG(amount) over the raw rows.$p$,
  fixed_query = $p$SELECT ROUND(AVG(amount), 2) AS avg_order_value
FROM   orders;$p$,
  why_ai = $p$Models like to build answers in steps, and a per-store CTE looks tidy and reusable. Averaging those results again feels natural, but it silently changes the weighting.$p$
WHERE kind = 'puzzle' AND puzzle_number = 26 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'hard',
  title = $p$Latest ride next to every ride$p$,
  question = $p$The bike rental team wants every ride listed with the member's most recent ride date beside it, to spot members who have gone quiet. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"rides","columns":["ride_id","member_id","ride_date","minutes"]}]$p$::jsonb,
  code_snippet = $p$SELECT ride_id,
       member_id,
       LAST_VALUE(ride_date) OVER (
         PARTITION BY member_id
         ORDER BY ride_date
       ) AS last_ride_date
FROM   rides;$p$,
  options = $p$[{"label":"A","text":"LAST_VALUE should be FIRST_VALUE, because ORDER BY sorts oldest first.","is_correct":false},{"label":"B","text":"PARTITION BY should go, so the window can see every ride in the table.","is_correct":false},{"label":"C","text":"The default frame stops at the current ride's date, so it returns that ride's own date.","is_correct":true},{"label":"D","text":"Nothing. The partition holds all of the member's rides, so the last one is found.","is_correct":false}]$p$::jsonb,
  explanation = $p$With ORDER BY and no frame clause, the window frame runs from the start of the partition to the current row (plus any rows with the same ride_date). LAST_VALUE therefore returns the current ride's date, not the member's latest. Stating ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING makes the frame cover the whole partition.$p$,
  fixed_query = $p$SELECT ride_id,
       member_id,
       LAST_VALUE(ride_date) OVER (
         PARTITION BY member_id
         ORDER BY ride_date
         ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING
       ) AS last_ride_date
FROM   rides;$p$,
  why_ai = $p$Models treat PARTITION BY as "the group the function sees" and forget the frame. The default frame is rarely written out in examples, so it is easy to assume it spans the full partition.$p$
WHERE kind = 'puzzle' AND puzzle_number = 27 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Top coffees for the November feature$p$,
  question = $p$A coffee roaster will feature its three best selling coffees by bags sold in November. A coffee that ties with a featured one must be featured too. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"sales","columns":["sale_id","coffee","sale_date","bags"]}]$p$::jsonb,
  code_snippet = $p$SELECT coffee,
       SUM(bags) AS bags_sold
FROM   sales
WHERE  sale_date >= '2026-11-01'
  AND  sale_date <  '2026-12-01'
GROUP BY coffee
ORDER BY bags_sold DESC
LIMIT 3;$p$,
  options = $p$[{"label":"A","text":"ROW_NUMBER() <= 3 should replace LIMIT, so the ranking is explicit.","is_correct":false},{"label":"B","text":"Add coffee to ORDER BY as a tiebreaker so the top three are stable.","is_correct":false},{"label":"C","text":"Nothing. LIMIT 3 after ORDER BY returns exactly the top three.","is_correct":false},{"label":"D","text":"LIMIT 3 cuts off any coffee tied with the third one; use RANK() <= 3.","is_correct":true}]$p$::jsonb,
  explanation = $p$LIMIT 3 keeps exactly three rows. If a fourth coffee has the same total as the third, it is cut, and which one goes depends on the database. Ranking with RANK() and keeping rank 3 or better returns every tied coffee.$p$,
  fixed_query = $p$WITH totals AS (
  SELECT coffee,
         SUM(bags) AS bags_sold
  FROM   sales
  WHERE  sale_date >= '2026-11-01'
    AND  sale_date <  '2026-12-01'
  GROUP BY coffee
), ranked AS (
  SELECT coffee,
         bags_sold,
         RANK() OVER (ORDER BY bags_sold DESC) AS rnk
  FROM   totals
)
SELECT coffee, bags_sold
FROM   ranked
WHERE  rnk <= 3;$p$,
  why_ai = $p$ORDER BY with LIMIT is the textbook answer to "top N", so models reach for it by reflex. The tie rule in the request is easy to read past because the query looks complete.$p$
WHERE kind = 'puzzle' AND puzzle_number = 28 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
  title = $p$Revenue from dispatched orders$p$,
  question = $p$The flower delivery shop wants revenue per customer from orders that have gone out for delivery at least once. Each row in deliveries is one attempt, whatever its status, and an order can have several. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","customer_id","amount"]},{"name":"deliveries","columns":["delivery_id","order_id","status"]}]$p$::jsonb,
  code_snippet = $p$SELECT o.customer_id,
       SUM(DISTINCT o.amount) AS revenue
FROM   orders o
JOIN   deliveries d ON d.order_id = o.order_id
GROUP BY o.customer_id;$p$,
  options = $p$[{"label":"A","text":"DISTINCT is not needed; the join returns one row per order anyway.","is_correct":false},{"label":"B","text":"SUM(DISTINCT) merges separate orders with the same amount.","is_correct":true},{"label":"C","text":"It should keep only deliveries with status 'delivered' before summing.","is_correct":false},{"label":"D","text":"Nothing. DISTINCT removes the copies made by the delivery join.","is_correct":false}]$p$::jsonb,
  explanation = $p$The join repeats an order once per delivery attempt, and SUM(DISTINCT) hides that. But DISTINCT works on amounts, not orders, so two different orders of the same value for one customer count once. Checking for a delivery with EXISTS keeps one row per order and a plain SUM.$p$,
  fixed_query = $p$SELECT o.customer_id,
       SUM(o.amount) AS revenue
FROM   orders o
WHERE  EXISTS (
  SELECT 1 FROM deliveries d WHERE d.order_id = o.order_id
)
GROUP BY o.customer_id;$p$,
  why_ai = $p$When a model sees totals inflated by a join, adding DISTINCT is the quickest patch, and it often looks right on small test data. The model does not ask whether two real rows can share the same value.$p$
WHERE kind = 'puzzle' AND puzzle_number = 29 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'easy',
  title = $p$Tea house spend for local mailings$p$,
  question = $p$The tea house chain wants total spend grouped by the city where each customer lives, to plan local mailings. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"customers","columns":["customer_id","city"]},{"name":"shops","columns":["shop_id","city"]},{"name":"orders","columns":["order_id","customer_id","shop_id","amount"]}]$p$::jsonb,
  code_snippet = $p$SELECT s.city,
       SUM(o.amount) AS total_spend
FROM   orders o
JOIN   customers c ON c.customer_id = o.customer_id
JOIN   shops s     ON s.shop_id = o.shop_id
GROUP BY s.city;$p$,
  options = $p$[{"label":"A","text":"It groups by the city of the shop, not the city where the customer lives.","is_correct":true},{"label":"B","text":"The shops join repeats orders, so it needs SUM(DISTINCT o.amount).","is_correct":false},{"label":"C","text":"GROUP BY should list both s.city and c.city, so each place is shown.","is_correct":false},{"label":"D","text":"It should group by s.shop_id too, or shops in the same city merge.","is_correct":false}]$p$::jsonb,
  explanation = $p$Both customers and shops have a column called city. The query groups by s.city, so spend is credited to the shop where the order was placed. The request is about where the customer lives, so it must select and group by c.city. The totals look plausible, which makes the swap hard to notice.$p$,
  fixed_query = $p$SELECT c.city,
       SUM(o.amount) AS total_spend
FROM   orders o
JOIN   customers c ON c.customer_id = o.customer_id
GROUP BY c.city;$p$,
  why_ai = $p$When two joined tables share a column name, a model picks one by habit, often from the last table it joined. Without a check against the request, the wrong city column looks just as valid.$p$
WHERE kind = 'puzzle' AND puzzle_number = 30 AND status = 'draft';
