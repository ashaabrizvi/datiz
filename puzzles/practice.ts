// The Practice questions, corrected on 2026-12-25. Practice is hidden (PRACTICE_LIVE).
// The live rows are updated by migration 021, which is generated from this file.
// SQL questions carry a proof: the test runs all four options and only the marked one may
// give the expected rows.

export interface PracticeProof {
  setup: string
  /** The rows the right answer must give, in order. */
  expected: (string | number | null)[][]
  /** Run after the option, for options that change data. */
  then?: string
}

export interface PracticeQuestion {
  /** Same title as the live row. It is how the migration finds it. */
  title: string
  track: 'sql' | 'python' | 'excel' | 'biz'
  question: string
  /** Shown above the options, so it must never contain the answer. ____ marks a gap. */
  code: string | null
  options: [string, string, string, string]
  answer: 0 | 1 | 2 | 3
  explanation: string
  /** Shown to the player as the hint, so a tag must never give the answer away. */
  tags: string[]
  proof?: PracticeProof
}

const STAFF = `CREATE TABLE employees (employee_id INTEGER, name TEXT, manager_id INTEGER);
INSERT INTO employees VALUES (1, 'Asha', NULL), (2, 'Ben', 1), (3, 'Chen', 1), (4, 'Dia', 2), (5, 'Eli', NULL), (6, 'Fay', 5);`

export const PRACTICE: PracticeQuestion[] = [
  {
    title: 'Distinct Count',
    track: 'sql',
    question: 'The table shops has one row per shop, with a city column. Which query returns how many different cities there are?',
    code: null,
    options: [
      'SELECT COUNT(city) FROM shops',
      'SELECT DISTINCT COUNT(city) FROM shops',
      'SELECT COUNT(DISTINCT city) FROM shops',
      'SELECT DISTINCT city FROM shops',
    ],
    answer: 2,
    explanation: 'COUNT(DISTINCT city) counts each city once and ignores NULLs. SELECT DISTINCT COUNT(city) runs, but it counts every shop that has a city, then removes duplicates from that single result row. SELECT DISTINCT city lists the cities instead of counting them.',
    tags: ['basics', 'counting'],
    proof: {
      setup: `CREATE TABLE shops (shop_id INTEGER, city TEXT); INSERT INTO shops VALUES (1, 'Pune'), (2, 'Pune'), (3, 'Lima'), (4, 'Oslo'), (5, NULL);`,
      expected: [[3]],
    },
  },
  {
    title: 'ORDER BY Default',
    track: 'sql',
    question: 'A query ends with ORDER BY price and says nothing more. In what order do the prices come back?',
    code: null,
    options: ['Lowest first', 'Highest first', 'The order the rows were added', 'A random order'],
    answer: 0,
    explanation: 'ORDER BY sorts ascending unless you add DESC, so the lowest price comes first. Where NULL prices go depends on the database. Without ORDER BY, SQL does not promise any order at all.',
    tags: ['basics', 'sorting'],
  },
  {
    title: 'Count Nulls',
    track: 'sql',
    question: 'Some users share the same email, and some have no email (NULL). Which query returns how many users have no email?',
    code: null,
    options: [
      'SELECT COUNT(email) FROM users',
      'SELECT SUM(CASE WHEN email = NULL THEN 1 ELSE 0 END) FROM users',
      'SELECT COUNT(*) - COUNT(DISTINCT email) FROM users',
      'SELECT COUNT(*) - COUNT(email) FROM users',
    ],
    answer: 3,
    explanation: 'COUNT(*) counts every row and COUNT(email) skips NULLs, so the difference is the number of missing emails. email = NULL is never true, so that version returns 0. You need email IS NULL. COUNT(DISTINCT email) counts a shared email only once, so that difference is too big.',
    tags: ['nulls', 'basics'],
    proof: {
      setup: `CREATE TABLE users (user_id INTEGER, email TEXT); INSERT INTO users VALUES (1, 'a@x.test'), (2, 'a@x.test'), (3, NULL), (4, NULL), (5, 'b@x.test'), (6, 'c@x.test'), (7, 'd@x.test');`,
      expected: [[2]],
    },
  },
  {
    title: 'Recursive CTE',
    track: 'sql',
    question: 'This query should list employee 1 and everyone below them, at every level. What goes in the gap?',
    code: `WITH RECURSIVE hierarchy AS (
  SELECT employee_id, name, 0 AS depth
  FROM employees
  WHERE employee_id = 1
  UNION ALL
  SELECT e.employee_id, e.name, h.depth + 1
  FROM employees e
  JOIN hierarchy h ON ____
)
SELECT * FROM hierarchy`,
    options: [
      'e.employee_id = h.employee_id',
      'e.manager_id = h.employee_id',
      'e.employee_id = h.depth',
      'e.manager_id IS NULL',
    ],
    answer: 1,
    explanation: 'Each round looks for people whose manager was found in the round before, so e.manager_id must match h.employee_id. It stops when a round finds nobody. Matching employee_id to employee_id finds the same person again in every round and never stops by itself. In SQL Server, leave out the word RECURSIVE.',
    tags: ['recursive', 'cte', 'hierarchies'],
    proof: { setup: STAFF, expected: [[1, 'Asha', 0], [2, 'Ben', 1], [3, 'Chen', 1], [4, 'Dia', 2]] },
  },
  {
    title: 'Running Total',
    track: 'sql',
    question: 'The table daily_revenue has one row per date. Which expression gives the total so far on each date?',
    code: `SELECT order_date,
       revenue,
       ____ AS running_total
FROM daily_revenue
ORDER BY order_date`,
    options: [
      'SUM(revenue) OVER (PARTITION BY order_date)',
      'SUM(revenue) OVER ()',
      'SUM(revenue) OVER (ORDER BY revenue)',
      'SUM(revenue) OVER (ORDER BY order_date)',
    ],
    answer: 3,
    explanation: 'ORDER BY order_date inside OVER adds up every row from the first date to the current one. An empty OVER () puts the full total on every row. PARTITION BY order_date starts again on each date. ORDER BY revenue adds the rows up from smallest to largest, not by date.',
    tags: ['advanced', 'window-functions'],
    proof: {
      setup: `CREATE TABLE daily_revenue (order_date TEXT, revenue INTEGER); INSERT INTO daily_revenue VALUES ('2026-03-01', 50), ('2026-03-02', 20), ('2026-03-03', 40);`,
      expected: [['2026-03-01', 50, 50], ['2026-03-02', 20, 70], ['2026-03-03', 40, 110]],
    },
  },
  {
    title: 'Delete Duplicates',
    track: 'sql',
    question: 'In the table records, some emails appear more than once. Every row has an email. Which statement keeps only the row with the lowest id for each email?',
    code: null,
    options: [
      'DELETE FROM records WHERE id NOT IN (SELECT MIN(id) FROM records GROUP BY email)',
      'DELETE FROM records WHERE email IN (SELECT email FROM records GROUP BY email HAVING COUNT(*) > 1)',
      'DELETE FROM records WHERE id IN (SELECT MIN(id) FROM records GROUP BY email)',
      'DELETE FROM records WHERE id NOT IN (SELECT MAX(id) FROM records GROUP BY email)',
    ],
    answer: 0,
    explanation: 'The subquery finds the lowest id for each email, and every other row is deleted. With IN instead of NOT IN, you delete the rows you want to keep. MAX(id) keeps the highest id. Deleting every email that appears more than once removes all of its rows. MySQL does not let you read the table you are deleting from in a subquery, so there you put the subquery inside one more: NOT IN (SELECT id FROM (SELECT MIN(id) AS id FROM records GROUP BY email) AS keep_rows). Run it as a SELECT first to see which rows would go.',
    tags: ['advanced', 'subqueries', 'duplicates'],
    proof: {
      setup: `CREATE TABLE records (id INTEGER, email TEXT); INSERT INTO records VALUES (1, 'a@x.test'), (2, 'b@x.test'), (3, 'a@x.test'), (4, 'a@x.test'), (5, 'c@x.test');`,
      then: 'SELECT id, email FROM records ORDER BY id',
      expected: [[1, 'a@x.test'], [2, 'b@x.test'], [5, 'c@x.test']],
    },
  },
  {
    title: 'HAVING vs WHERE',
    track: 'sql',
    question: 'You want only the stores whose total sales are above 10,000. What goes in the gap?',
    code: `SELECT store, SUM(sales) AS total_sales
FROM orders
GROUP BY store
____`,
    options: [
      'WHERE SUM(sales) > 10000',
      'WHERE total_sales > 10000',
      'HAVING SUM(sales) > 10000',
      'HAVING sales > 10000',
    ],
    answer: 2,
    explanation: 'HAVING filters groups after the totals are worked out. WHERE filters single rows before grouping, so it cannot use a total, and it has to come before GROUP BY. HAVING sales > 10000 looks at a single sale, not the total, and most databases refuse it.',
    tags: ['basics', 'filters', 'totals'],
    proof: {
      setup: `CREATE TABLE orders (store TEXT, sales INTEGER); INSERT INTO orders VALUES ('North', 6000), ('North', 7000), ('South', 4000), ('South', 3000), ('East', 9000);`,
      expected: [['North', 13000]],
    },
  },
  {
    title: 'Self Join',
    track: 'sql',
    question: 'You want every employee with the name of their manager. Employees who have no manager must still be listed. What goes in the gap?',
    code: `SELECT e.name AS employee, m.name AS manager
FROM employees e
____
ORDER BY e.employee_id`,
    options: [
      'JOIN employees m ON e.manager_id = m.employee_id',
      'LEFT JOIN employees m ON e.manager_id = m.employee_id',
      'LEFT JOIN employees m ON e.employee_id = m.manager_id',
      'LEFT JOIN employees m ON e.manager_id = m.manager_id',
    ],
    answer: 1,
    explanation: 'The table is joined to itself: e is the employee and m is their manager, so e.manager_id must match m.employee_id. LEFT JOIN keeps people without a manager and shows NULL. A plain JOIN drops them. Swapping the two columns lists the people who report to each employee instead.',
    tags: ['joins'],
    proof: { setup: STAFF, expected: [['Asha', null], ['Ben', 'Asha'], ['Chen', 'Asha'], ['Dia', 'Ben'], ['Eli', null], ['Fay', 'Eli']] },
  },
  {
    title: 'Top N by Revenue',
    track: 'sql',
    question: 'This PostgreSQL query should return the 3 users with the most revenue in March 2026. No two users have the same total. What is wrong with it, if anything?',
    code: `SELECT user_id, SUM(revenue) AS total_revenue
FROM sales
WHERE order_date >= '2026-03-01'
  AND order_date < '2026-04-01'
GROUP BY user_id
ORDER BY total_revenue DESC
LIMIT 3`,
    options: [
      'The dates should be checked in HAVING, not WHERE',
      'ORDER BY cannot use the name total_revenue',
      'LIMIT picks 3 rows before they are sorted',
      'Nothing. It gives the right answer',
    ],
    answer: 3,
    explanation: 'The query is right. WHERE keeps only the March rows, GROUP BY adds them up for each user, ORDER BY sorts the totals, and LIMIT runs last. ORDER BY can use a name from SELECT. If two users could tie for third place, you would also need a rule for ties. SQL Server has no LIMIT. It uses TOP or FETCH.',
    tags: ['aggregation', 'sorting'],
  },
  {
    title: 'CTE Usage',
    track: 'sql',
    question: 'What can you do with a CTE (a WITH query) that you cannot do with a subquery written inside FROM?',
    code: null,
    options: [
      'Read from it more than once in the same query',
      'Use window functions inside it',
      'Return more than one column',
      'Join it to another table',
    ],
    answer: 0,
    explanation: 'A CTE has a name, so later parts of the query can use it as many times as they need. A subquery in FROM has to be written again each time. Both can use window functions, return many columns and be joined. Neither one is always faster. That depends on the database.',
    tags: ['cte'],
  },
  {
    title: 'Null Check',
    track: 'python',
    question: 'x can be None, 0 or an empty string. Which test is the recommended way to find out if x is None?',
    code: null,
    options: ['if not x:', 'if x == None:', 'if x === None:', 'if x is None:'],
    answer: 3,
    explanation: 'There is only one None object, so "is None" checks for exactly that. "not x" is also true for 0 and an empty string. "x == None" often works, but a class can change what == means. If x is a pandas column, x == None checks every row, and the if fails with an error. === is not Python.',
    tags: ['missing-values'],
  },
  {
    title: 'String Formatting',
    track: 'python',
    question: 'Which line prints: Hello Alice, your score is 95',
    code: `name = "Alice"
score = 95`,
    options: [
      'print("Hello {name}, your score is {score}")',
      'print(f"Hello {name}, your score is {score}")',
      'print("Hello " + name + ", your score is " + score)',
      'print(f"Hello name, your score is score")',
    ],
    answer: 1,
    explanation: 'The f before the quotes tells Python to replace {name} and {score} with their values. Without the f, the braces are printed as they are. Without the braces, you get the words name and score. Joining with + fails here because score is a number, not text.',
    tags: ['strings'],
  },
  {
    title: 'List Comprehension',
    track: 'python',
    question: 'What does [x**2 for x in range(5)] return?',
    code: null,
    options: ['[0, 1, 4, 9, 16]', '[1, 4, 9, 16, 25]', '[0, 1, 2, 3, 4]', '[0, 1, 4, 9, 16, 25]'],
    answer: 0,
    explanation: 'range(5) gives 0, 1, 2, 3 and 4. It starts at 0 and stops before 5. Squaring each one gives 0, 1, 4, 9 and 16.',
    tags: ['ranges'],
  },
  {
    title: 'Pandas GroupBy',
    track: 'python',
    question: 'df has one row per sale, with the columns product and sales. Which line gives the total sales for each product?',
    code: null,
    options: [
      'df.groupby("product")["sales"].count()',
      'df.groupby("sales")["product"].sum()',
      'df.groupby("product")["sales"].sum()',
      'df["sales"].sum()',
    ],
    answer: 2,
    explanation: 'Group by the thing you want one row for (product), pick the column to add up (sales), then sum it. count() gives the number of sales, not their total. Without groupby you get one total for everything.',
    tags: ['pandas', 'groupby'],
  },
  {
    title: 'Merge DataFrames',
    track: 'python',
    question: 'df1 and df2 both have a user_id column. Which line matches the two tables on user_id and keeps only the users found in both?',
    code: null,
    options: [
      'pd.concat([df1, df2]).dropna()',
      'pd.merge(df1, df2, on="user_id", how="outer")',
      'pd.merge(df1, df2, on="user_id", how="inner")',
      'df1.join(df2, on="user_id")',
    ],
    answer: 2,
    explanation: 'pd.merge with how="inner" keeps only the user_id values found in both tables, like a SQL INNER JOIN. how="outer" keeps all of them. concat stacks the rows instead of matching them. df1.join looks in the index of df2, not in its user_id column. Here it also fails, because both tables have a column called user_id.',
    tags: ['pandas', 'joins'],
  },
  {
    title: 'Absolute Reference',
    track: 'excel',
    question: 'Cell C2 holds the formula =A2*$B$4. You copy it to C3. What does C3 hold?',
    code: null,
    options: ['=A2*$B$4', '=A3*$B$5', '=A3*$B$4', '=A3*B4'],
    answer: 2,
    explanation: 'A2 has no $ signs, so it moves down one row to A3. $B$4 is locked: the $ before B locks the column and the $ before 4 locks the row, so it stays the same wherever you copy it.',
    tags: ['basics', 'references'],
  },
  {
    title: 'VLOOKUP Basics',
    track: 'excel',
    question: 'What does FALSE do at the end of =VLOOKUP(E2, A:C, 3, FALSE)?',
    code: null,
    options: [
      'It looks for an exact match only',
      'It searches from the last row upward',
      'It treats capital and small letters as different',
      'It returns a blank when nothing is found',
    ],
    answer: 0,
    explanation: 'FALSE means exact match. If the value is not in the first column, you get #N/A, not a blank. TRUE, or leaving it out, allows an approximate match, which needs a sorted first column and can return the wrong row without any warning. VLOOKUP never treats capital letters as different.',
    tags: ['basics', 'lookups'],
  },
  {
    title: 'INDEX MATCH',
    track: 'excel',
    question: 'Someone inserts a new column inside a table, and a VLOOKUP with column number 3 now returns the wrong data. Why would INDEX with MATCH still be right?',
    code: null,
    options: [
      'It sorts the table before it searches',
      'It points at the column to return, not at a column number',
      'It always uses an approximate match',
      'It searches every column of the sheet',
    ],
    answer: 1,
    explanation: 'The 3 in VLOOKUP is typed in, so it does not change when a column is added. INDEX takes a range, such as D:D, and Excel moves that range along with the data. INDEX with MATCH can also return a column to the left of the one it searches. In newer versions of Excel, XLOOKUP does both.',
    tags: ['advanced', 'lookups'],
  },
  {
    title: 'Pivot Table',
    track: 'excel',
    question: 'You want the average order value for each customer segment in a Pivot Table. How do you set it up?',
    code: null,
    options: [
      'segment in Rows, order_value in Columns',
      'order_value in Rows, segment in Values, changed to Average',
      'segment in Rows, order_value in Values, left as Sum',
      'segment in Rows, order_value in Values, changed to Average',
    ],
    answer: 3,
    explanation: 'Rows holds what you want one line for, and Values holds the number to work out. A number in Values is normally added up, so you have to change it to Average in Value Field Settings. Segment is text, so it cannot be averaged.',
    tags: ['pivot-tables', 'aggregation'],
  },
  {
    title: 'SUMIFS vs SUMIF',
    track: 'excel',
    question: 'Column A is region, B is product and C is sales. Which formula adds up the sales where the region is North and the product is Widget?',
    code: null,
    options: [
      '=SUMIF(A:A,"North",C:C)+SUMIF(B:B,"Widget",C:C)',
      '=SUMIFS(C:C,A:A,"North",B:B,"Widget")',
      '=SUMIFS(A:A,"North",B:B,"Widget",C:C)',
      '=SUMIF(A:A,"North",B:B,"Widget",C:C)',
    ],
    answer: 1,
    explanation: 'SUMIFS takes the range to add first, then pairs of range and condition, and a row must meet all of them. Adding two SUMIFs also includes rows that meet only one condition, and counts rows that meet both twice. SUMIF takes only one condition.',
    tags: ['formulas'],
  },
  {
    title: 'MECE Principle',
    track: 'biz',
    question: 'You split a problem into parts, and someone asks if the split is MECE. What are they asking?',
    code: null,
    options: [
      'Are the parts listed from most to least important?',
      'Is each part small enough for one person to solve?',
      'Can each part be measured with data you already have?',
      'Do the parts cover everything, without overlapping?',
    ],
    answer: 3,
    explanation: 'MECE stands for mutually exclusive, collectively exhaustive. No overlap means nothing is counted twice. Covering everything means nothing is missed. For example, splitting customers into new and returning is MECE. Splitting them into new and mobile is not.',
    tags: ['frameworks'],
  },
  {
    title: 'Profitability Framework',
    track: 'biz',
    question: 'Profit at a company is falling and you do not know why. Which first question covers every possible cause?',
    code: null,
    options: [
      'Did revenue fall, did costs rise, or both?',
      'Did a competitor cut its prices?',
      'Did the marketing budget change?',
      'Did customers stop buying the main product?',
    ],
    answer: 0,
    explanation: 'Profit is revenue minus costs, so every cause has to show up in one of the two. The other questions are possible causes, but each one covers only part of the picture. First find out which side changed, then look for the reason.',
    tags: ['frameworks', 'profitability'],
  },
  {
    title: 'A/B Test Interpretation',
    track: 'biz',
    question: 'An A/B test was planned for 10,000 users per group. After 100 users per group, the new page is ahead with p = 0.03. A teammate wants to stop and ship it. What should you do?',
    code: null,
    options: [
      'Ship it, because p is below 0.05',
      'Ship it, because there is a 97% chance that the new page is better',
      'Keep the test running to the planned size, then decide',
      'Stop the test, because a p-value this low so early means an error',
    ],
    answer: 2,
    explanation: 'If you keep checking and stop at the first p below 0.05, you will see false wins much more often than 5% of the time. That is why the size is set before the test. A p-value of 0.03 also does not mean a 97% chance that the page is better. It means a gap at least this big would show up about 3% of the time if the two pages were equally good.',
    tags: ['experimentation', 'statistics', 'ab-testing'],
  },
  {
    title: 'Unit Economics',
    track: 'biz',
    question: 'A customer pays $50 a month, and the gross margin is 80%. Each month 5% of customers leave (churn). It costs $200 to win a customer (CAC). Customer lifetime value (LTV) is monthly gross profit / monthly churn. What is LTV to CAC?',
    code: null,
    options: ['5 to 1', '4 to 1', '20 to 1', '0.2 to 1'],
    answer: 1,
    explanation: 'Monthly gross profit is $50 x 80% = $40. LTV is $40 / 0.05 = $800. LTV to CAC is $800 / $200, or 4 to 1. If you use revenue instead of gross profit you get 5 to 1, which makes the business look better than it is.',
    tags: ['unit-economics', 'gross-margin'],
  },
  {
    title: 'Metrics Prioritization',
    track: 'biz',
    question: 'A subscription business wants to know if the customers it had a year ago now pay more or less in total, counting upgrades and cancellations. Which metric answers that?',
    code: null,
    options: [
      'Net revenue retention',
      'Monthly active users',
      'Customer acquisition cost',
      'New customers per month',
    ],
    answer: 0,
    explanation: 'Net revenue retention compares what one group of customers pays now with what the same group paid before. Above 100% means upgrades are worth more than downgrades and cancellations. Active users show use, not money. The other two are about new customers.',
    tags: ['metrics'],
  },
  {
    title: 'Market Sizing',
    track: 'biz',
    question: 'You need to estimate the yearly revenue of one coffee shop, and you can stand outside it for a day. Which method uses what you can see there?',
    code: null,
    options: [
      'National coffee sales / number of coffee shops in the country',
      'Revenue of a large coffee chain / its number of shops',
      'Customers per day x average spend x days open per year',
      'Average rent for a shop on that street x 10',
    ],
    answer: 2,
    explanation: 'Counting customers uses facts about this shop. For example, 200 customers x $6 x 360 days is $432,000 a year. The first two methods give the average shop, not this one. One day can be unusual, so count on a quiet day and a busy day if you can.',
    tags: ['market-sizing', 'estimation'],
  },
]
