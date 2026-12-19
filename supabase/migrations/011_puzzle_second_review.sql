-- Second review pass: wording fixes to 6 puzzles, then approval of the 22 puzzles
-- reviewed after the first pass. Applied to the live database on 2026-12-19.

UPDATE public.challenges SET
  difficulty = 'hard',
  title = $p$Latest order per cafe$p$,
  question = $p$The bakery chain wants every wholesale order listed next to that cafe's most recent order size, to spot cafes that are cutting back. Each cafe places at most one order a day. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"wholesale_orders","columns":["order_id","cafe_id","order_date","loaves"]}]$p$::jsonb,
  code_snippet = $p$SELECT order_id,
       cafe_id,
       loaves,
       LAST_VALUE(loaves) OVER (
         PARTITION BY cafe_id
         ORDER BY order_date
       ) AS latest_loaves
FROM   wholesale_orders;$p$,
  options = $p$[{"label":"A","text":"ORDER BY order_date should be DESC, so the latest order lands last in the window.","is_correct":false},{"label":"B","text":"LAST_VALUE should be MAX, since the latest order has the highest date.","is_correct":false},{"label":"C","text":"With ORDER BY, the frame stops at the current row's date and misses later orders.","is_correct":true},{"label":"D","text":"ORDER BY needs order_id as a tie breaker, or LAST_VALUE picks a random row.","is_correct":false}]$p$::jsonb,
  explanation = $p$When a window has ORDER BY and no frame, the frame runs from the start of the partition to the current row and any rows with the same order_date. LAST_VALUE then returns the current order, so each order is compared with itself instead of the cafe's latest order. Adding ROWS BETWEEN UNBOUNDED PRECEDING AND UNBOUNDED FOLLOWING lets it see the whole partition and return the true latest order.$p$,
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
  difficulty = 'easy',
  title = $p$Billed print jobs$p$,
  question = $p$The print shop wants the total amount of all jobs that were not refunded, including jobs still in progress. status stays NULL while a job is in progress. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"print_jobs","columns":["job_id","customer_id","status","amount"]}]$p$::jsonb,
  code_snippet = $p$SELECT SUM(amount) AS total
FROM   print_jobs
WHERE  status <> 'refunded';$p$,
  options = $p$[{"label":"A","text":"Jobs in progress have a NULL status, and the <> check drops NULL rows.","is_correct":true},{"label":"B","text":"The check should use != instead, since some databases reject <>.","is_correct":false},{"label":"C","text":"SUM(amount) should be SUM(COALESCE(amount, 0)) so blanks count as zero.","is_correct":false},{"label":"D","text":"The check should be NOT LIKE 'refund%' to catch other spellings.","is_correct":false}]$p$::jsonb,
  explanation = $p$Jobs that are still in progress have no status yet, so status is NULL. NULL <> 'refunded' is unknown, not true, and WHERE keeps only rows where the condition is true. Adding OR status IS NULL brings those jobs back.$p$,
  fixed_query = $p$SELECT SUM(amount) AS total
FROM   print_jobs
WHERE  status <> 'refunded'
   OR  status IS NULL;$p$,
  why_ai = $p$In most programming languages, null != "refunded" is true, and models carry that habit into SQL. The query reads exactly like the request, so nothing looks off unless you know the column has NULLs.$p$
WHERE kind = 'puzzle' AND puzzle_number = 11 AND status = 'draft';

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
  options = $p$[{"label":"A","text":"AND binds before OR, so any succulent passes, whatever its stock or status.","is_correct":true},{"label":"B","text":"stock < 5 misses items with exactly 5 left, which also need reordering.","is_correct":false},{"label":"C","text":"The category checks should come first, since WHERE is read from top to bottom.","is_correct":false},{"label":"D","text":"The category checks need UPPER() on both sides to match reliably.","is_correct":false}]$p$::jsonb,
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
  difficulty = 'medium',
  title = $p$Coffee sold by origin$p$,
  question = $p$A coffee roaster wants total kilograms sold per origin country. Countries with no sales can be left out. The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"products","columns":["product_id","product_name","origin"]},{"name":"sales","columns":["sale_id","product_id","kg"]}]$p$::jsonb,
  code_snippet = $p$SELECT p.origin,
       SUM(s.kg) AS total_kg
FROM   sales s
JOIN   products p ON p.product_id = s.product_id
GROUP BY p.product_id, p.origin;$p$,
  options = $p$[{"label":"A","text":"SUM(s.kg) should be COUNT(s.kg) to measure how much each origin sold.","is_correct":false},{"label":"B","text":"Products with no sales are dropped, so their country goes missing.","is_correct":false},{"label":"C","text":"It needs ORDER BY origin, or rows for one country end up apart.","is_correct":false},{"label":"D","text":"It groups by product too, so a country with two products gets two rows.","is_correct":true}]$p$::jsonb,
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
  title = $p$Total billed per plant shop customer$p$,
  question = $p$The plant shop wants the total billed per customer: item price plus shipping. Orders picked up in store have shipping_fee left empty (NULL). The AI wrote this query.$p$,
  schema_tables = $p$[{"name":"orders","columns":["order_id","customer_id","price","shipping_fee"]}]$p$::jsonb,
  code_snippet = $p$SELECT customer_id,
       SUM(price + shipping_fee) AS total_billed
FROM   orders
GROUP BY customer_id;$p$,
  options = $p$[{"label":"A","text":"Pickup orders should be filtered out with WHERE shipping_fee IS NOT NULL.","is_correct":false},{"label":"B","text":"It needs SUM(price) + SUM(shipping_fee), as SUM should not take an expression.","is_correct":false},{"label":"C","text":"price + shipping_fee is NULL for pickup orders, so SUM drops their price too.","is_correct":true},{"label":"D","text":"Nothing. SUM skips NULLs, so a missing fee simply counts as zero.","is_correct":false}]$p$::jsonb,
  explanation = $p$Any arithmetic with NULL gives NULL, so price + shipping_fee is NULL for every pickup order. SUM then ignores those rows entirely, dropping the item price too. A customer with only pickup orders gets NULL instead of a total. Wrapping the fee in COALESCE(shipping_fee, 0) keeps the price in the sum.$p$,
  fixed_query = $p$SELECT customer_id,
       SUM(price + COALESCE(shipping_fee, 0)) AS total_billed
FROM   orders
GROUP BY customer_id;$p$,
  why_ai = $p$Models know that SUM skips NULLs and assume that makes the expression safe. They miss that the NULL is created inside the row, before SUM ever sees it.$p$
WHERE kind = 'puzzle' AND puzzle_number = 22 AND status = 'draft';

UPDATE public.challenges SET
  difficulty = 'medium',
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

UPDATE public.challenges SET status = 'approved'
WHERE kind = 'puzzle' AND status = 'draft'
  AND puzzle_number IN (1, 3, 4, 7, 8, 9, 10, 11, 12, 14, 15, 16, 17, 18, 22, 23, 25, 26, 27, 28, 29, 30);
