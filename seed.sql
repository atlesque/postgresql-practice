CREATE ROLE learner LOGIN;
REVOKE CREATE ON SCHEMA public FROM PUBLIC;
CREATE SCHEMA practice AUTHORIZATION learner;
ALTER ROLE learner SET search_path = practice, public;
ALTER ROLE learner SET statement_timeout = '6s';
SET ROLE learner;
SET search_path = practice, public;

CREATE TABLE customers (
 id integer PRIMARY KEY, name text NOT NULL, city text, referred_by integer REFERENCES customers,
 profile jsonb NOT NULL DEFAULT '{}'
);
INSERT INTO customers VALUES
(1,'Noor','Bruges',NULL,'{"tier":"gold","tags":["coffee","tea"]}'),
(2,'Milo','Ghent',1,'{"tier":"silver","tags":["tea"]}'),
(3,'Aya','Brussels',1,'{"tier":"gold","tags":["coffee"]}'),
(4,'Luca','Ghent',2,'{"tier":"bronze"}'),
(5,'Liv',NULL,NULL,'{}'),
(6,'Sam','Antwerp',NULL,'{"tier":"silver"}');

CREATE TABLE products (id integer PRIMARY KEY, product text UNIQUE NOT NULL, price integer CHECK(price>0));
INSERT INTO products VALUES (1,'Espresso',3),(2,'Matcha',5),(3,'Filter coffee',4),(4,'Chai',6);
CREATE TABLE orders (
 id integer PRIMARY KEY, customer_id integer REFERENCES customers,
 product_id integer NOT NULL REFERENCES products, qty integer NOT NULL CHECK(qty>0),
 ordered_on date NOT NULL, status text NOT NULL DEFAULT 'paid'
);
INSERT INTO orders VALUES
(101,1,1,2,'2026-01-01','paid'),(102,2,2,1,'2026-01-01','paid'),
(103,1,3,3,'2026-01-02','paid'),(104,3,1,1,'2026-01-03','cancelled'),
(105,NULL,2,2,'2026-01-04','paid'),(106,4,1,5,'2026-01-05','paid'),
(107,2,3,1,'2026-02-01','paid'),(108,1,2,2,'2026-02-02','paid');

CREATE TABLE events (
 id integer PRIMARY KEY, shop integer NOT NULL, day date NOT NULL, amount integer NOT NULL, meta jsonb NOT NULL
);
INSERT INTO events
SELECT i, 1+i%50, date '2025-01-01'+((i/50)%365), 1+(i*17)%97,
 jsonb_build_object('channel', CASE WHEN i%101=0 THEN 'app' ELSE 'store' END)
FROM generate_series(1,500000) i;
ANALYZE customers;
ANALYZE products;
ANALYZE orders;
ANALYZE events;
RESET ROLE;
