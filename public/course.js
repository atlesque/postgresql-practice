export const schema={
 customers:'id:int:PK name:text city:text referred_by:int:customers.id profile:jsonb',
 products:'id:int:PK product:text price:int',
 orders:'id:int:PK customer_id:int:customers.id product_id:int:products.id qty:int ordered_on:date status:text',
 events:'id:int:PK shop:int day:date amount:int meta:jsonb'
}
export const lessons=[]
let chapter
function add(title,theory,example,task,answer,hint,probe='',pattern='',start=''){
 lessons.push({chapter,title,theory,example,task,answer,hint,probe,pattern,start,extras:[]})
}
function more(title,description,sql){
 lessons.at(-1).extras.push({title,description,sql})
}
chapter='Query basics'
add('Your first SELECT',
 "A table stores records in rows. FROM picks the table. SELECT * returns all its columns. Replace * with a comma-separated list to choose which columns appear and in what order.",
 `SELECT name, city
FROM customers;`,
 'Return the id and name of every customer, in that column order.','SELECT id, name\nFROM customers;','Replace the example’s column list with id, name.','','','SELECT *\nFROM customers;')
add('Filtering rows',
 "WHERE keeps rows that satisfy a condition. Use = for equality, single quotes for text and >= for “at least”. AND requires both conditions to hold. This finds paid orders of three drinks or more.",
 `SELECT id, qty
FROM orders
WHERE status = 'paid' AND qty >= 3;`,
 "Show order id and qty for paid orders with at least two drinks.","SELECT id, qty FROM orders WHERE status = 'paid' AND qty >= 2;","Use single quotes for text and >= for at least.")
more("Combine alternatives with OR",
 "OR accepts either condition. Parentheses make the paid requirement apply to both quantities.",
 `SELECT id FROM orders
WHERE status = 'paid' AND (qty = 2 OR qty = 3);`)
add('Sorting and limits',
 "ORDER BY sorts from smallest to largest by default. DESC reverses that order. When dates tie, the second column puts the lowest id first. LIMIT 2 keeps the first two rows, orders 108 and 107.",
 `SELECT id, ordered_on
FROM orders
ORDER BY ordered_on DESC, id
LIMIT 2;`,
 'Return id and qty for the three largest orders by qty, breaking ties by lowest id.','SELECT id, qty FROM orders ORDER BY qty DESC, id LIMIT 3;','Sort by two expressions separated by a comma.','','order by')
more("Skip a page with OFFSET",
 "OFFSET 2 skips the first two sorted orders. LIMIT 2 returns the next two, 106 and 105.",
 `SELECT id FROM orders
ORDER BY id DESC LIMIT 2 OFFSET 2;`)
add('Distinct values & NULL',
 "NULL means the value is missing. IS NULL finds missing values and IS NOT NULL keeps known ones. Here the filter excludes guest orders. DISTINCT then returns each remaining customer ID once.",
 `SELECT DISTINCT customer_id
FROM orders
WHERE customer_id IS NOT NULL;`,
 'List each known customer city once.','SELECT DISTINCT city FROM customers WHERE city IS NOT NULL;','Filter missing cities before deduplication.')
more("Find missing values",
 "IS NULL finds the guest order, 105. Comparing with = NULL would give an unknown result.",
 `SELECT id FROM orders WHERE customer_id IS NULL;`)
add('Matching text',
 "ILIKE matches text without regard to case. Each % stands for zero or more characters. With % on both sides, the letter can appear anywhere, so this matches Noor and Milo.",
 `SELECT name
FROM customers
WHERE name ILIKE '%o%';`,
 "Find customer names containing the letter a, regardless of case.","SELECT name FROM customers WHERE name ILIKE '%a%';","Use % on both sides.")
more("Match one character",
 "An underscore matches exactly one character. This finds Liv.",
 `SELECT name FROM customers WHERE name ILIKE 'L_v';`)
more("Use lists and ranges",
 "IN accepts either listed product ID. BETWEEN includes both endpoints, so quantities 2 and 3 qualify.",
 `SELECT id FROM orders
WHERE product_id IN (1, 2) AND qty BETWEEN 2 AND 3;`)
add('Expressions & aliases',
 "The * between two numbers multiplies them. AS gives the result a column name. A 20% discount leaves 80% of the price, so Matcha at 5 becomes 4.",
 `SELECT product, price * 0.80 AS discounted
FROM products;`,
 'Return product and its price after a 10% discount, named sale_price.','SELECT product, price * 0.9 AS sale_price FROM products;','Multiply by the fraction left after the discount.')
more("Divide whole numbers",
 "Integer division drops the fractional part. A decimal operand preserves it, giving 2.5.",
 `SELECT 5 / 2 AS whole, 5 / 2.0 AS fractional;`)
add('CASE and COALESCE',
 'For each row, CASE checks WHEN conditions in order and returns the THEN value for the first true condition. If none match, it returns the ELSE value, or NULL if you omit ELSE. END closes the expression and AS names the result. COALESCE returns the first non-null value. For example, Liv has no city, so the query shows Unknown and labels her location as Missing.',
 `SELECT name, COALESCE(city, 'Unknown') AS city,
       CASE
         WHEN city IS NULL THEN 'Missing'
         WHEN city = 'Bruges' THEN 'Local'
         ELSE 'Other'
       END AS location
FROM customers;`,
 "Return one row for every order in the orders table. Show only two columns, id and size, in that order. Use CASE to label each order 'bulk' if qty is 3 or more and 'regular' if qty is less than 3.",
 `SELECT id,
       CASE
         WHEN qty >= 3 THEN 'bulk'
         ELSE 'regular'
       END AS size
FROM orders;`,
 "Order 101 has 2 drinks, so its size is 'regular'. Order 103 has 3 drinks, so its size is 'bulk'. Put CASE after id and name the result with END AS size. You don’t need COALESCE because qty can’t be NULL.")
chapter='Grouping & analysis'
add('Aggregate functions',
 "An aggregate combines rows into one value. WHERE first keeps seven paid orders. COUNT(*) counts all seven, including the guest order. COUNT(customer_id) counts the six with a known customer. SUM adds the quantities and AS labels each result.",
 `SELECT COUNT(*) AS paid_rows,
       COUNT(customer_id) AS registered_orders,
       SUM(qty) AS total_qty
FROM orders
WHERE status = 'paid';`,
 'Return the paid order count as orders and total paid qty as drinks.',"SELECT COUNT(*) AS orders, SUM(qty) AS drinks FROM orders WHERE status='paid';",'Filter first, then aggregate.')
more("Compare prices",
 "MIN finds the cheapest price, MAX the highest and AVG the arithmetic mean. These are 3, 6 and 4.5.",
 `SELECT MIN(price), MAX(price), AVG(price)
FROM products;`)
add('GROUP BY and HAVING',
 'WHERE keeps orders from January 1 onward. GROUP BY collects them by status. COUNT(*) counts every row in each group. HAVING keeps the paid group (7 orders) and drops the cancelled group (1 order). Repeat COUNT(*) in HAVING because PostgreSQL only makes the output name order_count available after this filter.',
 `SELECT status, COUNT(*) AS order_count
FROM orders
WHERE ordered_on >= '2026-01-01'
GROUP BY status
HAVING COUNT(*) >= 2;`,
 'For non-null customer IDs with multiple orders, show customer_id and order count as n. Include cancelled orders.','SELECT customer_id, COUNT(*) AS n FROM orders WHERE customer_id IS NOT NULL GROUP BY customer_id HAVING COUNT(*) > 1;','Use HAVING COUNT(*) > 1.')
add('Dates and time buckets',
 "A date stores a calendar day. A timestamp also stores a time. The :: operator converts a value to another type. For order 106, ordered_on::timestamp gives 2026-01-05 00:00:00. Applying date_trunc('month', ordered_on::timestamp) moves it to 2026-01-01 00:00:00. The final ::date removes the time, leaving 2026-01-01. GROUP BY 1 groups by the first output column, so COUNT(*) counts orders per month.",
 `-- Count orders that share a month
SELECT date_trunc('month', ordered_on::timestamp)::date AS month,
       COUNT(*) AS orders
FROM orders
GROUP BY 1;`,
 "Return one row per month with the first day as month (a date) and the sum of qty as drinks. Include paid and cancelled orders.","SELECT date_trunc('month', ordered_on::timestamp)::date AS month,\n       SUM(qty) AS drinks\nFROM orders\nGROUP BY 1;","The example counts six January orders. Use SUM(qty) to count the drinks in those orders.")
more("Inspect order 106 step by step",
 "Compare the original day, the timestamp at midnight, the start of the month and the date used for grouping.",
 `SELECT ordered_on,
       ordered_on::timestamp AS midnight,
       date_trunc('month', ordered_on::timestamp) AS month_start,
       date_trunc('month', ordered_on::timestamp)::date AS month
FROM orders
WHERE id = 106;`)
more("Choose a reporting time zone",
 "TIMESTAMPTZ represents an instant. The +00 offset means UTC. AT TIME ZONE converts it to Brussels local time before grouping. Here 23:30 UTC on January 31 is already February 1 in Brussels.",
 `SELECT date_trunc('month',
  TIMESTAMPTZ '2026-01-31 23:30+00'
  AT TIME ZONE 'Europe/Brussels'
)::date AS month;`)
add('Window functions',
 "ROW_NUMBER() numbers rows without combining them. OVER defines how to number them. PARTITION BY restarts at 1 for each product and ORDER BY id puts the lowest order ID first. For product 1, orders 101 and 104 get numbers 1 and 2.",
 `SELECT id, product_id,
       ROW_NUMBER() OVER (
         PARTITION BY product_id ORDER BY id
       ) AS position
FROM orders
WHERE customer_id IS NOT NULL;`,
 'Show id, customer_id and order number as seq, starting at 1 per customer in id order. Exclude guest orders.','SELECT id, customer_id, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY id) AS seq FROM orders WHERE customer_id IS NOT NULL;','Guest orders have a NULL customer_id. Restart the numbering for each customer.','','over')
chapter='Joining tables'
add('INNER JOIN',
 "INNER JOIN returns one row per matching pair. The short names o and p stand for orders and products. ON tells PostgreSQL which columns to compare. For example, order 101 has product_id 1, so it matches Espresso.",
 `SELECT o.id, p.product
FROM orders o
INNER JOIN products p ON p.id = o.product_id;`,
 'Return order id and customer name for orders that have a matching customer.','SELECT o.id, c.name FROM orders o INNER JOIN customers c ON c.id=o.customer_id;','Guest orders have a null customer_id.')
add('LEFT JOIN',
 "LEFT JOIN keeps every product. Putting the paid filter in ON restricts which orders match while keeping Chai, which has no orders. Its order columns are NULL, so COUNT(o.id) returns zero. Group by the product’s primary key to count each product separately.",
 `SELECT p.product, COUNT(o.id) AS n
FROM products p
LEFT JOIN orders o
  ON o.product_id = p.id AND o.status = 'paid'
GROUP BY p.id;`,
 'Return every customer name and their paid order count as n, including zero.',"SELECT c.name, COUNT(o.id) AS n FROM customers c LEFT JOIN orders o ON o.customer_id=c.id AND o.status='paid' GROUP BY c.id;",'Count o.id instead of COUNT(*).','','left')
add('RIGHT JOIN',
 "RIGHT JOIN keeps every row from the table on the right. Here Chai appears with a NULL order id because no order matches it.",
 `SELECT p.product, o.id
FROM orders o
RIGHT JOIN products p ON p.id = o.product_id;`,
 'Use RIGHT JOIN to show name and order id for every order, including guest orders.','SELECT c.name,o.id FROM customers c RIGHT JOIN orders o ON c.id=o.customer_id;','Put orders on the right.','','right')
add('FULL OUTER JOIN',
 "FULL JOIN (also spelled FULL OUTER JOIN) keeps unmatched rows from both tables. Missing columns become NULL. Here c and r are two copies of customers. Liv has no referrer and no referrals, so she appears once on each side with the other name missing.",
 `SELECT c.name, r.name AS referrer
FROM customers c
FULL JOIN customers r ON r.id = c.referred_by;`,
 'Use FULL JOIN to return customer name and order id including guests and customers without orders.','SELECT c.name,o.id FROM customers c FULL OUTER JOIN orders o ON c.id=o.customer_id;','Keep both sides and omit WHERE.','','full')
add('CROSS JOIN',
 "CROSS JOIN pairs every row on the left with every row on the right. It needs no matching condition. Four products paired with eight orders produce 32 rows.",
 `SELECT p.product, o.id
FROM products p CROSS JOIN orders o;`,
 'Produce every possible customer name and product pair using CROSS JOIN.','SELECT name, product FROM customers CROSS JOIN products;','No ON condition is needed.','','cross')
add('Self joins',
 "Give customers two aliases to use it twice. Here r is a referrer and c is someone they referred. The ON condition matches Noor’s id to the referred_by value for Milo and Aya. LEFT JOIN keeps everyone in the first role, even those who referred nobody.",
 `SELECT r.name, c.name AS referred
FROM customers r
LEFT JOIN customers c ON c.referred_by = r.id;`,
 'Show each customer name and the name of their referrer as referrer. Keep customers without a referrer.','SELECT c.name,r.name AS referrer FROM customers c LEFT JOIN customers r ON r.id=c.referred_by;','Put the referred customer on the left so that Noor stays in the result even without a referrer.')
add('USING and NATURAL',
 "The SELECT in parentheses creates a temporary result named o. AS id renames customer_id so USING (id) can match it to customers.id. NATURAL JOIN would match every shared column automatically. Here only id is shared, but adding name to both sides would change the match.",
 `SELECT name, qty
FROM customers
JOIN (
  SELECT customer_id AS id, qty FROM orders
) o USING (id);`,
 'Join products to a subquery renaming orders.product_id to id. Use USING (id) and return product and qty for every order.','SELECT product,qty FROM products JOIN (SELECT product_id AS id,qty FROM orders) o USING (id);','Only project product_id AS id and qty in the subquery.','','using')
more("Compare NATURAL JOIN",
 "Only id appears in both inputs here. Keep the columns explicit to see which names match.",
 `SELECT name, qty
FROM customers NATURAL JOIN (
  SELECT customer_id AS id, qty FROM orders
) o;`)
add('LATERAL joins',
 "LATERAL lets the inner SELECT use the current product’s id. DESC puts its highest order id first and LIMIT 1 keeps just that row. ON true accepts any row it returns. LEFT JOIN keeps Chai with NULL for latest when there is no match.",
 `SELECT p.product, x.id AS latest
FROM products p
LEFT JOIN LATERAL (
  SELECT id FROM orders
  WHERE product_id = p.id
  ORDER BY id DESC LIMIT 1
) x ON true;`,
 'Use LATERAL to show every name and latest order id as latest. Use the highest id, or NULL if absent.','SELECT c.name,x.id AS latest FROM customers c LEFT JOIN LATERAL (SELECT id FROM orders WHERE customer_id=c.id ORDER BY id DESC LIMIT 1) x ON true;','Order descending and limit the correlated query to one row.','','lateral')
add('Semi and anti joins',
 "EXISTS checks whether the inner query finds any row for the current customer. SELECT 1 supplies a placeholder because only existence matters. NOT EXISTS reverses the test. Only Liv and Sam have no orders, so the query returns their names.",
 `SELECT c.name
FROM customers c
WHERE NOT EXISTS (
  SELECT 1 FROM orders o
  WHERE o.customer_id = c.id
);`,
 'Use NOT EXISTS to list product names (column product) that have never been ordered.','SELECT product FROM products p WHERE NOT EXISTS (SELECT 1 FROM orders o WHERE o.product_id=p.id);','Correlate the subquery to p.id.','','not exists')
more("Find customers with orders",
 "EXISTS keeps a customer once even when several orders match. This returns four customers.",
 `SELECT c.name FROM customers c
WHERE EXISTS (
  SELECT 1 FROM orders o WHERE o.customer_id = c.id
);`)
chapter='Composing queries'
add('Subqueries',
 "The inner SELECT calculates one value. AVG adds the quantities and divides by the number of orders. The average is 2.125, so the outer WHERE keeps only orders of 3 and 5 drinks.",
 `SELECT id, qty
FROM orders
WHERE qty > (SELECT AVG(qty) FROM orders);`,
 'List product and price for products above the average price.','SELECT product,price FROM products WHERE price>(SELECT AVG(price) FROM products);','Compare price to a parenthesized SELECT.')
add('Common table expressions',
 "WITH names a query result for the rest of the statement. Here totals has one row per customer ID. Its total column is available to the outer WHERE, which keeps only totals of three or more.",
 `WITH totals AS (
  SELECT customer_id, SUM(qty) AS total
  FROM orders
  GROUP BY customer_id
)
SELECT customer_id, total FROM totals
WHERE total >= 3;`,
 'Use WITH to compute total qty per product_id, then return product_id and total for totals of at least five.','WITH totals AS (SELECT product_id,SUM(qty) AS total FROM orders GROUP BY product_id) SELECT product_id,total FROM totals WHERE total>=5;','Use the aggregate alias in the outer WHERE.','','with')
add('Set operations',
 "EXCEPT returns distinct values from the first query that are absent from the second. Both queries must return the same number of columns with compatible types. Here product 4 is the only one never ordered.",
 `SELECT id FROM products
EXCEPT
SELECT product_id FROM orders;`,
 'Use EXCEPT to return customer id values with no orders.','SELECT id FROM customers EXCEPT SELECT customer_id FROM orders;','Start with all customer IDs.','','except')
more("UNION",
 "Combines both lists and removes duplicates.",
 `SELECT id FROM products
UNION
SELECT product_id FROM orders;`)
more("UNION ALL",
 "Keeps every occurrence, including repeated product IDs.",
 `SELECT id FROM products
UNION ALL
SELECT product_id FROM orders;`)
more("INTERSECT",
 "Keeps distinct IDs present in both lists, giving 1, 2 and 3.",
 `SELECT id FROM products
INTERSECT
SELECT product_id FROM orders;`)
chapter='Writing data & keys'
const products='SELECT id,product,price FROM products ORDER BY id'
add('INSERT and RETURNING',
 "INSERT INTO lists the destination columns. VALUES supplies one value per column in that order. Use single quotes for text. RETURNING * shows every column of the inserted row. The lab undoes changes after each run.",
 `INSERT INTO products (id,product,price) VALUES (9,'Tea',3) RETURNING *;`,
 "Insert Cocoa as product 5 at price 4.","INSERT INTO products (id,product,price) VALUES (5,'Cocoa',4);","Use single quotes around Cocoa.",products,'insert')
add('UPDATE and DELETE',
 "UPDATE uses SET to assign a new value. DELETE FROM removes rows. Each WHERE limits the change to one product. Here Matcha goes from 5 to 6 and Chai is removed. Run both statements together.",
 `UPDATE products
SET price = price + 1
WHERE product = 'Matcha';

DELETE FROM products
WHERE product = 'Chai';`,
 'Raise Espresso by 1 and delete Chai. Submit both statements together.',"UPDATE products SET price=price+1 WHERE product='Espresso';\nDELETE FROM products WHERE product='Chai';",'Chai has no dependent orders.',products,'delete')
add('Upserts',
 "An upsert inserts a new row or updates an existing one. ON CONFLICT (id) handles a duplicate primary key. EXCLUDED.price is the incoming price. Since Espresso already has id 1, DO UPDATE changes its price from 3 to 5.",
 `INSERT INTO products (id, product, price)
VALUES (1, 'Espresso', 5)
ON CONFLICT (id) DO UPDATE
SET price = EXCLUDED.price;`,
 "Upsert (2, 'Matcha', 7) on id conflict, updating price.","INSERT INTO products VALUES (2,'Matcha',7) ON CONFLICT (id) DO UPDATE SET price=excluded.price;","Set price from excluded.",products,'on conflict')
more("Skip a duplicate",
 "DO NOTHING leaves Espresso at its original price of 3 when id 1 already exists.",
 `INSERT INTO products (id, product, price)
VALUES (1, 'Espresso', 8)
ON CONFLICT (id) DO NOTHING;
SELECT price FROM products WHERE id = 1;`)
add('Transactions & savepoints',
 "The lab wraps each run in a transaction and undoes it at the end. SAVEPOINT names a point within that transaction. ROLLBACK TO undoes only later changes. The final SELECT shows Chai restored and Matcha still priced at 9.",
 `UPDATE products SET price = 9 WHERE id = 2;
SAVEPOINT trial;
DELETE FROM products WHERE id = 4;
ROLLBACK TO trial;
SELECT product, price FROM products;`,
 'Set product 1 to price 8, mark a savepoint, delete product 4 and roll back to the savepoint.','UPDATE products SET price=8 WHERE id=1;\nSAVEPOINT mark;\nDELETE FROM products WHERE id=4;\nROLLBACK TO mark;','Use ROLLBACK TO, leaving the outer transaction open.',products,'rollback to')
const columns="SELECT column_name,data_type,is_nullable FROM information_schema.columns WHERE table_schema='practice' AND table_name='reviews' ORDER BY ordinal_position"
add('Tables & primary keys',
 "CREATE TABLE lists columns in order, each with a name and a type. int stores whole numbers and text stores strings. PRIMARY KEY requires a unique, non-null value for each row. NOT NULL makes the other fields required.",
 `CREATE TABLE notes (
  id int PRIMARY KEY,
  author_id int NOT NULL,
  message text NOT NULL
);`,
 'Create reviews with id (integer primary key), product_id (required integer) and body (required text), in that order.','CREATE TABLE reviews (id int PRIMARY KEY, product_id int NOT NULL, body text NOT NULL);','int is an alias for integer.',columns+"; SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid='reviews'::regclass AND contype='p'",'primary key')
more("Change a table and remove it",
 "ALTER TABLE adds a column. CHECK rejects negative scores. DROP TABLE removes the example table and its data.",
 `CREATE TABLE notes (id int PRIMARY KEY);
ALTER TABLE notes ADD COLUMN score int CHECK (score >= 0);
DROP TABLE notes;`)
add('Foreign keys',
 "REFERENCES makes customer_id a foreign key. Each non-null value must match an id in customers. ON DELETE CASCADE means deleting a customer also deletes that customer’s notes. Deleting a note leaves the customer intact.",
 `CREATE TABLE notes (
  customer_id integer
    REFERENCES customers(id) ON DELETE CASCADE
);`,
 'Create reviews with a single product_id integer column referencing products(id) with ON DELETE CASCADE.','CREATE TABLE reviews (product_id integer REFERENCES products(id) ON DELETE CASCADE);','Place REFERENCES after the type.',"SELECT pg_get_constraintdef(oid) FROM pg_constraint WHERE conrelid='reviews'::regclass AND contype='f'",'references')
chapter='JSONB'
add('Reading documents',
 "JSONB stores a structured document. Put a key in single quotes. The -> operator keeps the JSON value while ->> extracts plain text. For Noor, the first result is the JSON string \"gold\" and the second is gold. Liv has no tier, so both results are NULL.",
 `SELECT profile->'tier' AS json_value,
       profile->>'tier' AS text_value
FROM customers;`,
 "Show name and the text value of profile’s tier as tier for every customer.","SELECT name,profile->>'tier' AS tier FROM customers;","Use ->> with a quoted key.",'','->>')
more("Compare a JSON number",
 "The ->> operator extracts text. Cast it to int before comparing numbers, so 12 is greater than 9.",
 `SELECT ('{"visits":12}'::jsonb->>'visits')::int > 9 AS frequent;`)
add('Containment & arrays',
 "@> checks whether the profile contains the JSON on the right. The ::jsonb cast converts the quoted text to JSONB. Keep the same structure as the profile, with an array in square brackets under tags. Noor and Milo both have tea, even though Noor also has coffee.",
 `SELECT name
FROM customers
WHERE profile @> '{"tags":["tea"]}'::jsonb;`,
 'Use @> to find customer names whose tags contain coffee.',`SELECT name FROM customers WHERE profile @> '{"tags":["coffee"]}'::jsonb;`,'Match the nested shape of the profile.','','@>')
more("Check for a key or array element",
 "The ? operator checks for a top-level key. Applied to the tags array, it checks for a string element.",
 `SELECT name, profile ? 'tier' AS has_tier,
       (profile->'tags') ? 'tea' AS likes_tea
FROM customers;`)
add('Editing JSONB',
 "jsonb_set takes the original document, a path and a new JSON value. '{tier}' points to the top-level tier key. Double quotes mark a JSON string inside the SQL single quotes. SET saves the new profile and RETURNING shows that Milo keeps his tags.",
 `UPDATE customers
SET profile = jsonb_set(profile, '{tier}', '"bronze"')
WHERE name = 'Milo'
RETURNING profile;`,
 "Use jsonb_set to update Liv’s tier to gold without replacing the whole profile.",`UPDATE customers SET profile=jsonb_set(profile,'{tier}','"gold"') WHERE name='Liv';`,'Wrap the JSON string, including double quotes, in SQL single quotes.',"SELECT id,profile FROM customers",'jsonb_set')
more("Merge top-level fields",
 "The || operator combines two objects. The right side replaces any matching top-level keys, leaving other keys in place.",
 `SELECT profile || '{"tier":"gold"}'::jsonb AS upgraded
FROM customers WHERE name = 'Milo';`)
chapter='Indexing & query plans'
const indexProbe="SELECT split_part(pg_get_indexdef(i.indexrelid),' USING ',2) AS definition,pg_get_indexdef(i.indexrelid,1,true),pg_get_indexdef(i.indexrelid,2,true),pg_get_expr(i.indpred,i.indrelid) FROM pg_index i WHERE i.indrelid='events'::regclass AND NOT i.indisprimary"
add('Reading EXPLAIN',
 "EXPLAIN shows the plan. ANALYZE runs the query and adds actual measurements. BUFFERS reports cache hits and blocks read. Look for the scan type on the line naming events. Compare its estimated rows with actual rows per loop. Rows Removed by Filter counts rejected rows per loop when shown.",
 `EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM events
WHERE shop = 3;`,
 'Run EXPLAIN with ANALYZE and BUFFERS on SELECT * FROM events filtered to shop 7. Look for the scan type and rows removed.','EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM events WHERE shop=7;','Use parentheses around both options.','','plan')
add('Composite B-tree indexes',
 "CREATE INDEX builds a B-tree by default. The example sorts entries by shop and then amount, so PostgreSQL can locate one shop and scan a range of amounts. Compare the scan type before and after adding the index. The lab drops the index after each run.",
 `CREATE INDEX by_amount ON events(shop, amount);
EXPLAIN (ANALYZE, BUFFERS)
SELECT * FROM events
WHERE shop = 3 AND amount >= 90;`,
 'Create a B-tree index on events(shop, day). Add the EXPLAIN query below to compare the plan before and after the index in separate runs.','CREATE INDEX sales_lookup ON events(shop,day);\nEXPLAIN (ANALYZE, BUFFERS) SELECT * FROM events WHERE shop=7 AND day>=\'2025-12-01\';','Run the starter first, then prepend CREATE INDEX.',indexProbe,'create index',"EXPLAIN (ANALYZE, BUFFERS) SELECT * FROM events WHERE shop=7 AND day>='2025-12-01';")
add('Partial indexes',
 "WHERE after the index columns limits which rows the index stores. Here the index contains dates only for shop 3. PostgreSQL can use it when the query guarantees that same condition.",
 `CREATE INDEX shop_dates ON events(day)
WHERE shop = 3;

SELECT day FROM events
WHERE shop = 3 AND day = '2025-01-01';`,
 'Index events(day) only for shop 7.','CREATE INDEX one_shop ON events(day) WHERE shop=7;','Add WHERE after the column list.',indexProbe,'where')
more("Index an expression",
 "lower(name) converts a name to lowercase. Indexing the same expression used in WHERE can speed up case-insensitive lookups on larger tables.",
 `CREATE INDEX lower_names ON customers(lower(name));
SELECT name FROM customers WHERE lower(name) = 'noor';`)
add('GIN for JSONB',
 "A GIN index maps JSON keys and values to matching rows. Put USING gin before the indexed column. Leaving out an operator class selects the default set of supported operations, including the @> containment test below.",
 `CREATE INDEX profiles ON customers USING gin(profile);
SELECT name FROM customers
WHERE profile @> '{"tier":"gold"}';`,
 'Create a GIN index on events.meta using the default operator class.','CREATE INDEX channels ON events USING gin(meta);','Place USING gin before the column list.',indexProbe,'gin')
chapter='Dashboard performance'
const rollup='SELECT shop,day,SUM(amount) AS revenue FROM events GROUP BY shop,day'
const checkDaily='SELECT * FROM daily WHERE shop IN (1,7) ORDER BY shop,day'
add('Reporting views',
 "CREATE VIEW gives a SELECT query a reusable name. Reading the view runs its query. Grouping by two columns gives one total per distinct pair. Here each product has a separate total for each order date.",
 `CREATE VIEW product_totals AS
SELECT product_id, ordered_on, SUM(qty) AS drinks
FROM orders
GROUP BY product_id, ordered_on;

SELECT * FROM product_totals;`,
 'Create a view daily with shop, day and summed amount as revenue, one row per shop per day.','CREATE VIEW daily AS '+rollup+';','Group on both dimensions.',checkDaily+"; SELECT relkind FROM pg_class WHERE oid='daily'::regclass",'create view')
const mv='CREATE MATERIALIZED VIEW daily AS '+rollup+';'
add('Materialized views',
 "CREATE MATERIALIZED VIEW stores the query result. GROUP BY produces one row per product and date. CREATE UNIQUE INDEX enforces that each pair occurs only once. REFRESH MATERIALIZED VIEW recomputes the stored rows after the source data changes.",
 `CREATE MATERIALIZED VIEW product_totals AS
SELECT product_id, ordered_on, SUM(qty) AS drinks
FROM orders
GROUP BY product_id, ordered_on;

CREATE UNIQUE INDEX product_day
ON product_totals(product_id, ordered_on);

REFRESH MATERIALIZED VIEW product_totals;`,
 'Materialize daily(shop, day, revenue) from events, summing amount by shop and day. Add a unique index on (shop, day).',mv+'\nCREATE UNIQUE INDEX daily_key ON daily(shop,day);','Submit the view and index together. Use shop and day in that order for the unique index.',checkDaily+"; SELECT relkind FROM pg_class WHERE oid='daily'::regclass; SELECT pg_get_indexdef(indexrelid,1,true),pg_get_indexdef(indexrelid,2,true) FROM pg_index WHERE indrelid='daily'::regclass AND indisunique",'materialized view')
more("Refresh while readers continue",
 "CONCURRENTLY allows reads during a refresh. It requires a populated view with a unique index on plain columns covering all rows. Here each shop appears once.",
 `CREATE MATERIALIZED VIEW shops AS
SELECT DISTINCT shop FROM events;
CREATE UNIQUE INDEX shop_key ON shops(shop);
REFRESH MATERIALIZED VIEW CONCURRENTLY shops;`)
const dailyStarter=mv+'\nCREATE UNIQUE INDEX daily_key ON daily(shop,day);\n\n'
add('Fast dashboard reads',
 "The starter creates daily and its unique index. The example includes that setup. Replace the editor contents to run it. A half-open range includes the first day with >= and excludes the next month with <. ORDER BY day puts earlier dates first. EXPLAIN ANALYZE runs the query and shows its plan. Remove that prefix to see the rows.",
 dailyStarter+`EXPLAIN ANALYZE
SELECT day, revenue
FROM daily
WHERE shop = 3
  AND day >= '2025-11-01'
  AND day < '2025-12-01'
ORDER BY day;`,
 'Use the supplied rollup. Return day and revenue for shop 7 in December 2025, earliest first. Use a half-open date range. Try EXPLAIN ANALYZE in Run to inspect the indexed read.',dailyStarter+"SELECT day,revenue FROM daily WHERE shop=7 AND day >= '2025-12-01' AND day < '2026-01-01' ORDER BY day;","Include December 1 and exclude January 1.",'','order by',dailyStarter)
