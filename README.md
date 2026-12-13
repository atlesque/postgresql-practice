# Postgres Lab

Learn PostgreSQL in 39 short lessons with a SQL editor, result grid, hints, worked solutions and automatic checks. Requires Docker Compose v2 with --wait, Node 22+ and pnpm. Start Docker Desktop first. No npm dependencies or environment files are needed.

## Start here

Run `pnpm start` from this folder. Open http://127.0.0.1:5438 and allow time for the initial postgres:17-alpine pull. Set PORT to change the web port.

To install this copy at ~/Atlesque/Tools/postgresql-practice, create a private atlesque/postgresql-practice repository and launch the app, run `sh bootstrap.sh` instead. This uses Git and the authenticated GitHub CLI. It refuses to overwrite an existing destination when run from another directory. If publishing fails, change to the installed directory, check `gh auth status`, then rerun `gh repo create atlesque/postgresql-practice --private --source=. --remote=origin --push` if no remote exists. If origin was created, verify its URL before running `git push -u origin main`.

| Command | Effect |
| --- | --- |
| pnpm start | Start the seeded database and web server |
| pnpm setup:db | Start only PostgreSQL |
| pnpm dev | Start only the web server |
| pnpm test | Run examples, reference queries and sanity checks against the running database |
| pnpm reset | Recreate and reseed the database. Restart the web server after editing seed.sql |
| pnpm down | Remove this Compose project's database and volumes |

Stop the web server with Ctrl+C before teardown. Data lives in memory and is lost when the DB container stops. Drafts and progress stay in browser local storage. Use **Reset progress** to erase those separately. For a terminal session run `docker compose exec db psql -U learner -d lab`.

## Practice

Start with the prefilled SELECT. Open **Schema** to see columns and references. Change the query and press Cmd/Ctrl + Enter to run or add Shift to check. Submit all statements for a task together. The surrounding transaction rolls back every run, including DDL. Keep one result-producing statement per run. Write exercises check the resulting state using a separate inspection query. Checks compare column names, values and duplicates, with ordering where requested and some syntax checks. They cannot prove that a query works for every possible input. The first 100 rows are shown. Use LIMIT for exploratory reads.

The café has six customers, four products and eight orders. A separate 500,000-row sales fact table lets you compare plans without joining it to the small tables. The last chapter aggregates revenue to 18,250 shop-days and indexes the materialized results. Compare the raw plan with the rollup using EXPLAIN (ANALYZE, BUFFERS) on the final SELECT. Compare execution times inside PostgreSQL because the UI timer also includes Docker, client startup and result transfer. Timings on this sample do not predict production performance.

## Scope

For trusted personal use only. The server binds to loopback, uses a non-superuser role and exposes no database port. SQL is executed directly. The transaction guard is a convenience, not a security boundary. Do not expose this service, paste untrusted SQL, mount sensitive data or point it at another database. The default query timeout is six seconds per statement. Large results are bounded at the client.

Lesson content lives in public/course.js. Explain each SQL feature introduced in a lesson and show it in a runnable example before asking learners to use it. Use a different question from the exercise and describe a concrete result from the seed data. Add related examples with `more(title, description, sql)` directly after the lesson. Each example runs independently in a fresh transaction. Database setup lives in seed.sql. To run the SQL tests without Docker, optionally set PGLITE_PATH to the absolute path of an installed @electric-sql/pglite dist/index.js (tested with 0.3.16) and run node test.js. This checks SQL semantics separately from Docker and psql.
